import {readFileSync,writeFileSync,existsSync,copyFileSync,mkdirSync} from 'node:fs'
const path='android/app/build.gradle',variables='android/variables.gradle';let gradle=readFileSync(path,'utf8');const replace=(s,re,v)=>{if(!re.test(s))throw Error('Configuração Android não encontrada: '+re);return s.replace(re,v)};gradle=replace(gradle,/versionCode\s+\d+/,'versionCode 12');gradle=replace(gradle,/versionName\s+["'][^"']+["']/,'versionName "0.1.0-alpha.12"');// Standalone APKs, not dynamic-feature/configuration APKs. Keep a universal fallback.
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
