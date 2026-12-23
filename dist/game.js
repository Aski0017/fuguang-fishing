"use strict";
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
const icons={
 notes:'<path d="M9 17V6l11-2.5V15M9 9.5 20 7"/><ellipse cx="6" cy="17.8" rx="3" ry="2.4"/><ellipse cx="17" cy="15.7" rx="3" ry="2.4"/>',
 noNotes:'<path d="M9 17v-5m1-6.2 10-2.3v10M3 3l18 18M14 8.3 20 7"/><ellipse cx="6" cy="17.8" rx="3" ry="2.4"/><path d="M15.2 14q-2.7 3.8 2.8 4"/>',
 book:'<path d="M12 5c-3-2.1-6-2.1-10-1v15c4-1.2 7-1.1 10 1 3-2.1 6-2.2 10-1V4c-4-1.1-7-1.1-10 1v15"/><path d="M5 8q2-.5 4 .5M5 11q2-.5 4 .5"/>',
 help:'<circle cx="12" cy="12" r="9.4"/><path d="M8.9 9a3.2 3.2 0 1 1 5.3 2.4c-1.1.8-2.2 1-2.2 2.8m0 2.7v.15"/>',
 trophy:'<path d="M6.2 3h11.6v5c0 5-2.5 7-5.8 7s-5.8-2-5.8-7zm0 2H2v2c0 3 2 5 5.1 5M18 5h4v2c0 3-2 5-5 5m-5 3v4m-4 2h8m-6-1h4"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
 sun:'<circle cx="12" cy="12" r="4.7"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>',
 sunset:'<path d="M6 15a6 6 0 0 1 12 0m-16 1h20M6 20h12M12 3v2M4 7l2 2m12 0 2-2M1 12h2m18 0h2"/>',
 moon:'<path d="M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11z"/>',
 down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m6 15 6-6 6 6"/>',back:'<path d="m15 5-7 7 7 7"/>',close:'<path d="m5 5 14 14m0-14L5 19"/>',
 cast:'<path d="M2 21 14 5c2.4-3.2 6.5-2.8 7.3-1.3M5.5 17.2l-2-1.6M21 4l-.7 9.8m-.3 0v3a3.7 3.7 0 1 1-7.4 0V15l2 1.6"/><circle cx="8.7" cy="16.8" r="2.1"/>',
 aim:'<circle cx="12" cy="12" r="8"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/><circle cx="12" cy="12" r="1"/>',
 check:'<path d="m4 12 5 5L20 6"/>',fish:'<path d="M3 12S11 1 19 10l3-3v10l-3-3C11 23 3 12 3 12zm5-1v.3M12 6q-5 6 0 12"/>'
};
function icon(n,c=''){return `<i class="${c}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg></i>`}
all('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const places=['青荷湖','枫溪谷','月牙湾'],times=['清晨','黄昏','月夜'],weather=['sun','sunset','moon'],levels=['常见','少见','稀有','传说'];
const catalog=[
 ['鲫鱼',9,42,1.65,0],['鲤鱼',19,98,17,0],['白条鱼',6,24,.15,0],['鳊鱼',14,52,3.2,0],
 ['草鱼',29,130,31,1],['黄鲈',10,40,1.3,1],['蓝斑塘鳢',6,25,.28,2],['黄颡鱼',8,39,.81,1],
 ['红眼拟鲤',9,41,1.1,1],['大口黑鲈',18,70,6.8,1],['乌鳢',24,95,9,2],['鳙鱼',28,116,24,2],
 ['彩石鲋',4,13,.035,2],['琉金',8,32,.75,2],['青鱼',43,164,59,3],['红白锦鲤',26,90,13,3],
 ['花鳅',5,17,.04,0],['溪鲦',9,38,.77,0],['桃花鱼',6,25,.19,0],['香鱼',12,32,.35,0],
 ['溪红点鲑',15,55,2.2,1],['茴鱼',15,57,2.3,1],['黄尾鲴',13,45,1.35,1],['鳜鱼',18,70,6.1,1],
 ['虹鳟',20,80,7,1],['褐鳟',18,90,10,2],['红鲑',39,84,6.3,2],['白斑狗鱼',36,126,17,2],
 ['北极红点鲑',19,74,5.8,2],['哲罗鲑',51,178,54,3],['金鳟',18,63,3.5,3],['西伯利亚鲟',36,155,31,2],
 ['沙丁鱼',10,28,.21,0],['鲐鱼',16,54,1.8,0],['竹荚鱼',11,43,1.1,0],['鲻鱼',20,74,5,0],
 ['真鲷',20,90,11,1],['小丑鱼',4,13,.037,1],['花鲈',25,104,12,1],['比目鱼',16,68,4.8,1],
 ['金蝶鱼',8,20,.19,1],['东星斑',21,86,10,2],['蓝拟刺尾鲷',8,32,.61,2],['大魣',37,169,34,2],
 ['黄鳍金枪鱼',61,211,154,3],['狮子鱼',12,40,1.12,2],['鲯鳅',35,153,29,2],['蓝枪鱼',130,420,581,3],
 // 青荷湖
 ['丁鱥',12,65,4.9,0],['蓝鳃太阳鱼',7,34,.98,0],['黑斑刺盖太阳鱼',10,46,1.9,1],['南瓜籽太阳鱼',6,25,.4,1],
 ['斑马慈鲷',4,17,.13,1],['尼罗罗非鱼',14,57,3.8,0],['鲢鱼',29,110,19,0],['长吻鮠',17,82,5.6,1],
 ['斑点雀鳝',30,124,10,2],['粉招财鱼',11,65,5.8,2],['弓鳍鱼',26,94,8.5,2],['条纹鲈',25,101,15,1],
 ['地图鱼',9,43,1.5,1],['镜鲤',18,96,18,2],['银龙鱼',31,107,6.2,2],['红龙鱼',33,92,7.9,3],
 // 枫溪谷
 ['黑线银鲦',4,16,.032,0],['棒花鱼',6,17,.044,0],['赤带雅罗鱼',9,36,.49,1],['条鳅',5,20,.057,0],
 ['杜父鱼',6,23,.22,1],['小口黑鲈',13,62,4.6,0],['梭鲈',23,98,12,1],['欧洲六须鲇',52,245,104,3],
 ['银鲑',35,94,9,1],['虎鳟',19,69,4.8,2],['帝王鲑',44,148,39,2],['湖红点鲑',24,112,19,2],
 ['赤鳍结鱼',17,82,7.6,1],['匙吻鲟',43,165,38,2],['大西洋鲑',40,121,20,1],['金吉罗鱼',32,157,42,3],
 // 月牙湾
 ['松鼠鱼',10,34,.67,0],['红羊鱼',9,39,.75,0],['黄高鳍刺尾鱼',6,25,.28,1],['条纹豆娘鱼',5,21,.17,0],
 ['皇帝神仙鱼',8,37,1.1,2],['长吻蝶鱼',6,23,.24,1],['红笛鲷',19,88,12,0],['鹦嘴鱼',13,67,4.8,1],
 ['刺鲀',12,51,3.5,1],['波纹鳞鲀',9,42,1.9,1],['红鲉',8,42,1.6,1],['浪人鲹',39,152,63,2],
 ['飞鱼',14,49,.9,2],['蓝点鳃棘鲈',18,63,4.1,2],['蓝鳍金枪鱼',65,318,502,3],['帆旗鱼',75,308,94,3],
 // 各地特色鱼种
 ['红鳍鲌',11,49,1.34,0],['胭脂鱼',17,105,21,2],['叉尾斗鱼',4,12,.027,1],['金雅罗鱼',14,65,3.9,2],
 ['彩虹镖鲈',3,10,.013,1],['白鲑',15,58,2.8,0],['江鳕',17,91,8.9,1],['割喉鳟',19,76,5.7,2],
 ['黄尾鰤',33,121,17,1],['秋刀鱼',14,37,.24,0],['小丑炮弹鱼',12,51,2.1,2],['海鲂',17,68,5.4,1],
 ['乌翅真鲨',46,170,27,2],['苏眉鱼',41,206,159,2],['矛尾鱼',63,184,86,3],['剑鱼',96,393,489,3],
 // 虾按体长、蟹按甲宽记录
 ['青虾',3,12,.029,0],['克氏原螯虾',5,16,.118,1],['竹节滤食虾',4,10,.021,0],['蓝螯虾',5,17,.143,2],
 ['斑节对虾',9,34,.32,0],['白背鞭藻虾',3,8,.012,1],['锦绣龙虾',16,64,5.1,2],['美洲螯龙虾',21,95,15.4,3],
 ['中华绒螯蟹',4,12,.56,1],['红螯相手蟹',2,6,.08,2],['金黄溪蟹',2,8,.14,1],['蓝溪蟹',3,10,.29,2],
 ['花蟹',7,24,.95,0],['青蟹',9,27,2.3,1],['绣花脊熟若蟹',5,16,.56,2],['帝王蟹',12,36,12,3]
].map(([name,min,max,mass,tier],id)=>{
 const kind=id<112?0:id<120?1:2;
 const area=id<96?Math.floor(id/16)%3:id<112?Math.min(2,(id-96)>>2):Math.min(2,(id%8)>>1);
 return {name,min,max,mass,tier,id,kind,area}
});
const waters=places.map((_,i)=>catalog.filter(s=>s.area===i)),kinds=['鱼类','虾类','蟹类'];
const light=['#7dffb2','#61caff','#da90ff','#ffcb52'],hues=['翠绿','天蓝','紫罗兰','金色'];
const units=s=>s.kind===0?'尾':'只',metric=s=>s.kind===2?'甲宽':'体长',record=s=>s.kind===2?'最宽':'最长';
const getZone=(x,y)=>x<.32||x>.66||y>.61;
function changeSpot(){
 const shore=getZone(g.x,g.y);
 $('#tip').innerHTML=icon('aim')+(shore?'近岸 · 虾蟹出没':'点击水面选择落点')
}
const coords=[
 [[0,241,460,688,941]],[[0,235,470,705,941]],[[0,231,469,691,941]],
 [[0,253,474,696,941],[0,421,833,1256,1672]],
 [[0,236,478,700,941]],[[0,236,471,698,941],[0,417,826,1255,1672]],
 [[0,265,468,705,941],[0,423,838,1255,1672]],
 [[0,225,455,680,941],[0,410,822,1233,1672]]
];
// The source cells have slightly different boundaries, especially around antennae.
const trim={
 48:[0,0,422,247],49:[422,0,831,252],51:[1259,0,1672,258],53:[419,253,834,470],
 56:[0,478,431,697],57:[431,476,818,699],58:[818,473,1255,695],59:[1255,475,1672,695],
 84:[0,235,417,482],86:[817,236,1250,471],87:[1257,240,1672,470],
 91:[1256,472,1672,687],95:[1251,687,1672,941],103:[1255,265,1672,455],107:[1255,456,1672,705],
 114:[822,0,1247,224],115:[1253,0,1672,225],116:[0,226,423,458],117:[423,225,813,458],
 118:[815,225,1229,455],119:[1231,225,1672,455],120:[0,459,411,681],
 121:[414,458,825,674],122:[828,456,1228,686],123:[1236,457,1672,681],125:[409,674,825,941],126:[829,686,1217,941],127:[1217,681,1672,941]
};
const plates=Array.from({length:8},(_,n)=>{
 const a=new Image();a.decoding='async';a.fetchPriority='low';a.onload=()=>all('canvas.sprite').forEach(el=>{if((+el.dataset.id>>4)===n)paint(el)});
 a.src='fish'+n+'.png';return a
});
function drawSpecies(c,id,x,y,w,h){
 const i=id>>4,pic=plates[i],col=id%4,row=(id%16)>>2;if(!pic.complete||!pic.naturalWidth)return;
 const [ys,xs=[0,418,836,1254,1672]]=coords[i];
 const [l,u,r,b]=trim[id]||[xs[col],ys[row],xs[col+1],ys[row+1]];
 const scale=Math.min(w/(r-l),h/(b-u)),dw=(r-l)*scale,dh=(b-u)*scale;
 c.drawImage(pic,l,u,r-l,b-u,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}
function sprite(id,full=false){return `<canvas class="sprite" width="${full?500:244}" height="${full?316:154}" data-id="${id}" aria-hidden="true"></canvas>`}
function paint(el){const c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);drawSpecies(c,+el.dataset.id,0,0,el.width,el.height)}
const storageKey='fuguang-v1',modal=$('#modal'),sheet=$('#sheet'),act=$('#action');
function clean(){return {v:2,log:[],area:0,sound:true,best:0,streak:0}}
function valid(x){
 return x&&[1,2].includes(x.v)&&[0,1,2].includes(x.area)&&typeof x.sound==='boolean'&&[x.best,x.streak].every(v=>Number.isSafeInteger(v)&&v>=0)&&Array.isArray(x.log)&&x.log.every(a=>a&&Number.isInteger(a.id)&&!!catalog[a.id]&&a.cm>=catalog[a.id].min&&a.cm<=catalog[a.id].max&&Number.isFinite(a.cm)&&Number.isSafeInteger(a.grams)&&a.grams>0&&a.grams<1e6&&Number.isFinite(a.when)&&Math.abs(a.when)<8.6e15)
}
function restore(data){
 const {area,sound,best,streak,log}=data;
 return {v:2,area,sound,best,streak,log:log.map(({id,cm,grams,when})=>({id,cm,grams,when}))}
}
let player=clean(),timer=null,saveError=false;
try{const saved=JSON.parse(localStorage.getItem(storageKey));if(valid(saved))player=restore(saved)}catch{saveError=true}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(player));saveError=false}catch{saveError=true}}
function message(s,duration=2350){
 clearTimeout(timer);$('#toast').textContent=s;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,duration)
}
function summary(){
 const book=catalog.map(()=>({count:0})),total=[0,0,0];let unique=0,longest=null,heaviest=null,medals=0,rare=0;
 for(let f of player.log){
  let b=book[f.id];if(!b.count++){unique++;total[catalog[f.id].area]++;if(catalog[f.id].tier===3)rare++}
  if(!b.long||b.long.cm<f.cm)b.long=f;
  if(!b.heavy||b.heavy.grams<f.grams)b.heavy=f;
  if(!longest||longest.cm<f.cm)longest=f;
  if(!heaviest||heaviest.grams<f.grams)heaviest=f;
  if(isMedal(f)&&!b.medal){b.medal=true;medals++}
 }
 return {book,total,unique,longest,heaviest,medals,rare}
}
function weight(f){return f.grams<1000?f.grams+' g':(f.grams/1000).toFixed(2)+' kg'}
function lengthOf(f){return f.cm.toFixed(1)+' cm'}
function sizeRatio(f){let s=catalog[f.id];return (f.cm-s.min)/(s.max-s.min)}
function isMedal(f){return sizeRatio(f)>=.9-1e-9}
function grade(f){let r=sizeRatio(f);return r>=.9-1e-9?'金冠':r>=.69?'大型':r>=.32?'中型':'小型'}
function dateOf(f){
 const d=new Date(f.when),two=x=>String(x).padStart(2,'0');
 return `${d.getFullYear()}.${two(d.getMonth()+1)}.${two(d.getDate())}  ${two(d.getHours())}:${two(d.getMinutes())}`
}
// A separate roll keeps the encounter out of species weights and collection progress.
const secretRate=1/10000;
function rollEncounter(roll=Math.random()){
 return roll<secretRate?{secret:true,cm:119}:rollFish()
}
function rollFish(){
 const {area,streak,log}=player,info=summary(),local=waters[area],shore=getZone(g.x,g.y);
 let repeats=0,seen=new Set();
 for(let f of log){if(catalog[f.id].area!==area)continue;if(seen.has(f.id))repeats++;else{seen.add(f.id);repeats=0}}
 let candidates=local,known=info.total[area];
 if(!log.length)candidates=local.filter(s=>s.tier===0);
 else if(known<local.length&&(repeats>=5||known<3)){
  candidates=local.filter(s=>!info.book[s.id].count&&(known>=3||s.tier<=1))
 }
 const weights=candidates.map(s=>[16,10,4.8,1.85][s.tier]*(s.kind?(shore?6:.51):1)*(info.book[s.id].count?1:3.1)*(s.tier>1?1+Math.min(6,streak)*.11:1));
 let v=Math.random()*weights.reduce((a,b)=>a+b,0),type=candidates.find((s,i)=>(v-=weights[i])<=0)||candidates.at(-1);
 let r=Math.random()**(1.25-.05*Math.min(streak,6)),cm=Math.round((type.min+r*(type.max-type.min))*10)/10;
 return {id:type.id,cm,grams:Math.max(1,Math.round(type.mass*1000*(cm/type.max)**2.93*(.88+.24*Math.random()))),when:0}
}
// Seconds to hook, line recovered per second, tension growth, run strength, seconds on a loose line.
const fights=[
 {window:4.1,reel:.565,load:.31,run:0,slack:2.6},
 {window:3.15,reel:.432,load:.442,run:.13,slack:2.4},
 {window:2.4,reel:.343,load:.515,run:.44,slack:2.2},
 {window:1.85,reel:.279,load:.594,run:.68,slack:2}
];
const unknownFight={window:.9,slack:1.62};
const looseTension=.25;
function unknownStrain(state,dt,age,pull){
 // Double runs separated by a quieter interval to reel in.
 const beat=age%2.8;
 const rush=(peak,width)=>Math.max(0,1-Math.abs(beat-peak)/width)**1.6;
 const surge=.94*rush(.63,.43)+.81*rush(1.49,.35);
 if(pull){
  state.progress+=dt*.186*(1-.74*surge);
  state.tension+=dt*(.83+surge)
 }else{
  state.tension=Math.max(.025,state.tension-dt*(1.04-.22*surge));
  state.progress=Math.max(.015,state.progress-dt*(.053+.036*surge))
 }
 return surge
}
function strainStep(state,dt,age,pull){
 if(state.fish.secret)return unknownStrain(state,dt,age,pull);
 const f=state.fish,tier=catalog[f.id].tier,p=fights[tier],size=sizeRatio(f);
 const cycle=(age*(.51+.068*tier)+f.id*.178)%1;
 const surge=p.run*Math.pow(Math.max(0,Math.sin(cycle*Math.PI*2)),3);
 const relax=1.02-.24*surge;
 if(pull){
  state.progress+=dt*p.reel*(1-.14*size)*(1-.56*surge);
  state.tension+=dt*(p.load*(.94+.17*size)+surge)
 }else{
  state.tension=Math.max(.025,state.tension-dt*relax);
  state.progress=Math.max(.015,state.progress-dt*(age<.65?.02:.031+.013*tier+.043*surge))
 }
 return surge
}
let audioCtx;
function unlockAudio(){
 try{
  if(!audioCtx)audioCtx=new AudioContext();
  if(audioCtx.state==='suspended'||audioCtx.state==='interrupted')audioCtx.resume().catch(()=>{})
 }catch{}
}
function initAudio(startMusic=true){
 if(player.sound)unlockAudio();
 if(startMusic)music.start()
}
function tone(hz,sec=.2,vol=.045,delay=0,end=hz,type='sine'){
 if(!player.sound||!audioCtx)return;
 const t=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),v=audioCtx.createGain();
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+sec);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+sec);
 o.connect(v);v.connect(audioCtx.destination);o.start(t);o.stop(t+sec+.01)
}
function plop(n=5){
 for(let i=0;i<n;i++){let f=170+Math.random()*490;tone(f,.12+Math.random()*.11,.04,i*.025,f*1.68)}
}
function chime(rare=false){(rare?[523,659,784,988,1047,1318]:[523,659,784,1047]).forEach((f,i)=>tone(f,.63,.06,.084*i))}
const world=createWorld(),g={x:.48,y:.54,phase:'idle',start:0,progress:0,tension:0,fish:null,held:false,delay:2};
let t=0,stamp=0,ended=null,cutTimer=0,downKey=false;
const music=(()=>{
 const key='fuguang-music-v1',button=$('#music');
 let enabled=player.sound,level=30,started=false,held=false,playing=false,seq=0;
 let track=null,gain=null;
 try{
  const prefs=JSON.parse(localStorage.getItem(key));
  if(typeof prefs?.enabled==='boolean')enabled=prefs.enabled;
  if(Number.isFinite(prefs?.level))level=clamp(Math.round(prefs.level),1,100)
 }catch{}
 function persist(){try{localStorage.setItem(key,JSON.stringify({enabled,level}))}catch{}}
 function show(){
  const label=(playing?'暂停':'播放')+'背景音乐《一溪闲云》';
  button.innerHTML=icon(enabled?'notes':'noNotes');
  button.title=label;button.setAttribute('aria-label',label);
  button.setAttribute('aria-pressed',String(playing));
  const preview=$('#musicPreview');
  if(preview){
   preview.textContent=playing?'暂停':'播放';
   preview.setAttribute('aria-label',label)
  }
 }
 function mix(immediate=false){
  if(!track)return;
  const active=g.phase==='bite'||g.phase==='fight';
  const target=level/100*(active ? .32 : g.phase==='land' ? .55 : 1);
  if(!gain){track.volume=target;return}
  const now=audioCtx.currentTime;
  gain.gain.cancelScheduledValues(now);
  if(immediate)gain.gain.setValueAtTime(0,now);
  gain.gain.setTargetAtTime(target,now,active ? .035 : immediate ? .12 : .18)
 }
 function sync(){
  const want=started&&enabled&&!document.hidden&&!held;
  if(!want){
   seq++;if(track)track.pause();playing=false;show();return
  }
  if(playing&&!track.paused)return;
  if(typeof Audio==='undefined')return;
  unlockAudio();
  if(!track){
   track=new Audio();
   track.loop=true;
   track.src='brook.mp3';
   if(audioCtx){
    try{
     const output=audioCtx.createGain();
     output.connect(audioCtx.destination);
     audioCtx.createMediaElementSource(track).connect(output);gain=output
    }catch{}
   }
  }
  mix(true);playing=true;show();
  const ticket=++seq;
  track.play().catch(()=>{
   if(ticket!==seq)return;
   playing=false;show();message('点右上角音符重新播放音乐')
  })
 }
 function toggle(){enabled=!playing;started=true;persist();sync()}
 button.onclick=toggle;
 document.addEventListener('visibilitychange',sync);
 modal.addEventListener('close',()=>{if(held){held=false;sync()}});
 show();
 return {
  start(){if(enabled&&!playing){started=true;sync()}},
  phase(p){
   if(p==='land'&&g.fish?.secret){held=true;sync()}
   else if(playing)mix()
  },
  configure(){
   const range=$('#musicLevel'),value=$('#musicValue');
   range.value=level;value.textContent=level+'%';
   range.oninput=()=>{level=Number(range.value);value.textContent=level+'%';mix();persist()};
   $('#musicPreview').onclick=toggle;show()
  }
 }
})();
function header(){
 const s=summary();
 $('#spot').innerHTML=icon(weather[player.area])+places[player.area]+icon('down','chev');
 $('#legend').innerHTML=levels.map((n,i)=>`<span class="tier${i}"><i></i><em>${n}</em></span>`).join('');
 $('#nFish').innerHTML=s.unique+'<span> / '+catalog.length+'</span>';
 $('#audio').innerHTML=icon(player.sound?'sound':'mute');$('#audio').title=player.sound?'关闭音效':'开启音效';
 $('#audio').setAttribute('aria-pressed',String(player.sound));
}
function phase(p){
 g.phase=p;music.phase(p);g.start=t;g.held=false;g.pulse=0;$('#fight').hidden=p!=='fight';
 let key='<kbd>空格</kbd>',texts={
  idle:[icon('aim')+'点击水面选择落点',icon('cast')+'抛竿'+key],
  cast:['','抛竿中…'],
  wait:['留意鱼漂，等它下沉','收回鱼竿'],
  bite:['咬钩了！按住收线',icon('cast')+'提竿'+key],
  fight:['按住收线，张力过高时松开',icon('cast')+'收线'+key],
  land:['','上岸了！']
 };
 act.className='primary '+p;act.disabled=p==='cast'||p==='land';
 $('#tip').innerHTML=texts[p][0];act.innerHTML=texts[p][1];
 if(p==='idle')changeSpot();
 if(p==='bite'){
  const hidden=!!g.fish.secret;
  g.tier=hidden?4:catalog[g.fish.id].tier;
  g.rules=hidden?unknownFight:fights[g.tier];
  g.hookTime=hidden||player.log.length?g.rules.window:5.3;
  g.surge=0;g.hook=t;g.glow=hidden?'#ff3046':light[g.tier];
  g.rating=hidden?'未知':levels[g.tier];
  $('#game').style.setProperty('--glow',g.glow);
  $('#game').classList.toggle('crimson',hidden);
  $('#signal b').textContent=g.rating;
 }
 if(p==='fight'){
  if(g.fish.secret)prepareEncore();
  $('#effort').style.color=g.glow;
  $('#fight').classList.toggle('high',g.y>.5||innerHeight<650);
 }
}
function reset(){
 $('#game').classList.remove('crimson');
 g.fish=null;g.glow=null;g.progress=0;g.tension=0;phase('idle')
}
function lose(reason){
 const secret=g.fish.secret;
 reset();if(!secret){player.streak=0;save()}message(reason+'，再试一竿');tone(350,.32,.06,0,165)
}
function cast(){
 if(g.phase!=='idle')return;
 $('#toast').hidden=true;g.fish=rollEncounter();g.kind=g.fish.secret?0:catalog[g.fish.id].kind;g.delay=player.log.length?1.7+Math.random()*2.25:1.85;
 phase('cast');tone(370,.34,.027,0,860,'triangle')
}
function press(){
 if(modal.open)return;
 initAudio();
 if(g.phase==='idle'){cast();return}
 if(g.phase==='wait'){
  if(t-g.start<.58)return;
  reset();message('已收竿，换个位置试试',1450);return
 }
 if(g.phase==='bite'){
  g.perfect=t-g.start<[.95,.81,.69,.56,.32][g.tier];
  g.progress=g.fish.secret?(g.perfect?.17:.075):(g.perfect?.28:.16);g.tension=.11;g.tick=t;
  phase('fight');world.splash(g.x,g.y,.86);tone(480,.16,.06,0,880);
  $('#effort').textContent=g.perfect?'漂亮的提竿！':'已经上钩'
 }
 if(g.phase==='fight'){
  g.held=true;g.pulse=.115;g.slackTime=0;act.classList.add('hold')
 }
}
function release(){g.held=false;act.classList.remove('hold')}
function achievements(a){
 return [['初次上钩',player.log.length,1,'次'],['稳稳收线',player.best,5,'次连钓'],['水域探索家',a.total.filter(x=>x>0).length,3,'处钓场'],['金冠收藏家',a.medals,8,'种金冠'],['追寻传说',a.rare,6,'种传说'],['水族博物家',a.unique,48,'种'],['甲壳收藏家',a.book.slice(112).filter(b=>b.count).length,16,'种虾蟹'],['百种图鉴',a.unique,100,'种'],['满卷浮光',a.unique,catalog.length,'种']]
}
// Fetch only after hooking the hidden encounter. A fresh URL restarts the GIF
// at frame zero, including when the browser resumes from the background.
const encoreGif='ember.gif',encoreVoice='echo.wav';
let encoreMedia=null,stopEncore=null;
function prepareEncore(){
 if(!encoreMedia)encoreMedia=Promise.all([encoreGif,encoreVoice].map(url=>
  fetch(url).then(r=>{if(!r.ok)throw Error();return r.blob()}).catch(()=>null)
 ));
 return encoreMedia
}
async function reveal(){
 panel('奶娃',`<figure class="moment"><img id="encore" alt="奶娃"></figure><div class="encoreActions"><button id="voice" class="secondary"></button><button class="primary" id="again">${icon('cast')}再抛一竿</button></div>`,{type:'secret'});
 const img=$('#encore'),toggle=$('#voice'),voice=new Audio();
 let audible=player.sound,url=null,track=null,session=0;
 const update=()=>{
  toggle.innerHTML=icon(audible?'sound':'mute')+'原声';
  toggle.setAttribute('aria-pressed',String(audible));
  toggle.title=audible?'关闭原声':'播放原声'
 };
 update();toggle.disabled=true;
 $('#again').onclick=()=>{closePanel();initAudio();cast()};
 const [gif,sound]=await prepareEncore();
 if(!img.isConnected)return;
 track=sound?URL.createObjectURL(sound):encoreVoice;voice.src=track;
 function halt(){
  session++;voice.pause();if(url)URL.revokeObjectURL(url);url=null;
  img.removeAttribute('src')
 }
 function play(){
  halt();if(document.hidden)return;
  const round=session;
  img.src=gif?(url=URL.createObjectURL(gif)):encoreGif;
  voice.currentTime=0;
  if(audible)voice.play().catch(()=>{if(round===session){audible=false;update()}})
 }
 voice.onended=play;
 toggle.disabled=false;toggle.onclick=()=>{
  audible=!audible;update();
  if(audible)play();else voice.pause()
 };
 document.addEventListener('visibilitychange',play);
 stopEncore=()=>{
  document.removeEventListener('visibilitychange',play);
  voice.onended=null;halt();voice.removeAttribute('src');voice.load();
  if(sound)URL.revokeObjectURL(track)
 };
 play()
}
function land(){
 if(g.fish.secret){
  ended=null;phase('land');world.splash(g.x,g.y+.09,1.95);
  tone(131,.67,.08,0,784,'triangle');plop(9);return
 }
 const f=g.fish,s=summary(),b=s.book[f.id],prev=achievements(s);
 ended={fish:f,fresh:!b.count,longer:b.count&&b.long.cm<f.cm,heavier:b.count&&b.heavy.grams<f.grams,firstMedal:!b.medal&&isMedal(f)};
 f.when=Date.now();player.log.push(f);player.streak++;player.best=Math.max(player.best,player.streak);save();
 ended.ach=achievements(summary()).filter(([,v,m],i)=>v>=m&&prev[i][1]<m).map(x=>x[0]);
 phase('land');world.splash(g.x,g.y+.09,1.6);plop(8);chime(!b.count||isMedal(f));header()
}
function step(dt){
 const age=t-g.start;
 if(g.phase==='cast'&&age>.68){phase('wait');world.splash(g.x,g.y,1.1);plop()}
 else if(g.phase==='wait'&&age>g.delay){
  phase('bite');world.splash(g.x,g.y,.68);let hz=[660,784,988,1175,294][g.tier];tone(hz,.43,.078);tone(hz*1.5,.59,.058,.12);if(g.tier>=2)tone(hz*2,.7,.039,.21)
 }else if(g.phase==='bite'&&age>g.hookTime)lose('脱钩了');
 else if(g.phase==='fight'){
  const pull=g.held||g.pulse>0;
  g.pulse-=dt;
  g.surge=strainStep(g,dt,age,pull);
  if(pull&&t-g.tick>.15){g.tick=t;tone(353+g.progress*220,.057,.022,0,245,'triangle')}
  if(g.progress>=1){land();return}
  if(g.tension>=1){lose('鱼线断了');return}
  // Releasing to relieve high tension is safe until the line actually goes slack.
  g.slackTime=g.held||g.tension>looseTension?0:g.slackTime+dt;
  const remaining=g.rules.slack-g.slackTime;
  if(remaining<=1e-8){lose('挣脱了');return}
  const loose=g.slackTime>=g.rules.slack*.4,hot=g.tension>.73,run=g.surge>.22;
  const col=hot||loose?'#ff896e':g.tension>.54?'#ffcc69':'#89ddba';
  $('#strain').style.cssText='transform:scaleX('+g.tension+');background:'+col;
  $('#pull').style.transform='scaleX('+g.progress+')';
  const label=(key,value)=>{const el=$(key);if(el.textContent!==value)el.textContent=value};
  label('#pct',Math.floor(100*g.progress)+'%');
  label('#warning',loose?(Math.ceil(remaining*10-1e-8)/10).toFixed(1)+' 秒后挣脱':hot?'太紧了，快松手':g.tension>.54?'偏高':'安全');$('#warning').style.color=col;
  label('#effort',g.rating+' · '+(loose?'鱼线太松':hot?'松开卸力':run?'正在挣扎':pull?'正在收线':'按住继续收线'));
  label('#tip',loose?'快按住收线！':hot?'松手！让张力降下来':run?'猛烈挣扎，留意张力':'按住收线，张力过高时松开')
 }else if(g.phase==='land'&&age>.74){const secret=g.fish.secret;reset();if(secret)reveal();else result()}
}
function loop(ms){
 let dt=stamp?clamp((ms-stamp)/1000,0,.085):0;stamp=ms;
 if(!modal.open&&!document.hidden){t+=dt;step(dt);world.draw(t,g)}
 requestAnimationFrame(loop)
}
function onPress(e){
 if(e.button!==0||!e.isPrimary)return;
 if(e.currentTarget===$('#world')&&g.phase==='idle'){
  g.x=clamp(e.clientX/innerWidth,.19,.75);g.y=clamp(e.clientY/innerHeight,.38,.69);
  changeSpot();world.splash(g.x,g.y,.37);initAudio();plop(2);return
 }
 if(e.currentTarget===$('#world')&&g.phase==='wait')return;
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);press()
}
[act,$('#world')].forEach(el=>el.addEventListener('pointerdown',onPress));
act.addEventListener('click',e=>{if(!e.detail){press();release()}});
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
window.addEventListener('blur',()=>{downKey=false;release()});
window.addEventListener('keydown',e=>{
 if(e.code!=='Space'||modal.open||e.altKey||e.metaKey||e.ctrlKey)return;
 e.preventDefault();if(!e.repeat&&!downKey){downKey=true;press()}
});
window.addEventListener('keyup',e=>{if(e.code==='Space'){downKey=false;release()}});
document.addEventListener('visibilitychange',()=>{stamp=0;release();downKey=false});
function setLocation(i){
 player.area=i;world.place(i);g.x=.48;g.y=.54;reset();save();header();
 let el=$('#cut');clearTimeout(cutTimer);el.hidden=false;cutTimer=setTimeout(()=>el.hidden=true,750)
}
function ready(){
 if(g.phase==='idle')return true;
 message('收竿后可以更换钓场');return false
}
$('#audio').onclick=()=>{player.sound=!player.sound;initAudio(false);tone(688);header();save()};
$('#spot').onclick=()=>{if(ready())locations()};
$('#legend').onclick=guide;
$('#album').onclick=()=>album(-1,false);
$('#stats').onclick=()=>stats();
$('#help').onclick=()=>help();
function closePanel(){if(stopEncore){stopEncore();stopEncore=null}modal.close();sheet.innerHTML='';stamp=0;act.focus({preventScroll:true})}
modal.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
modal.addEventListener('click',e=>{if(e.target===modal)closePanel()});
function panel(title,body,options={}){
 release();$('#toast').hidden=true;
 modal.className=options.type||'';
 sheet.innerHTML=`<div class="panelhead">${options.back?`<button class="iconbtn" id="back" aria-label="返回">${icon('back')}</button>`:''}<h2 id="heading">${title}</h2><button class="iconbtn close" aria-label="关闭">${icon('close')}</button></div>${options.extra||''}<div class="inside">${body}</div>`;
 $('.close').onclick=closePanel;if(options.back)$('#back').onclick=options.back;
 all('canvas.sprite').forEach(paint);if(!modal.open)modal.showModal();$('.close').focus({preventScroll:true});
}
function fact(label,v){return `<div class="fact"><small>${label}</small><span class="num">${String(v).replace(/ (kg|g|cm)$/,' <small>$1</small>')}</span></div>`}
function locations(){
 const s=summary();panel('选择钓场',places.map((name,i)=>`<button class="place ${player.area===i?'sel':''}" style="background-image:linear-gradient(90deg,#04150ed4,#03161133),url('lake${i}.png')"><span><b>${name}</b><small>${times[i]} · 已收集 ${s.total[i]} / ${waters[i].length} 种</small></span><i class="right">${i===player.area?icon('check'):icon(weather[i])}</i></button>`).join(''));
 all('.place').forEach((b,i)=>b.onclick=()=>{closePanel();if(player.area!==i)setLocation(i)})
}
function guide(){
 panel('咬钩光色',`<p class="desc">咬钩时，浮漂周围的光色提示稀有度。光圈消失前按住提竿，越早出手，初始进度越高。</p>`+levels.map((name,i)=>`<div class="rating tier${i}"><i></i><div><b>${name} · ${hues[i]}</b><small>${['拉力平稳，按住就能收线。','拉力稍强，张力高时短暂松手。','间歇挣扎，趁平静时多收线。','爆发力强，分段收线，及时卸力。'][i]}</small></div><small>${fights[i].window} 秒</small></div>`).join('')+`<p class="desc" style="margin:16px 0 0">初次收集前有 5.3 秒提竿时间。所有水域自动装饵，选靠近两岸或下方的落点，虾蟹更容易上钩。</p>`)
}
function result(){
 const {fish:f,fresh,longer,heavier,firstMedal}=ended,s=catalog[f.id],a=summary();
 let best=fresh?['发现新鱼种','发现新虾种','发现新蟹种'][s.kind]:longer&&heavier?'双项新纪录':longer?'刷新'+metric(s)+'纪录':heavier?'刷新重量纪录':'成功上岸';
 let extra=a.unique===catalog.length&&fresh?'水族图鉴已全部收集':fresh&&a.total[s.area]===waters[s.area].length?places[s.area]+' 图鉴已集齐':firstMedal?'获得该物种的第一顶金冠':fresh?'已收录至图鉴 · '+a.unique+' / '+catalog.length+' 种':'个人'+record(s)+' '+lengthOf(a.book[f.id].long)+' · 共钓获 '+a.book[f.id].count+' '+units(s);
 panel(best,`<div class="center">
 <div class="heroFish">${sprite(f.id,true)}</div>
 <h3 class="fishName">${s.name}</h3>
 <span class="tier${s.tier}">${levels[s.tier]}</span>　·　${grade(f)}　·　${places[s.area]}
 <div class="facts">${fact(metric(s),lengthOf(f))}${fact('重量',weight(f))}</div>
 <span class="medallion">${icon(fresh?'book':'trophy')}${extra}</span>
 <p class="note">${ended.ach.length?'解锁成就 · '+ended.ach.join('、'):[player.streak>1?'连钓 '+player.streak+' 次':'',g.perfect?'完美提竿':''].filter(Boolean).join('　')}</p>
 ${saveError?'<p class="note">自动保存不可用，请在玩法与存档中导出记录。</p>':''}
 <div class="actions"><button class="secondary" id="view">查看图鉴</button><button class="primary" id="again">再抛一竿</button></div></div>`,{type:'catch'});
 $('#again').onclick=()=>{closePanel();initAudio();cast()};
 $('#view').onclick=()=>detail(s.id,()=>album(s.area,false))
}
function album(area=-1,missing=false,scroll=0,kind=-1){
 const a=summary(),group=catalog.filter(s=>(area<0||area===s.area)&&(kind<0||kind===s.kind)),fish=group.filter(s=>!missing||!a.book[s.id].count);
 const count=group.filter(s=>a.book[s.id].count).length;
 const chips=(names,active,cls)=>names.map((n,i)=>`<button class="chip ${cls} ${active===i-1?'selected':''}" aria-pressed="${active===i-1}">${n}</button>`).join('');
 const extra=`<div class="tabs"><div>${chips(['全部水域',...places],area,'filter')}</div><div>${chips(['全部种类',...kinds],kind,'kind')}</div><button class="chip ${missing?'selected':''}" aria-pressed="${missing}" id="only">${missing?icon('check'):''}只看未收集</button></div>`;
 panel(`水族图鉴 <small class="gold">${count} / ${group.length}</small>`,fish.length?`<div class="grid">`+fish.map(s=>{
  const b=a.book[s.id];
  return `<button data-fish="${s.id}" class="card ${!b.count?'unknown':''}"><span class="id">No. ${String(s.id+1).padStart(3,'0')}</span><span class="rank tier${s.tier}">${b.medal?'金冠 · ':''}${levels[s.tier]}</span>
  ${sprite(s.id)}<b>${b.count?s.name:'???'}</b><small>${b.count?record(s)+' '+lengthOf(b.long):places[s.area]+' · '+(s.kind?'近岸':'开阔水面')}</small></button>`
 }).join('')+'</div>':'<p class="empty">这个分类已集齐！去挑战金冠吧。</p>',{type:'wide',extra});
 $('.inside').scrollTop=scroll;
 all('.filter').forEach((el,i)=>el.onclick=()=>album(i-1,missing,0,kind));
 all('.kind').forEach((el,i)=>el.onclick=()=>album(area,missing,0,i-1));
 $('#only').onclick=()=>album(area,!missing,0,kind);
 all('.card').forEach(el=>el.onclick=()=>{const pos=$('.inside').scrollTop;detail(+el.dataset.fish,()=>album(area,missing,pos,kind))})
}
function historyRows(items,full=false){
 return items.map(f=>`<${full?'button':'div'} class="row" data-row="${f.id}">${full?sprite(f.id):''}<span>${full?catalog[f.id].name:places[catalog[f.id].area]}<time>${dateOf(f)}</time></span><span class="right">${lengthOf(f)}<small>${weight(f)}</small></span><small class="${isMedal(f)?'gold':''}">${grade(f)}</small></${full?'button':'div'}>`).join('')
}
function detail(id,back){
 const a=summary(),s=catalog[id],b=a.book[id],items=player.log.filter(f=>f.id===id).reverse();
 const medal=Math.ceil((s.min+(s.max-s.min)*.9)*10-1e-7)/10;
 panel(`No. ${String(id+1).padStart(3,'0')}　${b.count?s.name:'未发现的'+kinds[s.kind]}`,`<div class="center">
 <div class="heroFish ${b.count?'':'unknown'}">${sprite(id,true)}</div>
 <div><span class="tier${s.tier}">${levels[s.tier]}</span> · ${places[s.area]} · ${s.kind?'近岸':'开阔水面'}</div>
 <div class="note">${metric(s)} ${s.min}–${s.max} cm　·　${b.medal?'已获金冠':'金冠'} ≥ ${medal.toFixed(1)} cm</div>
 ${b.count?`<div class="facts">${fact(record(s),lengthOf(b.long))}${fact('最重',weight(b.heavy))}${fact('钓获次数',b.count)}</div>`:''}
 ${g.phase==='idle'?`<div class="actions"><button id="target" class="secondary">前往${places[s.area]} · ${s.kind?'近岸':'开阔水面'}</button></div>`:''}
 </div>${b.count?`<h3 class="section">历次钓获</h3>${historyRows(items)}`:''}`,{back});
 if($('#target'))$('#target').onclick=()=>{closePanel();if(s.area!==player.area)setLocation(s.area);g.x=s.kind?.28:.48;g.y=s.kind?.62:.54;changeSpot();world.splash(g.x,g.y,.5)}
}
function stats(scroll=0,show=20){
 const a=summary(),ach=achievements(a);
 let title=`<div class="facts" style="margin-top:0">${fact('累计钓获',player.log.length)}${fact('最佳连钓',player.best)}${fact('金冠物种',a.medals)}</div>`;
 let rows=player.log.slice(-show).reverse();
 panel('垂钓记录',title+(a.longest?`<div class="box"><div class="row">最长 · ${catalog[a.longest.id].name}<b class="right gold">${lengthOf(a.longest)}</b></div><div class="row">最重 · ${catalog[a.heaviest.id].name}<b class="right gold">${weight(a.heaviest)}</b></div></div>`:'')+`<h3 class="section">成就 · ${ach.filter(z=>z[1]>=z[2]).length} / ${ach.length}</h3>`+ach.map(([name,v,max,unit])=>`<div class="box"><div class="ach ${v>=max?'done':''}">${icon(v>=max?'trophy':'fish')}${name}<small class="right">${Math.min(v,max)} / ${max} ${unit}</small></div><div class="track"><div style="width:${clamp(v/max)*100}%"></div></div></div>`).join('')+`<h3 class="section">钓获日志</h3>${rows.length?historyRows(rows,true):'<p class="empty">第一条钓获记录会出现在这里。</p>'}${player.log.length>show?'<div class="actions"><button class="secondary" id="more">查看更多</button></div>':''}`);
 $('.inside').scrollTop=scroll;
 all('button.row').forEach(el=>el.onclick=()=>{let y=$('.inside').scrollTop;detail(+el.dataset.row,()=>stats(y,show))});
 if($('#more'))$('#more').onclick=()=>stats($('.inside').scrollTop,show+30)
}
function help(){
 panel('玩法与存档',`<h3>背景音乐 · 一溪闲云</h3>
 <div class="musicControl"><button class="secondary" id="musicPreview">播放</button><label for="musicLevel">音量</label><input type="range" id="musicLevel" min="1" max="100"><output id="musicValue" for="musicLevel"></output></div>
 <h3>抛竿与提竿</h3><p class="desc">点水面选择落点，点击「抛竿」或按空格。等鱼漂下沉发光、出现感叹号时，按住「提竿」、水面或空格开始收线。</p>
 <h3>认出咬钩光色</h3><p class="desc">浮漂发光时按住提竿。${levels.map((n,i)=>`<span class="tier${i}">${hues[i]} · ${n}</span>`).join('，')}。点左下角的光色表查看各档提竿时间。</p>
 <h3>控制张力</h3><p class="desc">张力过高时松手卸力，回到绿色再按住。张力拉满会断线，金色进度条满了就能上岸。松手后，张力降至 ${looseTension*100}% 或更低才开始计时。常见鱼能撑 ${fights[0].slack} 秒，传说鱼只有 ${fights[3].slack} 秒。看到倒计时就按住收线。</p>
 <h3>收集鱼虾蟹</h3><p class="desc">自动使用通用饵。左上角切换钓场，点水面选落点，近岸更容易钓到虾蟹。点图鉴剪影可直达对应钓点。连钓提高遇到稀有物种和大个体的机会。尺寸进入本物种区间的前 10% 即获金冠。鱼虾记体长，蟹记甲宽，数据与分布为游戏设定。</p>
 <h3>我的存档</h3><p class="desc">${saveError?'当前无法自动保存，请及时导出存档。':'进度保存在本机当前浏览器。'}换设备、换版本或清理浏览器数据前，请先导出存档。</p>
 <div class="actions"><button class="secondary" id="load">导入存档</button><button class="primary" id="export">导出存档</button></div><p id="fileResult" class="note" role="status"></p>`);
 music.configure();
 $('#export').onclick=()=>{
  let url=URL.createObjectURL(new Blob([JSON.stringify(player)],{type:'application/json'})),a=document.createElement('a');
  a.href=url;a.download='浮光渔记-'+dateOf({when:Date.now()}).slice(0,10).replaceAll('.','-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3500)
 };
 $('#load').onclick=()=>$('#upload').click()
}
$('#upload').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  let data=JSON.parse(await f.text());if(!valid(data))throw Error();
  if(!$('#fileResult'))return;
  panel('导入存档',`<p class="desc">此存档包含 ${data.log.length} 条钓获记录。导入后将替换当前的 ${player.log.length} 条记录，建议先导出当前存档。</p><div class="actions"><button id="cancel" class="secondary">取消</button><button id="replace" class="primary">确认替换</button></div>`);
  $('#cancel').onclick=help;$('#replace').onclick=()=>{player=restore(data);setLocation(data.area);closePanel();message(saveError?'导入成功，请及时手动导出':'存档已导入')}
 }catch{if($('#fileResult'))$('#fileResult').textContent='无法读取，请选择从浮光渔记导出的 JSON 存档。'}
};
world.place(player.area);header();reset();requestAnimationFrame(loop);
if(saveError)message('无法自动保存，可在玩法与存档中手动导出',4200);
