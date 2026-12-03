package alsistemas.uaicicloviagem;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name="UaiGps",permissions={@Permission(alias="notifications",strings={Manifest.permission.POST_NOTIFICATIONS})})
public final class UaiGpsPlugin extends Plugin {
    private String key(PluginCall call){String k=call.getString("key","");if(k.isEmpty()||k.length()>300)throw new IllegalArgumentException("Trajeto inválido");return k;}
    @PluginMethod public void notificationPermission(PluginCall call){
        if(Build.VERSION.SDK_INT<33||getPermissionState("notifications")==PermissionState.GRANTED){call.resolve();return;}
        requestPermissionForAlias("notifications",call,"notificationResult");
    }
    @PermissionCallback private void notificationResult(PluginCall call){if(getPermissionState("notifications")==PermissionState.GRANTED)call.resolve();else call.reject("Autorize notificações para acompanhar a gravação GPS.");}
    @PluginMethod public void start(PluginCall call){
        getActivity().runOnUiThread(()->{try{String k=key(call);
            if(getContext().checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)!=PackageManager.PERMISSION_GRANTED)throw new IllegalStateException("Autorize a localização precisa.");
            if(!GpsService.activeKey.isEmpty())throw new IllegalStateException("GPS já iniciado.");
            try(GpsQueue q=new GpsQueue(getContext())){if(q.hasOther(k))throw new IllegalStateException("Existem pontos pendentes de outro trajeto.");}
            GpsService.error="";GpsService.activeKey=k;
            try{Intent i=new Intent(getContext(),GpsService.class).putExtra("track",k);if(Build.VERSION.SDK_INT>=26)getContext().startForegroundService(i);else getContext().startService(i);}catch(Exception e){GpsService.activeKey="";throw e;}
            call.resolve();
        }catch(Exception e){call.reject(e.getMessage());}});
    }
    @PluginMethod public void stop(PluginCall call){getActivity().runOnUiThread(()->{try{String k=key(call);if(!GpsService.activeKey.isEmpty()&&!GpsService.activeKey.equals(k))throw new IllegalStateException("Outro trajeto está ativo.");if(!getContext().stopService(new Intent(getContext(),GpsService.class)))GpsService.activeKey="";call.resolve();}catch(Exception e){call.reject(e.getMessage());}});}
    @PluginMethod public void read(PluginCall call){try(GpsQueue q=new GpsQueue(getContext())){String k=key(call);JSObject r=new JSObject();r.put("points",q.read(k));r.put("running",GpsService.activeKey.equals(k));r.put("error",GpsService.error);call.resolve(r);}catch(Exception e){call.reject(e.getMessage());}}
    @PluginMethod public void ack(PluginCall call){try(GpsQueue q=new GpsQueue(getContext())){long n=call.getData().optLong("through",0);if(n<=0)throw new IllegalArgumentException("Lote inválido");q.ack(key(call),n);call.resolve();}catch(Exception e){call.reject(e.getMessage());}}
    @PluginMethod public void archivePending(PluginCall call){
        try{key(call);if(!GpsService.activeKey.isEmpty())throw new IllegalStateException("Pause o GPS antes de arquivar.");
            Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,"gps-pendente.json");startActivityForResult(call,i,"archiveResult");
        }catch(Exception e){call.reject(e.getMessage());}
    }
    @ActivityCallback private void archiveResult(PluginCall call,ActivityResult result){
        if(call==null)return;if(result.getResultCode()!=Activity.RESULT_OK||result.getData()==null){call.reject("Exportação cancelada.");return;}
        try(GpsQueue q=new GpsQueue(getContext())){String k=key(call);if(!GpsService.activeKey.isEmpty())throw new IllegalStateException("Pause o GPS.");long last;
            try(OutputStream out=getContext().getContentResolver().openOutputStream(result.getData().getData(),"wt")){if(out==null)throw new IllegalStateException("Arquivo indisponível");try(java.io.Writer writer=new java.io.BufferedWriter(new java.io.OutputStreamWriter(out,StandardCharsets.UTF_8))){last=q.writePending(k,writer);}}
            if(last>0)q.ack(k,last);call.resolve();
        }catch(Exception e){call.reject(e.getMessage());}
    }
    @PluginMethod public void exportFile(PluginCall call){
        String name=call.getString("name","trajeto.gpx"),content=call.getString("content","");if(content.isEmpty()||content.length()>32000000||content.getBytes(StandardCharsets.UTF_8).length>32000000){call.reject("Arquivo inválido ou muito grande.");return;}
        Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(call.getString("mime","application/gpx+xml")).putExtra(Intent.EXTRA_TITLE,name);
        startActivityForResult(call,i,"exportResult");
    }
    @ActivityCallback private void exportResult(PluginCall call,ActivityResult result){
        if(call==null)return;if(result.getResultCode()!=Activity.RESULT_OK||result.getData()==null){call.reject("Exportação cancelada.");return;}
        Uri uri=result.getData().getData();try(OutputStream out=getContext().getContentResolver().openOutputStream(uri,"wt")){if(out==null)throw new IllegalStateException("Arquivo indisponível");out.write(call.getString("content","").getBytes(StandardCharsets.UTF_8));call.resolve();}catch(Exception e){call.reject(e.getMessage());}
    }
}
