import {test} from 'node:test';
import assert from 'node:assert/strict';
import {vehicles,snapshot,eventsAt,position,time} from '../src/fleet.mjs';
test('interpolates by path distance and clamps outside a route',()=>{const p=[[0,0],[3,0],[3,4]];assert.deepEqual(position(p,.5),[3,.5]);assert.deepEqual(position(p,2),[3,4]);assert.deepEqual(position(p,-1),[0,0]);});
test('stale signal holds last known fix and suppresses ETA',()=>{const v=vehicles[2];const s=snapshot(v,13);assert.deepEqual(s.coords,snapshot(v,0).coords);assert.equal(s.state,'Signal stale');assert.equal(s.eta,null);});
test('recovery restores ETA and movement',()=>{const v=vehicles[2];const s=snapshot(v,14);assert.equal(s.state,'In transit');assert.ok(s.eta>0);assert.notDeepEqual(snapshot(v,15).coords,s.coords);assert.equal(eventsAt(13).some(x=>x.title.includes('restored')),false);assert.equal(eventsAt(14)[0].title,'Location feed restored');});
test('arrival reaches endpoint and freezes motion',()=>{const v=vehicles[0];const at=snapshot(v,100);assert.equal(at.state,'Delivered');assert.equal(at.speed,0);assert.equal(at.eta,null);assert.deepEqual(at.coords,v.points.at(-1));assert.ok(eventsAt(100).some(x=>x.id===v.id&&x.type==='delivery'));assert.equal(time(80),'10:00');});
