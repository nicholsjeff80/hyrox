import test from 'node:test'
import assert from 'node:assert/strict'
import {events,standard,elapsed,stamp,split,sum,time,edit,standing,expand,done} from './public/engine.js'
const work=events({mode:'Event',rounds:standard})
const runner=()=>({start:null,times:[],work})
test('modes and standard course',()=>{
  assert.equal(work.length,16)
  assert.equal(events({mode:'Round',rounds:standard}).length,8)
  assert.equal(events({mode:'Lap',laps:12}).length,12)
})
test('late starts compare matching checkpoints, not clock time',()=>{
  const a=runner(),b=runner(),s={people:[a,b]}
  stamp(a,0);stamp(b,300000);stamp(a,310000);stamp(b,590000)
  assert.deepEqual(standing(s,b),{rank:1,gap:0})
  assert.equal(standing(s,a).gap,20000)
  stamp(a,600000)
  assert.equal(standing(s,b).rank,1)
  assert.equal(standing(s,a),null)
  a.work=work.slice(0,5)
  assert.equal(standing(s,b),null)
})
test('missed boundary preserves totals and accepts chronological repairs',()=>{
  const a=runner()
  stamp(a,0);stamp(a,180000,true)
  assert.equal(split(a,0),null);assert.equal(split(a,1),null)
  assert.equal(sum(a,[0,1]),null)
  assert.equal(edit(a,0,190000),false)
  assert.equal(edit(a,0,100000),true)
  assert.equal(split(a,1),80000)
  assert.equal(sum(a,[0,1]),180000)
})
test('pause and countdown are excluded, including when restored',()=>{
  const s={lost:0,pause:5000}
  assert.equal(elapsed(s,8000),5000)
  delete s.pause;s.resume=11000;s.lost=6000
  assert.equal(elapsed(s,9000),5000)
  assert.equal(elapsed(s,12000),6000)
})
test('finish and DNF lock taps',()=>{
  const a=runner();stamp(a,10)
  for(let i=1;i<=16;i++)stamp(a,10+100*i)
  assert.ok(done(a));stamp(a,9999);assert.equal(time(a,9999),1600)
  const b=runner();stamp(b,50);stamp(b,150);b.stop=200;stamp(b,999)
  assert.equal(time(b,300),150);assert.equal(split(b,0),100);assert.equal(b.times.length,1)
})
test('every expansion preserves distinct positions and times',()=>{
  for(let cap=2;cap<=12;cap+=2){
    const s={cap,people:Array.from({length:cap},(_,slot)=>({slot,start:70}))}
    expand(s);assert.equal(s.cap,Math.min(cap+2,12))
    assert.equal(new Set(s.people.map(a=>a.slot)).size,cap)
    assert.ok(s.people.every(a=>a.slot<s.cap&&a.start===70))
  }
})
