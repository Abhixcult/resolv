package com.resolv.yearplanner;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static String pendingInviteCode = null;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView webView = getBridge().getWebView();
        if (webView != null) {
            // Stop the Android top and bottom stretch/glow effect in the app.
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
            // Let the web app read an invite code from a link that opened the app.
            webView.addJavascriptInterface(new InviteBridge(this), "ResolvNative");
        }

        // Read an invite link on a cold start.
        handleInviteIntent(getIntent());

        // Android 13+ uses the predictive back gesture. Register a callback so
        // swiping from the screen edge goes back one page instead of exiting.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    0,
                    () -> {
                        WebView wv = getBridge().getWebView();
                        if (wv != null && wv.canGoBack()) {
                            wv.goBack();
                        } else {
                            finish();
                        }
                    }
            );
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        // Read an invite link when the app is already open.
        if (handleInviteIntent(intent)) {
            WebView webView = getBridge() != null ? getBridge().getWebView() : null;
            if (webView != null) {
                webView.post(() ->
                        webView.evaluateJavascript(
                                "window.dispatchEvent(new Event('resolv-invite'))", null));
            }
        }
    }

    /** Pull the invite code from a deep link and keep it for the web app. */
    private boolean handleInviteIntent(Intent intent) {
        if (intent == null || !Intent.ACTION_VIEW.equals(intent.getAction())) return false;
        Uri data = intent.getData();
        if (data == null) return false;
        String url = data.toString();
        int idx = url.lastIndexOf("/invite/");
        if (idx < 0) return false;
        String rest = url.substring(idx + "/invite/".length());
        int cut = rest.length();
        for (char stop : new char[] { '/', '?', '#' }) {
            int pos = rest.indexOf(stop);
            if (pos >= 0 && pos < cut) cut = pos;
        }
        String code = rest.substring(0, cut).trim().toUpperCase();
        if (code.isEmpty()) return false;
        pendingInviteCode = code;
        return true;
    }

    /** Bridge the web app uses to collect the invite code and share via Android sheet. */
    private static class InviteBridge {
        private final android.app.Activity activity;

        InviteBridge(android.app.Activity activity) {
            this.activity = activity;
        }

        @JavascriptInterface
        public String getInviteCode() {
            return pendingInviteCode == null ? "" : pendingInviteCode;
        }

        @JavascriptInterface
        public String consumeInviteCode() {
            String code = pendingInviteCode == null ? "" : pendingInviteCode;
            pendingInviteCode = null;
            return code;
        }

        @JavascriptInterface
        public void vibrate(long ms) {
            long dur = Math.max(25L, Math.min(800L, ms));
            activity.runOnUiThread(() -> {
                try {
                    android.os.Vibrator vib = null;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                        android.os.VibratorManager vm = (android.os.VibratorManager) activity.getSystemService(android.content.Context.VIBRATOR_MANAGER_SERVICE);
                        if (vm != null) vib = vm.getDefaultVibrator();
                    }
                    if (vib == null) {
                        vib = (android.os.Vibrator) activity.getSystemService(android.content.Context.VIBRATOR_SERVICE);
                    }
                    if (vib != null && vib.hasVibrator()) {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                            vib.vibrate(android.os.VibrationEffect.createOneShot(dur, android.os.VibrationEffect.DEFAULT_AMPLITUDE));
                        } else {
                            vib.vibrate(dur);
                        }
                    } else {
                        View decor = activity.getWindow() != null ? activity.getWindow().getDecorView() : null;
                        if (decor != null) decor.performHapticFeedback(android.view.HapticFeedbackConstants.KEYBOARD_TAP);
                    }
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public void shareText(String title, String text, String url) {
            String body = (text == null ? "" : text.trim());
            if (url != null && !url.trim().isEmpty()) {
                body = body.isEmpty() ? url.trim() : body + "\n" + url.trim();
            }
            final String finalBody = body;
            final String finalTitle = (title == null || title.trim().isEmpty()) ? "Share Resolv" : title.trim();
            activity.runOnUiThread(() -> {
                Intent sendIntent = new Intent(Intent.ACTION_SEND);
                sendIntent.setType("text/plain");
                sendIntent.putExtra(Intent.EXTRA_SUBJECT, finalTitle);
                sendIntent.putExtra(Intent.EXTRA_TEXT, finalBody);
                Intent chooser = Intent.createChooser(sendIntent, finalTitle);
                activity.startActivity(chooser);
            });
        }
    }

    @Override
    public void onBackPressed() {
        WebView webView = getBridge().getWebView();
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
