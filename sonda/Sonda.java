import android.content.Context;
import android.media.MediaMetadata;
import android.media.session.*;
import android.net.Uri;
import android.os.*;
import java.util.*;

/** Lista las sesiones multimedia y qué órdenes admiten; con argumentos, manda una. Se ejecuta con app_process. */
public class Sonda {
  static final String[] N = {"STOP","PAUSE","PLAY","REWIND","PREV","NEXT","FFWD","RATING","SEEK","PLAY_PAUSE","FROM_MEDIA_ID","FROM_SEARCH","QUEUE_ITEM","FROM_URI","PREPARE","PREP_ID","PREP_SEARCH","PREP_URI"};
  static void pinta(MediaController c) {
    PlaybackState p = c.getPlaybackState(); MediaMetadata m = c.getMetadata(); StringBuilder s = new StringBuilder();
    if (p != null) for (int i = 0; i < N.length; i++) if ((p.getActions() & (1L << i)) != 0) s.append(N[i]).append(' ');
    System.out.println("SONDA " + c.getPackageName() + " estado=" + (p == null ? "?" : p.getState() + " pos=" + p.getPosition()) + " titulo=" + (m == null ? null : m.getString(MediaMetadata.METADATA_KEY_TITLE)) + " admite=" + s);
  }
  public static void main(String[] a) throws Exception {
    Looper.prepareMainLooper();
    Class<?> t = Class.forName("android.app.ActivityThread");
    Object h = t.getMethod("systemMain").invoke(null);
    Context ctx = (Context) t.getMethod("getSystemContext").invoke(h);
    Context shell = ctx.createPackageContext("com.android.shell", 0);
    MediaSessionManager g = (MediaSessionManager) shell.getSystemService(Context.MEDIA_SESSION_SERVICE);
    List<MediaController> l = g.getActiveSessions(null);
    if (l.isEmpty()) System.out.println("SONDA sin sesiones");
    for (MediaController c : l) {
      if (a.length < 2) { pinta(c); continue; }
      if (!c.getPackageName().equals(a[0])) continue;
      MediaController.TransportControls k = c.getTransportControls();
      switch (a[1]) {
        case "uri": k.playFromUri(Uri.parse(a[2]), new Bundle()); break;
        case "busca": k.playFromSearch(a[2], new Bundle()); break;
        case "play": k.play(); break;
        case "pause": k.pause(); break;
        case "seek": k.seekTo(Long.parseLong(a[2])); break;
      }
      System.out.println("SONDA mandado " + a[1]);
    }
    System.exit(0);
  }
}
