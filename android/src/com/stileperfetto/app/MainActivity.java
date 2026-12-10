package com.stileperfetto.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.InputStream;

/**
 * Contenitore WebView: serve i file dell'app dalla cartella assets/www
 * tramite l'indirizzo https://appassets.androidplatform.net/ (nessuna rete necessaria).
 */
public class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + HOST + "/index.html";
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        if (Build.VERSION.SDK_INT >= 21) {
            getWindow().setStatusBarColor(Color.parseColor("#111827"));
        }

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#FAFAF9"));
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // localStorage per i Preferiti
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setTextZoom(100);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return serve(request.getUrl());
            }

            @Override
            @SuppressWarnings("deprecation")
            public WebResourceResponse shouldInterceptRequest(WebView view, String url) {
                return serve(Uri.parse(url));
            }

            // API 24+: chiamato dal sistema anche se android.jar 23 non lo dichiara
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return openExternalIfNeeded(request.getUrl());
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return openExternalIfNeeded(Uri.parse(url));
            }
        });

        setContentView(webView);
        String login = loginReturnUrl(getIntent());
        if (login != null) {
            webView.loadUrl(login);                 // aperta dal ritorno dell'accesso con Google
        } else if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(START_URL);
        }
    }

    /** Ritorno dall'accesso con Google fatto nel browser: com.stileperfetto.app://login?code=… */
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String login = loginReturnUrl(intent);
        if (login != null && webView != null) webView.loadUrl(login);
    }

    private static String loginReturnUrl(Intent intent) {
        if (intent == null || intent.getData() == null) return null;
        Uri d = intent.getData();
        if (!"com.stileperfetto.app".equals(d.getScheme()) || !"login".equals(d.getHost())) return null;
        String q = d.getEncodedQuery();
        return START_URL + (q != null ? "?" + q : "");
    }

    private boolean openExternalIfNeeded(Uri uri) {
        if (uri != null && HOST.equals(uri.getHost())) return false;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (Exception ignored) { }
        return true;
    }

    private WebResourceResponse serve(Uri uri) {
        if (uri == null || !HOST.equals(uri.getHost())) return null;
        String path = uri.getPath();
        if (path == null || path.equals("/") || path.isEmpty()) path = "/index.html";
        String assetPath = "www" + path;
        try {
            InputStream in = getAssets().open(assetPath);
            return new WebResourceResponse(mime(assetPath), mime(assetPath).startsWith("text") || assetPath.endsWith(".js") ? "utf-8" : null, in);
        } catch (Exception e) {
            // Rotte dell'app senza file: restituisce index.html (routing lato client)
            try {
                InputStream in = getAssets().open("www/index.html");
                return new WebResourceResponse("text/html", "utf-8", in);
            } catch (Exception e2) {
                return null;
            }
        }
    }

    private static String mime(String p) {
        String l = p.toLowerCase();
        if (l.endsWith(".html")) return "text/html";
        if (l.endsWith(".js") || l.endsWith(".mjs")) return "application/javascript";
        if (l.endsWith(".css")) return "text/css";
        if (l.endsWith(".json")) return "application/json";
        if (l.endsWith(".svg")) return "image/svg+xml";
        if (l.endsWith(".png")) return "image/png";
        if (l.endsWith(".jpg") || l.endsWith(".jpeg")) return "image/jpeg";
        if (l.endsWith(".webp")) return "image/webp";
        if (l.endsWith(".woff2")) return "font/woff2";
        if (l.endsWith(".woff")) return "font/woff";
        if (l.endsWith(".ttf")) return "font/ttf";
        if (l.endsWith(".ico")) return "image/x-icon";
        return "application/octet-stream";
    }

    @Override
    public void onBackPressed() {
        // Il tasto Indietro di Android torna al passo precedente dell'app;
        // se non ci sono passi precedenti chiude l'app.
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }
}
