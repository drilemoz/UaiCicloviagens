import {readFileSync,writeFileSync,existsSync,copyFileSync,mkdirSync} from 'node:fs'
const path='android/app/build.gradle',variables='android/variables.gradle';let gradle=readFileSync(path,'utf8');const replace=(s,re,v)=>{if(!re.test(s))throw Error('Configuração Android não encontrada: '+re);return s.replace(re,v)};gradle=replace(gradle,/versionCode\s+\d+/,'versionCode 10');gradle=replace(gradle,/versionName\s+["'][^"']+["']/,'versionName "0.1.0-alpha.10"');// Standalone APKs, not dynamic-feature/configuration APKs. Keep a universal fallback.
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
for(const density of ['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi']){const dir=`android/app/src/main/res/mipmap-${density}`;mkdirSync(dir,{recursive:true});for(const name of ['ic_launcher','ic_launcher_round','ic_launcher_foreground'])copyFileSync(`public/android-${density}.png`,`${dir}/${name}.png`)}
// Keep generated adaptive launcher XML; its foreground resolves to the custom resources.
console.log('Android: ID, versão e SDK preparados')
