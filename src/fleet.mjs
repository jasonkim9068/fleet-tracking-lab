export const depots = [
 {x:107,y:333,name:'West Yard'}, {x:296,y:138,name:'North Dock'}, {x:540,y:206,name:'East Terminal'}, {x:470,y:387,name:'South Hub'}
];
export const vehicles = [
 {id:'FLT-201',driver:'Driver A',route:'West Yard → East Terminal',points:[[107,333],[182,311],[252,267],[356,248],[439,218],[540,206]],start:.38,rate:.014,signal:'fresh',speed:48},
 {id:'FLT-202',driver:'Driver B',route:'North Dock → South Hub',points:[[296,138],[326,188],[356,248],[398,294],[428,353],[470,387]],start:.28,rate:.011,signal:'fresh',speed:39},
 {id:'FLT-203',driver:'Driver C',route:'West Yard → North Dock',points:[[107,333],[164,282],[189,224],[240,177],[296,138]],start:.66,rate:0,signal:'stale',speed:0},
 {id:'FLT-204',driver:'Driver D',route:'South Hub → East Terminal',points:[[470,387],[509,346],[543,299],[557,251],[540,206]],start:.12,rate:.009,signal:'fresh',speed:32},
 {id:'FLT-205',driver:'Driver E',route:'East Terminal → West Yard',points:[[540,206],[439,218],[356,248],[252,267],[182,311],[107,333]],start:1,rate:0,signal:'fresh',speed:0},
];
const clock = t=> 8*60 + 40 + t;
export function time(t) {const m=clock(t);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
export function position(points,p) {
 const lens=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
 let dist=lens.reduce((a,b)=>a+b,0)*Math.max(0,Math.min(p,1));
 for(let i=0;i<lens.length;i++){
  if(dist<=lens[i] || i===lens.length-1){
   const r=lens[i] ? Math.min(1,dist/lens[i]):0;
   return [0,1].map(axis=>points[i][axis]+(points[i+1][axis]-points[i][axis])*r);
  }
  dist-=lens[i];
 }
 return points[0];
}
export function snapshot(vehicle,tick) {
 const signal=vehicle.signal==='stale' && tick<14?'stale':'fresh';
 const recovering=vehicle.signal==='stale' && tick>=14;
 const progress=Math.min(1,vehicle.start+(recovering?Math.max(0,tick-14)*.012:vehicle.rate*tick));
 const partial=progress<1;
 return {...vehicle, progress,coords:position(vehicle.points,progress),signal,
  state:signal==='stale'?'Signal stale':partial?'In transit':'Delivered',
  moving:partial && signal==='fresh',speed:partial && signal==='fresh'?(recovering?33:vehicle.speed):0,
  eta:partial && signal==='fresh'? Math.ceil((1-progress)/(recovering?.012:vehicle.rate)):null,
  lastSeen:signal==='stale'? time(0)+' − 8 min':time(tick)
 };
}
export function eventsAt(t){
 const items=[
 {tick:0,id:'FLT-203',type:'signal',title:'Location feed stale',detail:'Last known fix retained; ETA suppressed.'},
 {tick:0,id:'FLT-205',type:'delivery',title:'Arrived at West Yard',detail:'Delivery completed at the route endpoint.'},
 {tick:0,id:'FLT-201',type:'route',title:'Route in progress',detail:'East Terminal is the next scheduled stop.'},
 {tick:14,id:'FLT-203',type:'signal',title:'Location feed restored',detail:'New fixes available; ETA recalculated.'}
 ];
 for(const v of vehicles.filter(v=>v.start<1)) {
  const arrival=v.rate?Math.ceil((1-v.start)/v.rate):14+Math.ceil((1-v.start)/.012);
  items.push({tick:arrival,id:v.id,type:'delivery',title:'Arrived at '+v.route.split(' → ')[1],detail:'Delivery completed at the route endpoint.'});
 }
 return items.filter(x=> x.tick<=t).sort((a,b)=>b.tick-a.tick);
}
