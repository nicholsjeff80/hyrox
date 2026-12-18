export const standard = ['SkiErg 1000 m','Sled Push 50 m','Sled Pull 50 m','Burpee Broad Jumps 80 m','Row 1000 m','Farmers Carry 200 m','Sandbag Lunges 100 m','Wall Balls 100 reps'].map(task=>[1000,task])
export function events(c){
  if(c.mode==='Lap')return Array.from({length:c.laps},(_,i)=>({name:'Lap '+(i+1),m:c.distance}))
  return c.rounds.flatMap(([m,task],i)=>c.mode==='Round'?
    [{name:'Round '+(i+1),detail:m+' m + '+task}]:
    [{name:'Run '+(i+1),m},{name:task}])
}
export function elapsed(s,now=Date.now()){
  return (s.pause??Math.max(now,s.resume||0))-s.lost
}
export const done=a=>a.times.length===a.work.length
export const time=(a,t)=>a.start==null?0:done(a)?a.times.at(-1):Math.max(0,(a.stop??t)-a.start)
export function split(a,i){
  const prev=i?a.times[i-1]:0
  return prev==null||a.times[i]==null?null:a.times[i]-prev
}
export function stamp(a,t,miss=false){
  if(done(a)||a.stop!=null)return
  if(a.start==null){a.start=t;return}
  if(miss&&a.times.length+1<a.work.length)a.times.push(null)
  a.times.push(time(a,t))
}
export function edit(a,i,v){
  const before=a.times.slice(0,i).filter(Number.isFinite).at(-1)??0
  const after=a.times.slice(i+1).find(Number.isFinite)??Infinity
  if(!Number.isFinite(v)||v<=before||v>=after)return false
  a.times[i]=v
  return true
}
export const key=w=>JSON.stringify(w).toLowerCase()
export function standing(s,a){
  const i=a.times.length-1
  if(i<0||a.times[i]==null||a.stop!=null)return null
  const cohort=s.people.filter(b=>b.stop==null&&key(a.work)===key(b.work)&&b.times[i]!=null)
  if(cohort.length<2)return null
  const times=cohort.map(b=>b.times[i])
  return {rank:1+times.filter(v=>v<a.times[i]).length,gap:a.times[i]-Math.min(...times)}
}
export function sum(a,indices){
  const values=indices.map(i=>split(a,i))
  return !values.length||values.includes(null)?null:values.reduce((x,y)=>x+y,0)
}
export function slots(cap){return cap<=2?2:cap<=4?2:cap<=6?3:cap<=8?4:cap<=10?5:4}
export function expand(s){
  const old=slots(s.cap)
  if(s.cap>=12)return
  s.cap+=2
  const cols=slots(s.cap)
  if(cols>old&&s.cap!==4)for(const a of s.people)a.slot=Math.floor(a.slot/old)*cols+a.slot%old
}
