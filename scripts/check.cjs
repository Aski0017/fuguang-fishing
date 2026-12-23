const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const code=fs.readFileSync(__dirname+'/../dist/game.js','utf8');
const ctx={console,assert,Image:class{},document:{querySelectorAll:()=>[],querySelector:()=>({})},old:{
  v:1,area:0,bait:0,sound:true,best:2,streak:2,
  log:[{id:0,cm:20,grams:210,when:1000},{id:2,cm:16.6,grams:54,when:2000}]
}};
vm.runInNewContext(code.slice(0,code.indexOf('let audioCtx;'))+`
const g={x:.48,y:.54};
assert.equal(catalog.length,128);assert.equal(new Set(catalog.map(s=>s.name)).size,128);
assert.deepEqual(waters.map(w=>w.length),[40,40,48]);
assert.deepEqual(kinds.map((n,i)=>catalog.filter(s=>s.kind===i).length),[112,8,8]);
assert(valid(old));player=restore(old);assert(valid(player));assert.equal(summary().unique,2);
assert.deepEqual(summary().book[2].long.cm,16.6);
const found=new Set();let worst=0;
for(let round=0;round<6;round++){
player=clean();g.x=round%2?.28:.47;
for(let area of [0,1,2]){
 player.area=area;let runs=0;
 while(summary().total[area]<waters[area].length&&runs++<300){
 const f=rollFish(),s=catalog[f.id];
 assert.equal(s.area,area);assert(f.grams>0);assert(f.cm>=s.min&&f.cm<=s.max);
 found.add(f.id);player.log.push(f);player.streak++;
 }
 assert.equal(summary().total[area],waters[area].length);worst=Math.max(worst,runs);
}
assert(valid(JSON.parse(JSON.stringify(player))));
for(let s of catalog){
 const entries=player.log.filter(a=>a.id===s.id),b=summary().book[s.id];
 assert.equal(entries.length,b.count);
 assert.equal(Math.max(...entries.map(f=>f.cm)),b.long.cm);
 assert.equal(Math.max(...entries.map(f=>f.grams)),b.heavy.grams);
 assert(isMedal({id:s.id,cm:s.max}));
}
}
assert.equal(found.size,128);
console.log('128 species, records and old saves OK. Longest run to complete one area:',worst);
let stats=fights.map(()=>({n:0,secs:0,releases:0}));
for(const s of catalog)for(const cm of [s.min,s.max])for(let fps of [30,60,120]){
 let st={progress:.16,tension:.11,fish:{id:s.id,cm}},age=0,pull=true,rel=0;
 while(st.progress<1&&age<18){
 if(st.tension>=.73&&pull){pull=false;rel++}else if(st.tension<=.22)pull=true;
 age+=1/fps;strainStep(st,1/fps,age,pull);assert(st.tension<1);
 }
 assert(st.progress>=1);const z=stats[s.tier];z.n++;z.secs+=age;z.releases+=rel
}
let prev=0;for(const [i,z] of stats.entries()){
 assert(z.secs/z.n>prev);prev=z.secs/z.n;
 console.log(levels[i],z.n,'runs, avg sec',prev.toFixed(2),'avg releases',(z.releases/z.n).toFixed(1))
}
`,ctx);
const elements=new Map();
const getEl=k=>{
 if(!elements.has(k))elements.set(k,{setAttribute(){},style:{setProperty(){}},classList:{add(){},toggle(){},remove(){}},addEventListener(){}});
 return elements.get(k)
};
const sim={console,assert,Image:class{},document:{querySelectorAll:()=>[],querySelector:getEl,addEventListener(){}},localStorage:{getItem(){return null}},window:{addEventListener(){}},createWorld:()=>({splash(){},place(){}}),innerHeight:900,requestAnimationFrame(){},setTimeout(){},clearTimeout(){},old:ctx.old};
vm.runInNewContext(code+`
let shown=0;reveal=()=>{shown++};prepareEncore=()=>{};
assert.equal(secretRate,.0001);
for(player.area=0;player.area<3;player.area++){
 assert(rollEncounter(0).secret);assert(rollEncounter(.00009999).secret);assert(!rollEncounter(.0001).secret);
 assert(!rollEncounter(.99).secret);
}
assert.equal(levels.length,4);assert.equal(catalog.length,128);
player=restore(old);player.sound=false;
let before=JSON.stringify(player);
function runFor(sec,h=1/60){
 for(let i=0;i<Math.round(sec/h);i++){t+=h;step(h)}
}
// An idle line loses the catch, but releasing high tension or pressing again is safe.
let escapeRuns=0;
for(const fps of [25,30,60,90,120,144])for(const [tier,seconds] of [2.6,2.4,2.2,2,1.62].entries()){
 const dt=1/fps;
 const startFight=()=>{
  reset();player=restore(old);player.sound=false;
  const species=catalog.find(s=>s.tier===tier);
  g.fish=tier===4?rollEncounter(0):{id:species.id,cm:species.min};g.kind=tier===4?0:species.kind;
  phase('bite');assert.equal(g.rules.slack,seconds);press();release()
 };
 startFight();
 const count=player.log.length;
 runFor(1,dt);
 assert.equal(g.phase,'fight');
 runFor(.3,dt);
 assert($('#warning').textContent.includes('秒后挣脱'));
 assert.equal($('#tip').textContent,'快按住收线！');
 press();runFor(.15,dt);
 assert.equal(g.slackTime,0);assert(!$('#warning').textContent.includes('挣脱'));
 release();g.tension=.94;runFor(.55,dt);
 assert.equal(g.slackTime,0);assert.equal(g.phase,'fight');
 while(g.tension>looseTension)runFor(dt,dt);
 assert(g.slackTime<=dt+1e-8);
 runFor(seconds-.15,dt);assert.equal(g.phase,'fight');
 runFor(.21,dt);assert.equal(g.phase,'idle');assert.equal(player.log.length,count);
 assert($('#toast').textContent.startsWith('挣脱了'));
 startFight();const start=t;
 while(g.phase==='fight'&&t-start<5)runFor(dt,dt);
 assert.equal(g.phase,'idle');assert(t-start>=seconds-1e-8&&t-start<=seconds+dt+.1);
 assert.equal(player.log.length,count);
 escapeRuns+=2
}
console.log('Slack escapes, countdown, retry and tension relief OK:',escapeRuns,'runs');
reset();player=restore(old);player.sound=false;
function hook(){
 reset();let rnd=Math.random;Math.random=()=>0;cast();Math.random=rnd;
 assert(g.fish.secret);runFor(.72);assert.equal(g.phase,'wait');runFor(g.delay);
 assert.equal(g.phase,'bite');assert.equal(g.hookTime,.9);assert.equal($('#signal b').textContent,'未知');assert.equal(g.glow,'#ff3046')
}
hook();runFor(1);assert.equal(g.phase,'idle');
hook();press();runFor(1.25);assert.equal(g.phase,'idle');
hook();press();release();runFor(2.1);assert.equal(g.phase,'idle');assert.equal(shown,0);
let results=[];
for(const fps of [25,30,60,90,120,144])for(const gap of [.12,.45,.78]){
 hook();runFor(gap,1/fps);press();assert.equal(g.phase,'fight');
 let start=t,releases=0;
 while(g.phase==='fight'&&t-start<35){
  if(g.tension>.73&&g.held){release();releases++}else if(g.tension<.22&&!g.held)press();
  runFor(1/fps,1/fps)
 }
 assert.equal(g.phase,'land');assert(t-start>10&&t-start<28);assert(releases>7);results.push(t-start);
 runFor(.9);assert.equal(g.phase,'idle');assert.equal(shown,results.length);assert.equal(JSON.stringify(player),before);
}
console.log('Hidden catches:',shown,'runs, min-max seconds',Math.min(...results).toFixed(2),Math.max(...results).toFixed(2),'loss, streak, save and catalog checks OK');
player=clean();let rand=Math.random;Math.random=()=>.5;cast();Math.random=rand;runFor(2.6);assert.equal(g.phase,'bite');assert.equal(g.hookTime,5.3);press();runFor(1.62);assert.equal(player.log.length,1);assert(!player.log[0].secret);
`,sim);
