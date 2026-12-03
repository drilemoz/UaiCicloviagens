import {readFileSync,writeFileSync,existsSync,copyFileSync,mkdirSync} from 'node:fs'
const meta=JSON.parse(readFileSync('package.json','utf8'));
if(!Number.isSafeInteger(meta.androidVersionCode)||meta.androidVersionCode<1||!/^[0-9]+\.[0-9]+\.[0-9]+(?:-(?:alpha|beta|rc)\.[0-9]+)?$/.test(meta.version))throw Error('Metadados da versão inválidos');
const path='android/app/build.gradle',variables='android/variables.gradle';let gradle=readFileSync(path,'utf8');const replace=(s,re,v)=>{if(!re.test(s))throw Error('Configuração Android não encontrada: '+re);return s.replace(re,v)};gradle=replace(gradle,/versionCode\s+\d+/,`versionCode ${meta.androidVersionCode}`);gradle=replace(gradle,/versionName\s+["'][^"']+["']/,`versionName "${meta.version}"`);// Standalone APKs, not dynamic-feature/configuration APKs. Keep a universal fallback.
const marker='// UAI ABI SPLITS';
if(!gradle.includes(marker))gradle=replace(gradle,/android\s*\{/ ,`android {
    ${marker}
    splits {
        abi {
            enable true
            reset()
            include 'armeabi-v7a', 'arm64-v8a'
            universalApk true
        }
    }`);
writeFileSync(path,gradle);let v=readFileSync(variables,'utf8');v=replace(v,/compileSdkVersion\s*=\s*\d+/,'compileSdkVersion = 36');v=replace(v,/targetSdkVersion\s*=\s*\d+/,'targetSdkVersion = 36');writeFileSync(variables,v);
// Android legacy bitmaps and separate transparent adaptive foregrounds.
const res='android/app/src/main/res';
for(const density of ['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi']){
 const dir=`${res}/mipmap-${density}`;mkdirSync(dir,{recursive:true});
 for(const name of ['ic_launcher','ic_launcher_round'])copyFileSync(`public/android-${density}.png`,`${dir}/${name}.png`);
 copyFileSync(`public/android-foreground-${density}.png`,`${dir}/ic_launcher_foreground.png`);
}
const adaptive=`${res}/mipmap-anydpi-v26`;mkdirSync(adaptive,{recursive:true});
for(const name of ['ic_launcher','ic_launcher_round'])writeFileSync(`${adaptive}/${name}.xml`,`<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/uai_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>`);
mkdirSync(`${res}/values`,{recursive:true});writeFileSync(`${res}/values/uai_launcher_colors.xml`,`<resources><color name="uai_launcher_background">#14532d</color></resources>`);
console.log('Android: ID, versão e SDK preparados')

const manifest="android/app/src/main/AndroidManifest.xml";let xml=readFileSync(manifest,"utf8");for(const permission of ["ACCESS_COARSE_LOCATION","ACCESS_FINE_LOCATION"]){if(!xml.includes("android.permission."+permission))xml=replace(xml,/<\/manifest>/,`    <uses-permission android:name="android.permission.${permission}" />\n</manifest>`)}writeFileSync(manifest,xml);
// Native foreground GPS service, copied after `cap add/sync`.
const java='android/app/src/main/java/alsistemas/uaicicloviagem';mkdirSync(java,{recursive:true});
for(const file of ['GpsQueue.java','GpsService.java','UaiGpsPlugin.java'])copyFileSync(`native/android/${file}`,`${java}/${file}`);
const main=`${java}/MainActivity.java`;let activity=readFileSync(main,'utf8');
if(!activity.includes('registerPlugin(UaiGpsPlugin.class)')){
 if(/void\s+onCreate\s*\(/.test(activity))activity=replace(activity,/super\.onCreate\(savedInstanceState\);/,'registerPlugin(UaiGpsPlugin.class);\n        super.onCreate(savedInstanceState);');
 else activity=replace(activity,/class MainActivity extends BridgeActivity\s*\{/,'class MainActivity extends BridgeActivity {\n    @Override public void onCreate(android.os.Bundle savedInstanceState) {\n        registerPlugin(UaiGpsPlugin.class);\n        super.onCreate(savedInstanceState);\n    }');
 writeFileSync(main,activity);
}
xml=readFileSync(manifest,'utf8');
for(const permission of ['FOREGROUND_SERVICE','FOREGROUND_SERVICE_LOCATION','POST_NOTIFICATIONS'])if(!xml.includes('android.permission.'+permission))xml=replace(xml,/<\/manifest>/,`    <uses-permission android:name="android.permission.${permission}" />\n</manifest>`);
if(!xml.includes('.GpsService'))xml=replace(xml,/<\/application>/,'    <service android:name=".GpsService" android:exported="false" android:foregroundServiceType="location" />\n    </application>');
writeFileSync(manifest,xml);
