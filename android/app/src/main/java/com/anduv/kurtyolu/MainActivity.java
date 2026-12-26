package com.anduv.kurtyolu;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    // Ekran uyanık kalsın: oyun/uygulama açıkken dokunulmasa da kararmasın (maç izlerken)
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        geriTusuKur();
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
    // SES KORUYUCU (Mr. Anduv! standardı, 22 Kas 2026): uygulamaya dönünce web sesini uyandır
    // G140 v5.1: dış müzik bitince oyun müziği geri gelsin
    @Override
    public void onResume() {
        super.onResume();
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                final android.webkit.WebView w = getBridge().getWebView();
                w.onResume();
                w.resumeTimers();
                w.postDelayed(() -> w.evaluateJavascript("window.sesKurtar&&window.sesKurtar()", null), 250);
                w.postDelayed(() -> w.evaluateJavascript("window.sesKurtar&&window.sesKurtar()", null), 1000);
            }
        } catch (Exception e) { }
    }

    // GERİ TUŞU (Mr. Anduv! standardı G158, Testers Community Ara 2026): geri tuşu oyunu birden kapatmaz.
    // Oyun window.mrGeri() ile karar verir (menüde geri, oyunda mola, ana ekranda "Çıkılsın mı?"); 'cik' ya da işlev yoksa kapanır.
    private void geriTusuKur() {
        try {
            final android.webkit.WebView w = getBridge().getWebView();
            w.addJavascriptInterface(new Object() {
                @android.webkit.JavascriptInterface public void cik() { runOnUiThread(() -> finish()); }
            }, "MrAndroid");
            getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {
                @Override public void handleOnBackPressed() {
                    w.evaluateJavascript("(window.mrGeri?window.mrGeri():'cik')", (r) -> { if (r == null || r.contains("cik")) finish(); });
                }
            });
        } catch (Exception e) { }
    }
}
