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
        // swiping from the screen edge goes back one step inside the app.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    0,
                    this::handleAppBack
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

        private android.os.Vibrator resolveVibrator() {
            android.os.Vibrator vib = null;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                android.os.VibratorManager vm = (android.os.VibratorManager) activity.getSystemService(android.content.Context.VIBRATOR_MANAGER_SERVICE);
                if (vm != null) vib = vm.getDefaultVibrator();
            }
            if (vib == null) {
                vib = (android.os.Vibrator) activity.getSystemService(android.content.Context.VIBRATOR_SERVICE);
            }
            return vib;
        }

        @JavascriptInterface
        public void vibrate(long ms) {
            long dur = Math.max(40L, Math.min(3500L, ms));
            activity.runOnUiThread(() -> {
                try {
                    android.os.Vibrator vib = resolveVibrator();
                    if (vib != null && vib.hasVibrator()) {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                            android.os.VibrationEffect eff = android.os.VibrationEffect.createOneShot(dur, 255);
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                vib.vibrate(eff, new android.os.VibrationAttributes.Builder()
                                        .setUsage(android.os.VibrationAttributes.USAGE_ALARM).build());
                            } else {
                                vib.vibrate(eff);
                            }
                        } else {
                            vib.vibrate(dur);
                        }
                    } else {
                        View decor = activity.getWindow() != null ? activity.getWindow().getDecorView() : null;
                        if (decor != null) decor.performHapticFeedback(android.view.HapticFeedbackConstants.LONG_PRESS);
                    }
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public void vibratePattern(String csv) {
            if (csv == null || csv.trim().isEmpty()) {
                vibrate(2500L);
                return;
            }
            String[] parts = csv.split(",");
            long[] timings = new long[parts.length];
            int[] amps = new int[parts.length];
            for (int i = 0; i < parts.length; i++) {
                long v = 120L;
                try {
                    v = Math.max(30L, Math.min(1500L, Long.parseLong(parts[i].trim())));
                } catch (NumberFormatException ignored) {
                }
                timings[i] = v;
                amps[i] = (i % 2 == 0) ? 255 : 0;
            }
            activity.runOnUiThread(() -> {
                try {
                    android.os.Vibrator vib = resolveVibrator();
                    if (vib != null && vib.hasVibrator()) {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                            android.os.VibrationEffect eff = android.os.VibrationEffect.createWaveform(timings, amps, -1);
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                vib.vibrate(eff, new android.os.VibrationAttributes.Builder()
                                        .setUsage(android.os.VibrationAttributes.USAGE_ALARM).build());
                            } else {
                                vib.vibrate(eff);
                            }
                        } else {
                            long total = 0L;
                            for (int i = 0; i < timings.length; i += 2) total += timings[i];
                            vib.vibrate(Math.min(3500L, Math.max(300L, total)));
                        }
                    }
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public String getAppVersion() {
            try {
                android.content.pm.PackageInfo info = activity.getPackageManager()
                        .getPackageInfo(activity.getPackageName(), 0);
                return info.versionName == null ? "" : info.versionName;
            } catch (Exception ignored) {
                return "";
            }
        }

        @JavascriptInterface
        public void openExternal(String url) {
            if (url == null || url.trim().isEmpty()) return;
            final String target = url.trim();
            activity.runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(target));
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    activity.startActivity(intent);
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

    /**
     * Back asks the web app first: it closes an open pop-up, or moves to the
     * Today page. Only the Today page lets the app leave.
     */
    private void handleAppBack() {
        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView == null) {
            finish();
            return;
        }
        webView.evaluateJavascript(
                "(function(){try{return window.__resolvBack ? !!window.__resolvBack() : false}catch(e){return false}})()",
                value -> {
                    WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                    if ("true".equals(value)) return;
                    if (wv != null && wv.canGoBack()) {
                        wv.goBack();
                    } else {
                        finish();
                    }
                });
    }

    @Override
    public void onBackPressed() {
        handleAppBack();
    }
}
