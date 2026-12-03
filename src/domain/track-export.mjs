import {appendPoint,trackMeters} from './tracks.mjs'
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'')
export function trackGPX(t){
 const segments=[];for(const p of t.points){if(p.break||!segments.length)segments.push([]);segments.at(-1).push(`<trkpt lat="${p.lat}" lon="${p.lon}"><time>${new Date(p.time).toISOString()}</time></trkpt>`)}
 return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Uai Cicloviagem" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${escape(t.name)}</name>${segments.map(s=>`<trkseg>${s.join('')}</trkseg>`).join('')}</trk></gpx>`;
}
// Replay-safe: after a committed batch but before native ack, timestamps prevent duplicates.
export function ingestNative(s,key,points){let count=0;for(const p of points){if(appendPoint(s,key,{timestamp:p.time,coords:{latitude:p.lat,longitude:p.lon,accuracy:p.acc}},p.gap))count++}return count;}
// Equirectangular sketch, north up, no street map or Internet. Preserve segment breaks.
export function trackSketch(t,width=320,height=200){
 const pts=t.points;if(!pts.length)return {paths:[],start:null,end:null,meters:0};const origin=pts[0],scale=Math.max(.000001,Math.cos(origin.lat*Math.PI/180));
 // Unwrap longitude at the antimeridian.
 let lon=origin.lon,last=origin.lon;const xy=pts.map(p=>{lon+=((p.lon-last+540)%360)-180;last=p.lon;return {x:(lon-origin.lon)*scale,y:origin.lat-p.lat,gap:p.break}});
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;for(const p of xy){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y)}
 const z=Math.min((width-28)/Math.max(maxX-minX,.000001),(height-28)/Math.max(maxY-minY,.000001));const project=p=>({x:+(width/2+(p.x-(minX+maxX)/2)*z).toFixed(2),y:+(height/2+(p.y-(minY+maxY)/2)*z).toFixed(2)});
 const paths=[];const step=Math.max(1,Math.ceil(xy.length/4000));for(let i=0;i<xy.length;i++){const p=xy[i];if(p.gap||i===0)paths.push([]);if(p.gap||i===0||i===xy.length-1||xy[i+1]?.gap||i%step===0){const a=project(p);paths.at(-1).push(`${a.x},${a.y}`)}}
 return {paths:paths.map(p=>p.join(' ')),start:project(xy[0]),end:project(xy.at(-1)),meters:trackMeters(t)};
}
