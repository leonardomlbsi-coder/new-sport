package br.newsport.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import java.io.OutputStream;

/** Abre o site da New Sport em tela cheia e salva os arquivos que ele gera. */
public class Principal extends Activity {
    static final String CASA = "leonardomlbsi-coder.github.io", SITE = "https://" + CASA + "/new-sport/";
    static final int SALVAR = 1, ESCOLHER = 2;
    WebView w;
    ValueCallback<Uri[]> escolha;
    byte[] arquivo;
    boolean copia;

    static boolean nosso(Uri u) { return "https".equals(u.getScheme()) && CASA.equals(u.getHost()); }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        w = new WebView(this);
        setContentView(w);
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        w.addJavascriptInterface(new Ponte(), "AndroidApp");
        w.setWebViewClient(new WebViewClient() {
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                Uri u = Uri.parse(url);
                if (nosso(u)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); }
                catch (Exception x) { aviso("Nenhum aplicativo abre este link."); }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (!r.isForMainFrame()) return;
                if (!copia) { // sem internet: tenta a página guardada no aparelho
                    copia = true;
                    v.getSettings().setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
                    v.post(new Runnable() { public void run() { w.loadUrl(SITE); } });
                    return;
                }
                copia = false;
                v.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);
                v.loadDataWithBaseURL(null, "<meta charset=utf-8><meta name=viewport content='width=device-width'><body style='background:#182b49;color:#fff;font:18px sans-serif;text-align:center;padding:30vh 24px'><p>Sem internet no momento.</p><p><a style='display:inline-block;background:#c91f2e;color:#fff;padding:14px 22px;border-radius:12px;text-decoration:none' href='" + SITE + "'>Tentar de novo</a></p>", "text/html", "utf-8", null);
            }
        });
        w.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
                if (escolha != null) escolha.onReceiveValue(null);
                escolha = c;
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), ESCOLHER); }
                catch (Exception x) { escolha.onReceiveValue(null); escolha = null; aviso("Não foi possível abrir os arquivos."); }
                return true;
            }
        });
        w.loadUrl(SITE);
    }

    class Ponte {
        @JavascriptInterface public void salvar(final String nome, final String tipo, String base64) {
            final byte[] a = Base64.decode(base64, Base64.DEFAULT);
            runOnUiThread(new Runnable() { public void run() {
                arquivo = a;
                try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(tipo).putExtra(Intent.EXTRA_TITLE, nome), SALVAR); }
                catch (Exception x) { arquivo = null; aviso("Não foi possível salvar o arquivo."); }
            } });
        }
    }

    void aviso(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        Uri u = r == RESULT_OK && d != null ? d.getData() : null;
        if (q == ESCOLHER && escolha != null) {
            escolha.onReceiveValue(u == null ? null : new Uri[]{u});
            escolha = null;
        } else if (q == SALVAR) {
            if (u != null && arquivo != null) {
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(arquivo); aviso("Arquivo salvo."); }
                catch (Exception x) { aviso("Não foi possível salvar o arquivo."); }
            }
            arquivo = null;
        }
    }

    @Override public void onBackPressed() { moveTaskToBack(true); }
    @Override protected void onResume() { super.onResume(); copia = false; w.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT); }
    @Override protected void onPause() { super.onPause(); CookieManager.getInstance().flush(); }
    @Override protected void onDestroy() { w.destroy(); super.onDestroy(); }
}
