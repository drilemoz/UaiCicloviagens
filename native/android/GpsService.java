package alsistemas.uaicicloviagem;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.location.*;
import android.os.*;

/** Starts only after explicit user action while the Activity is visible. No boot restart or upload. */
public final class GpsService extends Service implements LocationListener {
    static final String CHANNEL="uai-gps";
    static volatile String activeKey="";
    static volatile String error="";
    private LocationManager manager;
    private GpsQueue queue;
    private String key="";
    private boolean gap=true;
    private long startedAt;
    @Override public IBinder onBind(Intent intent){return null;}
    @Override public int onStartCommand(Intent intent,int flags,int startId){
        if(intent==null||"stop".equals(intent.getAction())){stopSelf();return START_NOT_STICKY;}
        if(!key.isEmpty())return START_NOT_STICKY;
        key=intent.getStringExtra("track");
        if(key==null||key.isEmpty()){stopSelf();return START_NOT_STICKY;}
        try {
            NotificationManager nm=getSystemService(NotificationManager.class);
            if(Build.VERSION.SDK_INT>=26)nm.createNotificationChannel(new NotificationChannel(CHANNEL,"Registro de trajeto GPS",NotificationManager.IMPORTANCE_LOW));
            PendingIntent open=PendingIntent.getActivity(this,1,new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            PendingIntent stop=PendingIntent.getService(this,2,new Intent(this,GpsService.class).setAction("stop"),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            Notification n=(Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CHANNEL):new Notification.Builder(this)).setSmallIcon(android.R.drawable.ic_menu_mylocation).setContentTitle("Uai Cicloviagem").setContentText("Registrando trajeto localmente").setContentIntent(open).setOngoing(true).addAction(new Notification.Action.Builder(android.R.drawable.ic_media_pause,"Pausar GPS",stop).build()).build();
            if(Build.VERSION.SDK_INT>=29)startForeground(160,n,ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);else startForeground(160,n);
            queue=new GpsQueue(this);manager=getSystemService(LocationManager.class);
            if(!manager.isProviderEnabled(LocationManager.GPS_PROVIDER))throw new IllegalStateException("Ative o GPS do aparelho.");
            startedAt=System.currentTimeMillis();
            manager.requestLocationUpdates(LocationManager.GPS_PROVIDER,10000L,5f,this,Looper.getMainLooper());
        }catch(Exception e){error="GPS: "+e.getMessage();stopSelf();}
        return START_NOT_STICKY;
    }
    @Override public void onLocationChanged(Location l){
        if(queue==null||l==null||!l.hasAccuracy()||l.getAccuracy()<0||l.getAccuracy()>35||l.getTime()<startedAt)return;
        try {if(!queue.add(key,l,gap)){error="Fila GPS cheia. Abra o aplicativo para salvar os pontos.";stopSelf();}else gap=false;}
        catch(Exception e){error="Não foi possível salvar ponto GPS: "+e.getMessage();stopSelf();}
    }
    @Override public void onProviderDisabled(String provider){error="GPS desativado. Retome manualmente.";stopSelf();}
    @Override public void onProviderEnabled(String provider){}
    @Override public void onStatusChanged(String p,int s,Bundle extras){}
    @Override public void onDestroy(){try{if(manager!=null)manager.removeUpdates(this);}catch(Exception ignored){}finally{if(queue!=null)queue.close();activeKey="";stopForeground(STOP_FOREGROUND_REMOVE);super.onDestroy();}}
}
