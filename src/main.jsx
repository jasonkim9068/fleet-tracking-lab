import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {depots,vehicles,snapshot,time,eventsAt} from './fleet.mjs';
import './style.css';
const range=100;
const roads=['M0 358L93 335 192 301 243 268 356 248 439 218 624 190','M271 0L284 82 296 138 326 188 356 248 398 294 428 353 506 440','M76 440L107 333 164 282 189 224 240 177 296 138 368 111 624 72','M362 440L470 387 509 346 543 299 557 251 540 206 570 142 624 117','M0 123L149 156 240 177 326 188 439 218 557 251 624 277','M0 268L81 241 189 224 237 211','M0 390L152 390 251 372 370 366 470 387 624 410','M0 51L117 87 181 100 284 82 624 14','M79 0L117 87 149 156 158 201 164 282 149 361 152 390 180 440','M446 0L426 80 368 111 341 143 326 188','M580 0L570 142 509 165 439 218 397 246 398 294 370 366'];
const badge={ 'In transit':'good','Signal stale':'warn','Delivered':'done'};
function App(){
 const [tick, setTick]=useState(0),[playing,setPlaying]=useState(false),[selected,setSelected]=useState('FLT-201'),[filter,setFilter]=useState('All'),[eventType,setEventType]=useState('All events');
 useEffect(()=>{
  if(!playing)return;
  const timer=setInterval(()=>setTick(t=>Math.min(range,t+1)),850);
  return ()=>clearInterval(timer);
 },[playing]);
 useEffect(()=>{if(tick===range)setPlaying(false)},[tick]);
 const fleet=vehicles.map(v=>snapshot(v,tick));
 const filtered=fleet.filter(v=>filter==='All'||v.state===filter);
 const active=filtered.find(v=>v.id===selected)||filtered[0];
 const rows=eventsAt(tick).filter(e=>eventType==='All events'||e.type===eventType);
 const count=s=>fleet.filter(v=> v.state===s).length;
 return <div className="shell">
  <header className="top"><div className="brand"><span className="logo" aria-hidden="true">↗</span> Fleet Relay <small>OPERATIONS LAB</small></div><span className="sim"><i/> SIMULATED TELEMETRY</span></header>
  <main>
   <div className="page"><div><span className="kicker">FLEET CONTROL / SECTOR 07</span><h1>Fleet monitor</h1></div><div className="metric"><span>SIMULATION TIME</span><strong>{time(tick)} <small>LOCAL</small></strong></div></div>
   <div className="counts">{Object.keys(badge).map(s=><button className="stat" key={s} aria-pressed={filter===s} onClick={()=>setFilter(filter===s?'All':s)}><i className={badge[s]}/><strong>{count(s)}</strong><span>{s}</span></button>)}</div>
   <div className="workspace">
    <section className="panel map-panel" aria-label="Route map">
     <div className="heading"><div><h2>Route map</h2><p>Sector 07 · fictional road network</p></div><span className="map-label">MAP / 01</span></div>
     <svg className="map" viewBox="0 0 624 440" role="img" aria-label="Synthetic fleet positions and routes">
      <defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#293536"/></pattern></defs>
      <rect width="624" height="440" fill="url(#grid)"/><path d="M-14 200Q90 338 293 340T662 334" stroke="#172e36" strokeWidth="58" fill="none"/>
      {roads.map((d,i)=><path key={d} d={d} stroke={i<4?'#384547':'#293637'} strokeWidth={i<4?7:3} fill="none"/>)}
      {active && <polyline points={active.points.map(p=>p.join(',')).join(' ')} fill="none" stroke={active.signal==='stale'?'#e8ad69':'#7de6b9'} strokeWidth="3" strokeDasharray={active.signal==='stale'?'4 6':'none'} opacity=".72"/>}
      {depots.map(d=><g key={d.name}><rect x={d.x-6} y={d.y-6} width="12" height="12" rx="2" fill="#182324" stroke="#9baea8"/><text x={d.x+12} y={d.y-10} fill="#d2dfdb" fontSize="12">{d.name}</text></g>)}
      {filtered.map(v=><g key={v.id} transform={'translate('+v.coords.join(' ')+')'} className={'pin '+badge[v.state]} onClick={()=>setSelected(v.id)}><circle className="halo" r={v.id===active?.id?19:13}/><circle r="7"/><text x="11" y="5">{v.id.slice(4)}</text></g>)}
     </svg>
     <div className="playback"><button className="primary" onClick={()=>{if(tick===range)setTick(0);setPlaying(!playing)}}>{playing?'Pause simulation':'Play simulation'}</button><button onClick={()=>setTick(t=>Math.min(range,t+1))}>Step</button><label><span>Replay minute</span><input aria-label="Replay minute" type="range" min="0" max={range} value={tick} onChange={e=>{setPlaying(false);setTick(Number(e.target.value));}}/></label><button onClick={()=>{setTick(0);setPlaying(false)}}>Reset</button></div>
    </section>
    <section className="panel roster"><div className="heading"><div><h2>Vehicles</h2><p>{filtered.length} of {fleet.length} shown</p></div><label className="sr" htmlFor="status">Vehicle status</label><select id="status" value={filter} onChange={e=>setFilter(e.target.value)}>{['All',...Object.keys(badge)].map(s=><option key={s}>{s}</option>)}</select></div>
    <ul>{filtered.map(v=><li key={v.id}><button className="vehicle" aria-pressed={active?.id===v.id} onClick={()=>setSelected(v.id)}><i className={badge[v.state]}/><span><strong>{v.id}</strong><small>{v.route}</small></span><span className={'pill '+badge[v.state]}>{v.state}</span></button></li>)}</ul>
    {active ? <div className="details" aria-label="Selected vehicle"><span className="kicker">SELECTED / {active.id}</span><h3>{active.route}</h3><dl><div><dt>Driver</dt><dd>{active.driver}</dd></div><div><dt>Speed</dt><dd>{active.signal==='stale'?'Unknown':active.speed+' mph'}</dd></div><div><dt>ETA</dt><dd>{active.eta===null?'—':active.eta+' min'}</dd></div><div><dt>Last signal</dt><dd>{active.lastSeen}</dd></div></dl><progress aria-label="Route progress" value={active.progress} max="1"/><p>{Math.round(active.progress*100)}% of route · {active.signal==='stale'?'Last known position':'Current simulated position'}</p></div>:<p className="empty">No vehicles match this status.</p>}
    </section>
   </div>
   <section className="panel event-panel"><div className="heading"><div><h2>Event timeline</h2><p>Changes as of {time(tick)}</p></div><label className="sr" htmlFor="event-type">Event type</label><select id="event-type" value={eventType} onChange={e=>setEventType(e.target.value)}><option>All events</option><option value="signal">Signal events</option><option value="route">Route events</option><option value="delivery">Delivery events</option></select></div>
    {rows.length?<ul>{rows.map(e=><li key={e.id+e.title}><time>{time(e.tick)}</time><span className="event-id">{e.id}</span><span><strong>{e.title}</strong><small>{e.detail}</small></span></li>)}</ul>:<p className="empty">No matching events.</p>}
   </section>
   <footer><span>FLEET RELAY / INTERACTIVE DEMO</span><span>Fictional telemetry. No connection to live tracking services.</span></footer>
  </main>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
