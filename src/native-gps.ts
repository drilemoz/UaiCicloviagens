import { Capacitor, registerPlugin } from '@capacitor/core'
export const nativeGps=Capacitor.getPlatform()==='android'
export interface NativePoint {id:number;lat:number;lon:number;acc:number;time:number;gap:boolean}
interface Bridge {notificationPermission():Promise<void>;start(o:{key:string}):Promise<void>;stop(o:{key:string}):Promise<void>;read(o:{key:string}):Promise<{running:boolean;error:string;points:NativePoint[]}>;ack(o:{key:string;through:number}):Promise<void>;archivePending(o:{key:string}):Promise<void>;exportFile(o:{name:string;mime:string;content:string}):Promise<void>}
export const gpsBridge=registerPlugin<Bridge>('UaiGps')
