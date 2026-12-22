package com.huefit.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.webkit.GeolocationPermissions;
import android.webkit.WebChromeClient;
import android.widget.FrameLayout;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import java.io.InputStream;
import java.util.Locale;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;

/**
 * Contenitore WebView: serve i file dell'app dalla cartella assets/www
 * tramite l'indirizzo https://appassets.androidplatform.net/ (nessuna rete necessaria).
 */
public class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + HOST + "/index.html";
    private WebView webView;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private static final int REQ_LOCATION = 7;
    private String geoOrigin;
    private GeolocationPermissions.Callback geoCallback;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        if (Build.VERSION.SDK_INT >= 21) {
            getWindow().setStatusBarColor(Color.parseColor("#111827"));
        }

        webView = new WebView(this);
        // Voce della guida: sintesi vocale del telefono, chiamata dalla pagina come window.HueFitTTS
        tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override public void onInit(int status) { ttsReady = status == TextToSpeech.SUCCESS; }
        });
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { ttsDone(id); }
            @Override @SuppressWarnings("deprecation") public void onError(String id) { ttsDone(id); }
        });
        webView.addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void speak(String text, String lang, String id) {
                if (!ttsReady) { ttsDone(id); return; }
                Locale loc = Locale.forLanguageTag(lang);
                if (tts.isLanguageAvailable(loc) >= TextToSpeech.LANG_AVAILABLE) tts.setLanguage(loc);
                Bundle b = new Bundle();
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, b, id);
            }
            @JavascriptInterface
            public void stop() { if (tts != null) tts.stop(); }
        }, "HueFitTTS");
        webView.setBackgroundColor(Color.parseColor("#FAFAF9"));
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // localStorage per i Preferiti
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false); // la voce della guida parte da sola
        s.setTextZoom(100);
        s.setGeolocationEnabled(true);          // meteo di oggi (posizione approssimativa, chiesta solo al tocco)

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                if (!HOST.equals(Uri.parse(origin).getHost())) { callback.invoke(origin, false, false); return; }
                if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    callback.invoke(origin, true, false);
                } else {
                    geoOrigin = origin; geoCallback = callback;
                    requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_LOCATION);
                }
            }
        });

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

        // Android 15+ disegna l'app sotto le barre di sistema: lascio lo spazio giusto (anche per la tastiera)
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#111827"));
        root.addView(webView, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        if (Build.VERSION.SDK_INT >= 21) {
            root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override
                @SuppressWarnings("deprecation")
                public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                    v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
                    return in.consumeSystemWindowInsets();
                }
            });
        }
        setContentView(root);
        registerBack();
        String login = loginReturnUrl(getIntent());
        if (login != null) {
            webView.loadUrl(login);                 // aperta dal ritorno dell'accesso con Google
        } else if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(START_URL);
        }
    }

    /** Ritorno dall'accesso con Google fatto nel browser: com.stileperfetto.app://login?code=…
     *  Lo schema resta quello vecchio anche col pacchetto com.huefit.app: è registrato tra gli indirizzi di ritorno di Supabase. */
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

    private void ttsDone(final String id) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                if (webView != null) webView.evaluateJavascript("window.__huefitTTSDone&&window.__huefitTTSDone(" + org.json.JSONObject.quote(id) + ")", null);
            }
        });
    }

    @Override
    protected void onDestroy() {
        if (tts != null) { tts.stop(); tts.shutdown(); }
        super.onDestroy();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        if (requestCode != REQ_LOCATION || geoCallback == null) return;
        boolean ok = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
        geoCallback.invoke(geoOrigin, ok, false);
        geoCallback = null; geoOrigin = null;
    }

    /** Android 13+: il tasto Indietro passa da OnBackInvokedCallback (da Android 16 onBackPressed non viene più chiamato).
     *  Registrato via reflection perché qui si compila con android.jar 23. */
    private void registerBack() {
        if (Build.VERSION.SDK_INT < 33) return;
        try {
            Class<?> cb = Class.forName("android.window.OnBackInvokedCallback");
            Object callback = Proxy.newProxyInstance(cb.getClassLoader(), new Class<?>[]{cb}, new java.lang.reflect.InvocationHandler() {
                @Override
                public Object invoke(Object proxy, Method method, Object[] args) {
                    if ("onBackInvoked".equals(method.getName())) goBack();
                    else if ("hashCode".equals(method.getName())) return System.identityHashCode(proxy);
                    else if ("equals".equals(method.getName())) return proxy == args[0];
                    else if ("toString".equals(method.getName())) return "HueFitBack";
                    return null;
                }
            });
            Object dispatcher = getClass().getMethod("getOnBackInvokedDispatcher").invoke(this);
            Method reg = dispatcher.getClass().getMethod("registerOnBackInvokedCallback", int.class, cb);
            reg.setAccessible(true);
            reg.invoke(dispatcher, 0, callback);
        } catch (Throwable ignored) { }
    }

    private void goBack() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else finish();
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
