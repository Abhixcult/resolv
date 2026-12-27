package com.resolv.yearplanner;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView webView = getBridge().getWebView();
        if (webView != null) {
            // Stop the Android top and bottom stretch/glow effect in the app.
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        }
    }
}
