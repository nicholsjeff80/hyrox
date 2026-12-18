import {standard,events,elapsed,done,time,split,stamp,edit,key,standing,sum,slots,expand} from './engine.js'
const main=document.querySelector('main'),modal=document.querySelector('dialog'),notice=document.querySelector('#notice')
const colors=['#c1ff37','#60d6ff','#ff9a43','#c1a1ff','#ff7777','#ffe458','#3ee6cc','#ff9ada','#9bbaff','#9aeda2','#ffbd92','#e1ecfa']
const clone=structuredClone
const day=()=>new Date().toDateString()
let toastId
function toast(msg){(modal.open?modal:document.body).append(notice);notice.textContent=msg;clearTimeout(toastId);toastId=setTimeout(()=>notice.textContent='',3500)}
function read(k,f){try{return JSON.parse(localStorage.getItem('lh2.'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem('lh2.'+k,JSON.stringify(v))}catch{toast('Storage unavailable. Keep this page open.')}}
const defaults={mode:'Event',rounds:standard,laps:12,distance:0,cap:6,group:true,delay:5}
let c=clone(defaults),prefs=read('prefs',{volume:65,voice:false,cool:3,wake:true}),templates=read('templates',[])
let s=read('session',null),draft=[],tiles=[],view='',audio,wake,cacheReady=false
if(s?.day!==day()){s=null;save('session',null)}
const persist=()=>save('session',s)
const fmt=ms=>ms==null?'—':Math.floor(ms/60000).toString().padStart(2,'0')+':'+(Math.floor(ms/1000)%60).toString().padStart(2,'0')
const gap=v=>v?(v<1000?'+<1s':'+'+fmt(v)):'Leader'
function el(tag,cls,...kids){
  const n=document.createElement(tag)
  n.className=cls
  n.append(...kids.filter(x=>x!=null))
  return n
}
const div=(cls,...kids)=>el('div',cls,...kids)
const btn=(label,fn,cls='')=>Object.assign(el('button',cls,label),{type:'button',onclick:fn})
const title=t=>el('h2','',t)
const note=t=>el('p','note',t)
const row=(...kids)=>div('row',...kids)
const field=(label,control)=>el('label','field',label,control)
const brand=()=>div('brand',el('i','mark'),'Lord of the Hyrox')
function input(value,set,type='text',min=0,max=99999){
  const n=Object.assign(el('input',''),{type,value,min,max,maxLength:70})
  n.oninput=()=>set(type==='number'||type==='range'?n.valueAsNumber:n.value)
  return n
}
function select(options,value,set){
  const n=el('select','')
  for(const item of options){const [v,l]=Array.isArray(item)?item:[item,item];n.add(new Option(l,v))}
  n.value=value;n.onchange=()=>set(n.value)
  return n
}
function popup(label,...parts){
  modal.replaceChildren(row(title(label),btn('Close',()=>modal.close())),...parts)
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function ask(label,msg,fn,action='Confirm'){
  popup(label,note(msg),btn(action,()=>{modal.close();fn()},'primary'))
}
const fresh=(people,slot)=>({name:'',color:colors.find(x=>!people.some(p=>p.color===x)),slot})
function valid(people){
  if(people.some(a=>!a.name.trim())||new Set(people.map(a=>a.name.trim().toLowerCase())).size!==people.length){
    toast('Enter a different name for each athlete.');return false
  }
  if(new Set(people.map(a=>a.color)).size!==people.length){toast('Choose a different color for each athlete.');return false}
  return true
}
function person(a,i,config,refresh){
  const swatch=btn('●',()=>{
    const tray=div('colors')
    for(const col of colors){
      const b=btn(col===a.color?'✓':'',()=>{a.color=col;refresh()})
      b.style.background=col;b.ariaLabel='Color '+col;tray.append(b)
    }
    popup('Tile color',tray);if(s)modal.querySelector('button').onclick=refresh
  },'swatch')
  swatch.style.background=a.color
  const name=input(a.name,v=>a.name=v);name.placeholder='Athlete '+(i+1);name.ariaLabel=name.placeholder;name.maxLength=18
  return div('person',swatch,name,btn(a.custom?'Modified':'Adjust',()=>{
    const copy=clone(a.custom||config)
    popup('Individual workout',editor(copy,false),row(btn('Use standard',()=>{delete a.custom;refresh()}),btn('Apply',()=>{
      if(check(copy)){a.custom=copy;refresh()}
    },'primary')))
    if(s)modal.querySelector('button').onclick=refresh
  }))
}
function check(x){
  const ok=x.mode==='Lap'?Number.isInteger(x.laps)&&x.laps>0&&x.laps<=999&&Number.isFinite(x.distance)&&x.distance>=0:
    x.rounds.every(([m,n])=>Number.isFinite(m)&&m>0&&n.trim())
  if(!ok)toast('Check distances, exercise names and lap count (1–999).')
  return ok
}
function editor(x,structure=true){
  const box=div('editor')
  if(x.mode==='Lap'){
    box.append(row(structure?field('Laps',input(x.laps,v=>x.laps=v,'number',1,999)):note(x.laps+' laps'),field('Meters per lap (0 if unknown)',input(x.distance,v=>x.distance=v,'number'))))
    return box
  }
  function redraw(){
    box.replaceChildren(note('Run distance in meters • Exercise, distance, reps and weight'))
    x.rounds.forEach((r,i)=>{
      const line=row(i+1,input(r[0],v=>r[0]=v,'number',1),input(r[1],v=>r[1]=v))
      if(structure)line.append(btn('↑',()=>{if(i){x.rounds.splice(i-1,0,...x.rounds.splice(i,1));redraw()}}),btn('×',()=>{if(x.rounds.length>1){x.rounds.splice(i,1);redraw()}}))
      box.append(line)
    })
    if(structure)box.append(btn('+ Round',()=>{x.rounds.push([1000,'']);redraw()}))
  }
  redraw();return box
}
function setConfig(x){c=clone(x);c.cap=Math.max(c.cap,2*Math.ceil(draft.length/2));draft.forEach(a=>delete a.custom);setup()}
function setup(){
  view='setup';modal.close();release()
  if(!draft.length)while(draft.length<4)draft.push(fresh(draft,draft.length))
  const roster=div('roster',...draft.map((a,i)=>person(a,i,c,setup)))
  const last=read('last',null)
  main.replaceChildren(el('header','',brand(),btn('Settings',settings)),div('setup',
    div('eyebrow','01 / WORKOUT'),row(el('h1','','Set the course'),last?btn('Repeat last workout',()=>setConfig(last)):null),
    div('tabs',...['Event','Round','Lap'].map(m=>btn(m,()=>setConfig({...c,mode:m}),m===c.mode?'primary':''))),
    note({Event:'Tap after each run and each exercise.',Round:'Tap once after each run and exercise pair.',Lap:'Tap after every lap.'}[c.mode]),
    row(btn(c.mode==='Lap'?c.laps+' laps':c.rounds.length+' rounds · Edit workout',()=>{
      const copy=clone(c)
      popup('Edit workout',note('Applying changes resets individual adjustments.'),editor(copy),btn('Apply workout',()=>{if(check(copy))setConfig(copy)},'primary'))
    }),btn('Templates',library)),
    div('eyebrow','02 / TEAM'),row(title('Who’s running?'),field('Athletes',select(Array.from({length:12},(_,i)=>i+1),draft.length,v=>{
      draft.length=Math.min(draft.length,+v)
      while(draft.length<+v)draft.push(fresh(draft,draft.length))
      c.cap=Math.max(c.cap,Math.ceil(v/2)*2);setup()
    })),field('Reserved capacity',select([2,4,6,8,10,12].filter(n=>n>=draft.length),c.cap,v=>c.cap=+v))),
    roster,div('eyebrow','03 / START'),
    row(field('Start method',select([['all','Start everyone'],['solo','Individual taps']],c.group?'all':'solo',v=>{c.group=v==='all';setup()})),
    c.group?field('Countdown',select([0,3,5,10].map(n=>[n,n?n+' seconds':'Off']),c.delay,v=>c.delay=+v)):null,
    btn('Open board →',openBoard,'primary big')),div('offline',cacheReady?'Offline ready':'Offline availability pending')))
}
function library(){
  let name=''
  popup('Workout templates',btn('Standard HYROX',()=>setConfig(defaults)),
    ...templates.map((t,i)=>row(btn(t.name,()=>setConfig(t.config)),btn('Delete',()=>ask('Delete template?',t.name,()=>{templates.splice(i,1);save('templates',templates);library()})))),
    field('Save current configuration',input('',v=>name=v.trim())),btn('Save template',()=>{
      if(!name||templates.some(t=>t.name===name))return toast('Enter a new template name.')
      templates.push({name,config:clone(c)});save('templates',templates);library()
    },'primary'))
}
function athlete(a,config){
  return {name:a.name.trim(),color:a.color,slot:a.slot,work:events(a.custom||config),start:null,times:[]}
}
function openBoard(){
  if(!valid(draft)||!check(c))return
  unlock()
  s={day:day(),config:clone(c),cap:c.cap,people:draft.map(a=>athlete(a,c)),lost:0,log:[],ready:c.group}
  save('last',c);persist();board()
}
function add(slot){
  if(s.people.length===12)return toast('All 12 positions are occupied.')
  if(s.people.length===s.cap)return ask('Expand to '+(s.cap+2)+' positions?','Tiles will resize. All timers and splits will be preserved.',()=>{expand(s);persist();board();add()},'Expand')
  const a=fresh(s.people,slot??Array.from({length:s.cap},(_,i)=>i).find(i=>!s.people.some(p=>p.slot===i)))
  function show(){
    popup('Add athlete',person(a,s.people.length,s.config,show),note(s.ready?'Starts with the group.':'Tap the new tile to start their clock.'),btn('Add athlete',()=>{
      if(!valid([...s.people,a]))return
      s.people.push(athlete(a,s.config));persist();board()
    },'primary'))
  }
  show()
}
function unlock(){
  try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{}
}
function tone(hz,len=.13,delay=0){
  if(!audio||!prefs.volume)return
  const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
  osc.frequency.value=hz;osc.connect(g);g.connect(audio.destination)
  g.gain.setValueAtTime(prefs.volume*.003,t);g.gain.exponentialRampToValueAtTime(.0001,t+len)
  osc.start(t);osc.stop(t+len)
}
function cue(a){
  const f=400*2**(colors.indexOf(a.color)/12)
  tone(f,.28)
  if(done(a)){tone(f*1.25,.3,.14);tone(f*1.5,.4,.28)}
  if(prefs.voice&&prefs.volume&&window.speechSynthesis){
    const u=new SpeechSynthesisUtterance(a.name+', '+(a.work[a.times.length]?.name||'finished'))
    u.volume=prefs.volume/100;speechSynthesis.speak(u)
  }
}
function release(){wake?.release().catch(()=>{});wake=null}
async function awake(){
  if(!prefs.wake||!navigator.wakeLock||document.hidden||wake||!s||s.end)return
  try{wake=await navigator.wakeLock.request('screen');wake.onrelease=()=>wake=null}catch{}
}
function settings(){
  const change=()=>save('prefs',prefs)
  const toggle=k=>select(['On','Off'],prefs[k]?'On':'Off',v=>{prefs[k]=v==='On';change();if(k==='wake')prefs.wake?awake():release()})
  popup('Settings',field('Volume · 0 mutes audio',input(prefs.volume,v=>{prefs.volume=v;change()},'range',0,100)),btn('Test sound',()=>{unlock();tone(660,.55)}),
    field('Announce next activity',toggle('voice')),field('Keep screen awake',toggle('wake')),
    field('Duplicate protection',select([0,1,2,3,5].map(n=>[n,n+' seconds']),prefs.cool,v=>{prefs.cool=+v;change()})),
    note(cacheReady?'Offline files saved on this device.':'Offline files not yet confirmed.'),
    s?btn('New workout',reset):null)
}
function reset(){
  ask('Start fresh?','The current session will be cleared. Export results first if needed. Templates and preferences stay.',()=>{
    draft=[];s=null;persist();c=clone(defaults);setup()
  },'Start fresh')
}
const waiting=()=>s.resume>Date.now()
function begin(resuming){
  unlock()
  const now=Date.now(),end=now+(resuming?3:s.config.delay)*1000
  if(resuming){s.lost+=end-s.pause;delete s.pause}
  else{s.ready=false;for(const a of s.people){if(a.stop==null)a.start=end-s.lost}}
  s.resume=end;persist();board();if(end===now)tone(960,.4)
}
function pause(){
  ask('Pause everyone?','All clocks will freeze. Resume together after a three-second countdown.',()=>{s.pause=Date.now();persist();board()},'Pause everyone')
}
function finish(){
  ask('Finish everyone?','Unfinished athletes will be marked incomplete. Existing finish times stay locked.',()=>{
    const t=elapsed(s)
    for(const a of s.people)if(!done(a)&&a.stop==null){a.stop=t;a.incomplete=true}
    conclude()
  },'Finish everyone')
}
function conclude(){
  s.end=true;persist();release();tone(640,.3,.4);tone(960,.5,.65);results()
}
const closed=()=>s.people.every(a=>done(a)||a.stop!=null)
function record(a,b){
  if(view!=='board'||s.ready||waiting()||s.pause||s.end||done(a)||a.stop!=null||modal.open)return
  unlock()
  const t=elapsed(s)
  if(a.start!=null&&time(a,t)-(a.times.at(-1)||0)<prefs.cool*1000){
    tone(145,.12);b.classList.add('duplicate');setTimeout(()=>b.classList.remove('duplicate'),300);return
  }
  stamp(a,t);revision++;persist();cue(a);paint(t)
  b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')
  if(closed()){
    s.end=true;persist()
    main.firstChild.inert=true
    const current=s
    setTimeout(()=>{if(current===s&&s.end)conclude()},1050)
  }
}
function tile(a){
  const rank=div('rank'),name=div('name',a.name),activity=div('activity'),clock=div('clock'),info=div('info'),next=div('next'),bar=div('bar')
  const b=btn('',e=>{if(e.detail===0)record(a,b)},'tile')
  b.style.backgroundColor=a.color;b.style.gridArea='auto';b.addEventListener('animationend',e=>{if(e.animationName==='flash')b.classList.remove('hit')})
  b.append(div('top',name,rank),activity,clock,info,next,bar,div('tick','✓'))
  b.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault();record(a,b)
  }
  b.oncontextmenu=e=>e.preventDefault()
  tiles.push({a,b,rank,activity,clock,info,next,bar})
  return b
}
function paint(t=elapsed(s)){
  for(const z of tiles){
    const {a,b,rank,activity,clock,info,next,bar}=z,i=a.times.length,w=a.work[i],ready=a.start==null
    const total=time(a,t),out=a.stop!=null
    if(z.index!==i||z.ready!==ready||z.out!==out||z.version!==revision){
      z.index=i;z.ready=ready;z.out=out;z.version=revision
      const r=standing(s,a)
      rank.textContent=r?'#'+r.rank:''
      z.gap=r?'   '+gap(r.gap):''
      b.classList.toggle('locked',done(a)||out)
      activity.textContent=out?'DNF':done(a)?'Finished':ready&&!s.ready?'Tap to start':w.name
      activity.classList.toggle('long',activity.textContent.length>12)
      next.textContent=out?'Withdrawn':done(a)?'Final time':ready&&!s.ready?w.name:
        w.detail||((w.m?w.m+' m · ':'')+(a.work[i+1]?'Next • '+a.work[i+1].name:'Last event'))
      bar.style.setProperty('--pct',100*i/a.work.length+'%')
      bar.style.setProperty('--step',100/Math.min(32,a.work.length)+'%')
      b.ariaLabel=a.name+' '+activity.textContent
      b.title=activity.textContent+' · '+next.textContent
    }
    const value=fmt(done(a)||out?total:total-(a.times.at(-1)||0))
    if(clock.textContent!==value)clock.textContent=value
    const line=ready&&!out?'Ready':'Total '+fmt(total)+z.gap
    if(info.textContent!==line)info.textContent=line
  }
}
let revision=0,count=0
function board(){
  if(s.end)return results()
  view='board';tiles=[];modal.close();awake()
  const grid=div('grid')
  grid.style.setProperty('--cols',slots(s.cap));grid.style.setProperty('--rows',Math.ceil(s.cap/slots(s.cap)))
  for(let i=0;i<s.cap;i++){
    const a=s.people.find(p=>p.slot===i)
    grid.append(a?tile(a):btn(div('',div('plus','+'),'Reserved '+(i+1)),()=>add(i),'empty'))
  }
  const bar=el('header','tools',brand(),btn('+ Athlete',()=>add()),btn('Undo',corrections),btn('Standings',results),
    s.ready?btn('Start everyone',()=>begin(false),'primary'):btn('Pause',pause),
    btn('Finish',finish),btn('⚙',settings))
  bar.lastChild.ariaLabel='Settings'
  main.replaceChildren(div('board',bar,grid))
  if(s.pause||waiting()){
    grid.inert=true;bar.inert=true
    main.firstChild.append(div('overlay',s.pause?div('',title('Workout paused'),btn('Resume everyone',()=>begin(true),'primary big')):div('count')))
    count=0
  }
  paint();update()
}
function update(){
  if(view!=='board'||!s)return
  const n=main.querySelector('.count')
  if(n){
    const left=Math.ceil((s.resume-Date.now())/1000)
    if(left<=0){tone(960,.35);board();return}
    if(count!==left){count=left;n.textContent=left;tone(530)}
  }
  paint()
}
setInterval(update,150)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){awake();update()}})
function corrections(){
  popup('Correct a result',note('Select an athlete. Other clocks keep running.'),
    ...s.people.map(a=>btn(a.name+' · '+a.times.length+' / '+a.work.length,()=>correct(a))),
    ...s.log.slice().reverse().map(l=>note(l)))
}
function correct(a){
  const i=a.times.length
  function change(label,fn){
    const old=JSON.stringify(a.times),start=a.start
    fn()
    s.log.push(new Date().toLocaleTimeString()+' · '+a.name+' · '+label+' · '+old+' → '+JSON.stringify(a.times)+' ms'+(start!==a.start?' · Start '+start:''))
    revision++;s.end=closed();persist()
    if(s.end)results();else board()
  }
  function missed(previous){
    const at=previous?i-1:i,atTap=elapsed(s)
    ask('Combine two events?',a.work[at].name+' + '+a.work[at+1].name+'. The boundary stays unknown until corrected.',()=>change('Missed tap',()=>{
      if(previous)a.times.splice(i-1,0,null)
      else stamp(a,atTap,true)
    }),'Combine')
  }
  popup(a.name,note('Use elapsed time from this athlete’s start, excluding group pauses.'),
    a.stop!=null?btn('Restore athlete',()=>change('Restored',()=>{delete a.stop;delete a.incomplete})):null,
    a.start!=null&&a.stop==null?btn('Undo last tap',()=>ask('Undo last tap?',a.name+' will return to the previous activity.',()=>change('Undo',()=>{
      if(!i)a.start=null
      else{a.times.pop();while(a.times.at(-1)===null)a.times.pop()}
    }))):null,
    a.start!=null&&a.stop==null&&i+1<a.work.length?btn('Missed tap · completing two events now',()=>missed(false)):null,
    i>0&&i<a.work.length&&a.times.at(-1)!=null?btn('Missed tap · last tap covered two events',()=>missed(true)):null,
    !done(a)&&a.stop==null?btn('Mark DNF',()=>ask('Withdraw '+a.name+'?','Completed splits stay eligible for awards.',()=>change('DNF',()=>a.stop=elapsed(s)))):null,
    ...a.times.map((v,j)=>{
      let raw=v==null?'':String(v/1000)
      const box=input(raw,x=>raw=x);box.placeholder='Seconds';box.inputMode='decimal'
      return row(field(a.work[j].name+' · '+fmt(v)+' (elapsed seconds)',box),btn('Save',()=>{
        const value=Math.round(Number(raw)*1000)
        const copy=clone(a)
        if(value>(a.stop??elapsed(s))-a.start||!edit(copy,j,value))return toast('Enter a time between surrounding checkpoints and within elapsed time.')
        change('Edit '+(j+1),()=>a.times=copy.times)
      }))
    }))
}
function table(rows){
  return el('table','',...rows.map((r,i)=>el('tr','',...r.map(v=>el(i?'td':'th','',v)))))
}
function label(a){
  const dot=el('i','dot');dot.style.background=a.color
  return el('span','athlete',dot,a.name)
}
function state(a){return a.incomplete?'Incomplete':a.stop!=null?'DNF':done(a)?'Finished':a.start==null?'Ready':a.work[a.times.length].name}
function groups(people,fn){
  const map=new Map()
  for(const p of people){const k=fn(p);if(!map.has(k))map.set(k,[]);map.get(k).push(p)}
  return [...map.values()]
}
function results(){
  modal.close();view='results'
  const end=s.end,base=events(s.config),page=div('report')
  main.replaceChildren(el('header','',brand(),end?btn('New workout',reset):btn('← Back to board',board,'primary')),page)
  page.append(row(el('h1','',end?'Final results':'Live standings'),end?null:div('tag','Provisional'),btn('Correct',corrections),btn('CSV',csv),btn('Save image',picture)))
  if(!end)page.append(note('Clocks continue. Return to the board to record taps.'))
  let modified=0
  for(const group of groups(s.people,a=>key(a.work))){
    const w=group[0].work
    page.append(title(key(w)===key(base)?'Standard workout':'Modified '+(++modified)+' · '+w.filter((x,i)=>key(x)!==key(base[i])).map(x=>x.name+' '+(x.m||'')).join(', ')))
    const rows=[['Rank','Athlete',end?'Total':'Through','Gap',end?'Status':'Now']]
    for(const a of group.sort((a,b)=>(a.stop!=null)-(b.stop!=null)||b.times.length-a.times.length||(a.times.at(-1)||0)-(b.times.at(-1)||0))){
      const r=standing(s,a),i=a.times.length
      rows.push([r?'#'+r.rank:'—',label(a),end?fmt(time(a,elapsed(s))):i?w[i-1].name+' · '+fmt(a.times.at(-1)):'—',r?gap(r.gap):'—',state(a)])
    }
    page.append(table(rows))
  }
  page.append(note('Ranks and gaps compare elapsed times at the same completed checkpoint for matching workouts. A dash means no comparable result yet.'))
  if(!end)return
  const p=s.people,indices=base.map((_,i)=>i),runs=indices.filter(i=>base[i].m),tasks=indices.filter(i=>!base[i].m)
  const awards=div('awards')
  function award(name,list,format=fmt){
    const ok=list.filter(x=>Number.isFinite(x[1])).sort((a,b)=>a[1]-b[1])
    if(ok.length)awards.append(div('award',div('eyebrow',name),title(ok.filter(x=>x[1]===ok[0][1]).map(x=>x[0]).join(' / ')),format(ok[0][1])))
  }
  for(const g of groups(p,a=>key(a.work))){
    const finishers=g.filter(done)
    const type=key(g[0].work)===key(base)?'':' · Modified ('+g[0].name+')'
    if(!type||g.length>1)award('Lord of the Hyrox'+type,finishers.map(a=>[a.name,a.times.at(-1)]))
    if(runs.length&&(!type||g.length>1)){
      award('The Gazelle · runs'+type,g.map(a=>[a.name,sum(a,runs)]))
      award('The Machine · stations'+type,g.map(a=>[a.name,sum(a,tasks)]))
      award('The Diesel · closing run'+type,g.map(a=>[a.name,split(a,runs.at(-1))]))
      if(runs.length>1)award('The Metronome · pace spread'+type,finishers.map(a=>{
        const vals=runs.map(i=>split(a,i)==null?NaN:split(a,i)*1000/a.work[i].m)
        return [a.name,Math.max(...vals)-Math.min(...vals)]
      }),v=>fmt(v)+'/km')
    }
    const gains=finishers.map(a=>[a.name,finishers.filter(b=>b.times[0]<a.times[0]).length-finishers.filter(b=>b.times.at(-1)<a.times.at(-1)).length])
    if(finishers.every(a=>a.times[0]!=null))award('Comeback'+type,gains.filter(x=>x[1]>0).map(([n,v])=>[n,-v]),v=>'+'+(-v)+' places')
  }
  if(s.config.mode==='Lap'&&!s.config.distance)award('Fastest lap',p.flatMap(a=>indices.map(i=>[a.name,split(a,i)])))
  for(const g of groups(p.flatMap(a=>runs.map(i=>({a,i}))),x=>x.a.work[x.i].m)){
    award('Fastest '+g[0].a.work[g[0].i].m+' m',g.map(({a,i})=>[a.name,split(a,i)]))
  }
  page.append(awards)
  if(runs.length)page.append(title('Running performance'),table([['Athlete','Runs','Stations','Avg / km','Last vs first / km'],...p.map(a=>{
    const r=sum(a,runs),d=runs.reduce((n,i)=>n+a.work[i].m,0)
    const pace=i=>split(a,i)==null?NaN:split(a,i)*1000/a.work[i].m
    const diff=pace(runs.at(-1))-pace(runs[0])
    return [label(a),fmt(r),fmt(sum(a,tasks)),r==null?'—':fmt(r*1000/d),Number.isFinite(diff)&&runs.length>1?(diff>0?'+':'−')+fmt(Math.abs(diff)):'—']
  })]))
  page.append(title('Event leaders'),note('Green marks the fastest matching split. Missing boundaries stay unranked.'))
  const matrix=[['Event',...p.map(label)]]
  for(const i of indices){
    for(const g of groups(p,a=>key(a.work[i]))){
      const w=g[0].work[i],best=Math.min(...g.map(a=>split(a,i)).filter(Number.isFinite))
      matrix.push([w.name+' '+(w.m?w.m+' m':w.detail||''),...p.map(a=>{
        const v=g.includes(a)?split(a,i):null
        return el('span',best===v?'best':'',fmt(v))
      })])
    }
  }
  page.append(div('scroll',table(matrix)),title('Elapsed time by checkpoint'),note('Lower is faster. Each line matches the athlete’s tile color.'))
  const chart=el('canvas','');chart.width=1100;chart.height=320
  const ctx=chart.getContext('2d'),max=Math.max(1,...p.flatMap(a=>a.times))
  ctx.font='20px sans-serif';ctx.fillStyle='#aaa'
  for(let j=0;j<=4;j++){ctx.fillText(fmt(max*j/4),5,280-63*j);ctx.fillRect(100,274-63*j,980,1)}
  for(const a of p){
    ctx.strokeStyle=a.color;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(100,274)
    a.times.forEach((v,i)=>{if(v!=null)ctx.lineTo(100+980*(i+1)/base.length,274-v/max*252)})
    ctx.stroke()
  }
  for(let i=1;i<=base.length;i+=Math.ceil(base.length/16))ctx.fillText(i,90+980*i/base.length,309)
  page.append(chart,row(...p.map(label)),btn('Start another workout',reset))
}
function download(blob,name){
  const link=el('a','');link.href=URL.createObjectURL(blob);link.download='Hyrox-'+name;link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function csv(){
  const rows=[['Athlete','Status','Total ms','Event','Meters','Checkpoint ms','Split ms','Details','Rank','Gap ms']]
  for(const a of s.people)a.work.forEach((w,i)=>{
    const r=standing(s,a)
    rows.push([a.name,state(a),time(a,elapsed(s)),w.name,w.m,a.times[i],split(a,i),w.detail,r?.rank,r?.gap])
  })
  const q=x=>'"'+String(x??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
  download(new Blob([rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}),'results.csv')
}
function picture(){
  const canvas=el('canvas','');canvas.width=1100;canvas.height=160+s.people.length*84
  const g=canvas.getContext('2d');g.fillStyle='#0b0c10';g.fillRect(0,0,1100,canvas.height)
  g.fillStyle='#c1ff37';g.font='bold 44px sans-serif';g.fillText('LORD OF THE HYROX   /   '+(s.end?'RESULTS':'LIVE'),40,75)
  const list=[...s.people].sort((a,b)=>(standing(s,a)?.rank??99)-(standing(s,b)?.rank??99))
  list.forEach((a,i)=>{
    const y=150+84*i,r=standing(s,a)
    g.fillStyle=a.color;g.font='bold 34px sans-serif'
    g.fillText((r?'#'+r.rank:'—')+'   '+a.name,40,y,390)
    g.fillText(fmt(time(a,elapsed(s))),455,y)
    g.fillText(state(a)+(key(a.work)!==key(events(s.config))?' · Modified':''),660,y,400)
  })
  canvas.toBlob(b=>download(b,'standings.png'))
}
if(s){
  main.append(div('setup',brand(),el('h1','','Today’s workout'),note(s.people.map(a=>a.name).join(' · ')),row(btn(s.end?'View results':'Resume',()=>{unlock();board()},'primary big'),btn('Start fresh',reset))))
}else setup()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
  cacheReady=true;const n=document.querySelector('.offline');if(n)n.textContent='Offline ready'
}).catch(()=>toast('Offline cache unavailable. Stay connected.'))
