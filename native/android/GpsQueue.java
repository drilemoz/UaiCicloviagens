package alsistemas.uaicicloviagem;

import android.content.Context;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.location.Location;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;

/** Private durable queue. Rows are deleted only after the web database commits them. */
final class GpsQueue extends SQLiteOpenHelper {
    GpsQueue(Context context) { super(context, "uai-gps.db", null, 1); }
    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE samples (id INTEGER PRIMARY KEY AUTOINCREMENT, track TEXT NOT NULL, lat REAL NOT NULL, lon REAL NOT NULL, acc REAL NOT NULL, ts INTEGER NOT NULL, gap INTEGER NOT NULL)");
        db.execSQL("CREATE INDEX samples_track ON samples(track,id)");
    }
    @Override public void onUpgrade(SQLiteDatabase db,int oldVersion,int newVersion) { throw new IllegalStateException("Unsupported GPS schema"); }
    boolean hasOther(String key) {
        try (Cursor c=getReadableDatabase().rawQuery("SELECT 1 FROM samples WHERE track<>? LIMIT 1",new String[]{key})) {return c.moveToFirst();}
    }
    boolean add(String key, Location l, boolean gap) {
        SQLiteDatabase db=getWritableDatabase();
        try(Cursor c=db.rawQuery("SELECT count(*) FROM samples",null)){if(c.moveToFirst()&&c.getLong(0)>=50000)return false;}
        ContentValues v=new ContentValues(); v.put("track",key);v.put("lat",l.getLatitude());v.put("lon",l.getLongitude());v.put("acc",l.getAccuracy());v.put("ts",l.getTime());v.put("gap",gap?1:0);
        db.insertOrThrow("samples",null,v);return true;
    }
    JSArray read(String key) {
        JSArray result=new JSArray();
        try(Cursor c=getReadableDatabase().rawQuery("SELECT id,lat,lon,acc,ts,gap FROM samples WHERE track=? ORDER BY id LIMIT 250",new String[]{key})) {
            while(c.moveToNext()) { JSObject p=new JSObject();p.put("id",c.getLong(0));p.put("lat",c.getDouble(1));p.put("lon",c.getDouble(2));p.put("acc",c.getDouble(3));p.put("time",c.getLong(4));p.put("gap",c.getInt(5)!=0);result.put(p); }
        }return result;
    }
    // For recovery when the local snapshot cannot accept more points. Keep rows until export succeeds.
    long writePending(String key,java.io.Writer out) throws java.io.IOException {
        long last=0;out.write("{\"format\":\"uai-gps-pending-v1\",\"track\":"+org.json.JSONObject.quote(key)+",\"points\":[");
        try(Cursor c=getReadableDatabase().rawQuery("SELECT id,lat,lon,acc,ts,gap FROM samples WHERE track=? ORDER BY id",new String[]{key})) {
            while(c.moveToNext()){if(last!=0)out.write(",");last=c.getLong(0);JSObject p=new JSObject();p.put("id",last);p.put("lat",c.getDouble(1));p.put("lon",c.getDouble(2));p.put("acc",c.getDouble(3));p.put("time",c.getLong(4));p.put("gap",c.getInt(5)!=0);out.write(p.toString());}
        }out.write("]}");return last;
    }
    void ack(String key,long through){getWritableDatabase().delete("samples","track=? AND id<=?",new String[]{key,Long.toString(through)});}
}
