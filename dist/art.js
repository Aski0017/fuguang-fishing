"use strict";
// Shoreline silhouettes in the common 16:9 framing of the three lakes.
// A soft transition lets the current slow down as it meets rocks, reeds and lily pads.
function waterMask(id){
 const outlines=[
  [[0,114, 26,107, 87,71, 145,99, 243,120, 262,101, 192,60, 203,24, 305,18, 303,-10, 0,-10],
   [0,222, 51,216, 104,198, 72,166, 82,117, 0,118],
   [734,190, 704,204, 657,209, 649,226, 700,255, 734,249],
   [0,218, 66,210, 110,242, 157,278, 207,330, 261,371, 319,414, 0,414]],
  [[0,168, 59,143, 88,131, 111,93, 150,120, 193,106, 183,47, 290,33, 302,-10, 0,-10],
   [734,64, 633,44, 612,31, 635,-10, 734,-10],
   [0,254, 70,303, 139,350, 211,367, 268,414, 0,414],
   [734,301, 677,333, 593,414, 734,414]],
  [[0,106, 76,99, 62,70, 118,59, 111,30, 271,26, 319,0, 0,0],
   [734,117, 688,96, 621,111, 581,108, 586,82, 507,80, 538,34, 516,-8, 734,-8],
   [734,255, 658,293, 607,336, 558,351, 482,356, 414,414, 734,414],
   [0,179, 55,195, 113,199, 100,250, 148,276, 186,346, 252,414, 0,414]]
 ];
 const m=document.createElement('canvas');m.width=734;m.height=414;
 const c=m.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,734,414);
 c.globalCompositeOperation='destination-out';c.shadowColor='#000';c.shadowBlur=19;
 for(const points of outlines[id]){
  c.beginPath();
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();c.fill()
 }
 return m
}
// Periodic slope, low-frequency canopy illumination and refracted ray density.
function waveAtlas(){
 const N=256,h=new Float32Array(N*N),map=new Uint8Array(4*N*N),light=new Float32Array(N*N);
 const L=Math.PI*2/N,s=Math.sin,c=Math.cos;
 const pos=(x,y)=>(x&255)+((y&255)<<8),byte=v=>Math.max(0,Math.min(255,v));
 // A spread of wavelengths and directions avoids a repeated crosshatch on the water.
 const sine=Float32Array.from({length:N},(_,i)=>s(i*L));
 for(let band=0;band<56;band++){
  const angle=band*2.399963,frequency=3+band*.374;
  const vx=Math.round(c(angle)*frequency),vy=Math.round(s(angle)*frequency);
  const power=2.91/(frequency*Math.sqrt(frequency*.24));
  for(let j=0;j<N;j++){
   let z=(j*vy+band*band*37+23)&255;
   for(let i=0;i<N;i++,z+=vx)h[(j<<8)+i]+=power*sine[z&255]
  }
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=i*L,y=j*L,k=j*N+i;
  map[4*k+2]=byte(128+43*s(x+y+s(2*y))+31*c(2*x-y+c(x-y))+19*s(4*x+3*y+s(x-3*y))+13*s(7*y-6*x)+10*c(11*x+4*y))
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const k=y*N+x,dx=h[pos(x+1,y)]-h[pos(x-1,y)],dy=h[pos(x,y+1)]-h[pos(x,y-1)];
  map[4*k]=byte(128+123*dx);map[4*k+1]=byte(128+114*dy);
  const rx=x+5.82*dx,ry=y+5.82*dy,i=Math.floor(rx),j=Math.floor(ry),u=rx-i,v=ry-j;
  light[pos(i,j)]+=(1-u)*(1-v);light[pos(i+1,j)]+=u*(1-v);
  light[pos(i,j+1)]+=(1-u)*v;light[pos(i+1,j+1)]+=u*v
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const k=y*N+x;
  const a=(4*light[k]+light[pos(x-1,y)]+light[pos(x+1,y)]+light[pos(x,y-1)]+light[pos(x,y+1)])/8;
  map[k*4+3]=byte(85*a)
 }
 return map
}
const currents=[[.025,.043],[.037,.065],[-.024,.051]];
function createWater(el,masks,normal){
 const gl=el.getContext("webgl",{alpha:false,antialias:false,preserveDrawingBuffer:false});
 if(!gl)return null;
 function shader(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s
 }
 const prog=gl.createProgram();
 gl.attachShader(prog,shader(gl.VERTEX_SHADER,`attribute vec2 p;varying vec2 uv;
 void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}`));
 gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;
 uniform sampler2D photo,waves,coast;
 uniform vec2 size,cover,center,stream;
 uniform float time,spot,ring,energy;
 float sq(float x){return x*x;}
 // Transport the colour of the water underneath floating material. Individual
 // leaves use their own rigid surfaces, so the wave field cannot stretch them.
 vec3 waterSample(vec2 st){
  vec3 base=texture2D(photo,st).rgb;
  if(spot>1.5||st.y<.45)return base;
  vec2 aspect=vec2(1.,.5628);
  float a=length((st-vec2(.333,.699))*aspect);
  float b=length((st-vec2(.764,.502))*aspect);
  float c=length((st-vec2(.833,.865))*aspect);
  float d=length((st-vec2(.928,.749))*aspect);
  float e=length((st-vec2(.986,.687))*aspect);
  float low=1.-smoothstep(.016,.029,min(a,b));
  float high=1.-smoothstep(.022,.041,min(c,min(d,e)));
  float blend=spot<.5?low:high;
  if(blend>0.){
   vec2 stepBack=spot<.5?vec2(-.045,-.021):vec2(-.063,-.046);
   base=mix(base,texture2D(photo,st+stepBack).rgb,blend);
  }
  return base;
 }
 void main(){
  // Use lake coordinates so the sun, banks and reflections stay registered after a resize.
  vec2 v=(uv-.5)*cover+.5;
  float wet=texture2D(coast,v).a;
  float day=1.-step(.5,spot),night=step(1.5,spot),dusk=1.-day-night;
  float dir=1.-2.*night;
  float depth=1./(1.+.38*(v.y-.5));
  float wind=sin(time*.69+spot*1.1)+.44*sin(time*1.63+v.x*6.);
  float glintX=mix(.5+cover.x*(day*.31+dusk*.193-night*.264),.5+day*.432+dusk*.226-night*.324,smoothstep(.72,1.,cover.x));
  float range=max(.56,cover.x);
  vec3 sun=day*vec3(1.,.86,.52)+dusk*vec3(1.,.52,.19)+night*vec3(.5,.79,1.);
  vec3 pearl=day*vec3(1.,.975,.77)+dusk*vec3(1.,.84,.44)+night*vec3(.76,.93,1.);
  vec3 water=day*vec3(.25,.78,.70)+dusk*vec3(.36,.72,.65)+night*vec3(.14,.5,.86);
  // Linear transport on a projected plane, not a velocity times time at each pixel.
  // The secondary drift is bounded, even after hours with the game open.
  vec2 p=vec2(1.777*(v.x-.5),v.y-.5);
  vec2 q=vec2(p.x,2.54*p.y)*depth;
  vec2 velocity=stream*vec2(1.777,2.54);
  vec2 eddy=vec2(sin(3.8*q.y+1.43*spot-.43*time),cos(q.x*3.7+.41*time))*.007;
  vec2 drift=vec2(.008*dir,-.011)*time;
  vec4 longWave=texture2D(waves,.55*q-fract(.55*time*velocity)+eddy);
  vec2 swell=longWave.rg-.5;
  vec4 mid=texture2D(waves,1.19*q-fract(1.19*time*(velocity*1.065+vec2(-dir*.004,.003)))+swell*.016-eddy);
  vec2 chop=mid.rg-.5;
  vec4 small=texture2D(waves,2.73*q-fract(2.73*time*(velocity*.92+vec2(.003*dir,.003)))+chop*.011);
  vec2 fine=small.rg-.5;
  vec2 n=(swell*.76+chop*.44+fine*.18)*(.97+.114*dusk+.065*wind);
  // The environment is fixed in space. Tilted wave faces break up its reflection.
  vec2 a=(uv-center)*vec2(size.x/size.y,1.95);
  float r=length(a)+.0001;
  float d=r-.245*ring;
  float wake=sin(d*185.)*exp(-sq(d*16.))*energy;
  float circle=sin(r*202.-time*3.8)*exp(-r*17.)*smoothstep(.015,.04,r);
  vec2 displacement=(a/r*(wake*.010+circle*.008)*cover+n*vec2(.0095,.0135)+swell*.0018)*wet;
  vec3 reflected=waterSample(v+displacement);
  // Sun breaks through gaps in moving foliage. Project bands towards the water.
  float ray=(v.x-glintX+dir*(v.y-.08)*.28)/range;
  float occlusion=texture2D(waves,vec2(ray*.48+.025*wind+time*.013,.13+time*.021+v.y*.046)).b;
  float slit=texture2D(waves,vec2(1.81*ray+.042*wind,.18+time*.015)).b;
  float shafts=(.71*occlusion*occlusion+.42*smoothstep(.4,.83,slit)*occlusion)
    *(1.-smoothstep(.02,.57,abs(ray)))*(1.-smoothstep(.0,.86,v.y));
  float shade=texture2D(waves,v*vec2(.46,.36)+vec2(-.019,.012)*time).b;
  float breeze=texture2D(waves,v*vec2(1.51,1.26)+vec2(-.03,.015)*time+.04*shade).b;
  float clouds=(shade-.51)*.41+(breeze-.5)*.21;
  vec3 c=reflected*(1.+clouds*(1.35-wet*.58)+shafts*.27);
  c+=sun*(.45-.16*night)*shafts;
  // Dynamic focusing of refracted light on submerged stones.
  float bottom=smoothstep(.22,.82,v.y);
  float clear=bottom*(1.-smoothstep(.16,.51,reflected.r));
  vec2 pool=vec2(p.x,v.y*1.45)*depth;
  float ca=texture2D(waves,pool+drift*.28+chop*.016+swell*.024).a;
  float cb=texture2D(waves,pool*1.36-drift*.37-swell*.029).a;
  float focus=ca*cb+.30*ca+.23*cb;
  c+=wet*clear*(water+pearl*.36)*(focus-.24)*(.076+.069*shade);
  // The light path widens towards the viewer. Only wave faces aligned to it sparkle.
  float xLight=(v.x-glintX+.086*dir*v.y)/range;
  float dist=(xLight+.099*swell.x+.038*chop.y)/(.043+.107*v.y);
  float beam=1./(1.+sq(dist));
  float facing=n.y+.19*n.x+.28*fine.y;
  float peak=smoothstep(.226,.51,facing+.048*longWave.b);
  float flash=smoothstep(.358,.625,facing+.19*fine.x+.105*beam);
  float sky=(.21+.66*depth)*(.9+.09*wind)*(1.-.48*bottom);
  // Narrow bands of broken foam ride the moving faces of the larger ripples.
  float broken=smoothstep(.13,.31,chop.y+.32*fine.y)*smoothstep(.46,.72,longWave.b);
  float comb=smoothstep(.13,.29,swell.y+.27*chop.y)*(.32+.68*mid.b);
  c+=wet*(water*(.183*n.y+.034*n.x)+pearl*(.042+.10*beam)*peak);
  c+=wet*(.68+.23*dusk)*pearl*(.32*broken*comb+.093*comb*mid.b);
  c+=wet*beam*sky*(sun*(.068+.36*peak)+pearl*flash*1.08);
  c+=wet*(.048+.079*beam)*flash*pearl;
  c+=sun*(.08+.045*wind)*exp(-sq(xLight*4.)-sq(v.y*2.9));
  c+=pearl*(wake*.16+circle*.22)*wet;
  vec3 above=max(c-.77,vec3(0.));
  c=min(c,vec3(.77))+above/(1.+3.5*above);
  gl_FragColor=vec4(c,1.);
 }`));
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(prog,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const u={};for(const name of ['size','cover','center','stream','time','spot','ring','energy'])u[name]=gl.getUniformLocation(prog,name);
 const N=256;
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 for(const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,side,gl.CLAMP_TO_EDGE);
 gl.uniform1i(gl.getUniformLocation(prog,'coast'),2);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,normal);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.uniform1i(gl.getUniformLocation(prog,'waves'),1);gl.activeTexture(gl.TEXTURE0);
 let last=null;
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 for(const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,side,gl.CLAMP_TO_EDGE);
 return (img,t,id,x,y,r,e)=>{
  if(!img.complete||!img.naturalWidth||gl.isContextLost()){el.hidden=true;return false}
  if(last!==img){
   gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,masks[id]);
   gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   if(gl.getError()!==gl.NO_ERROR)throw Error('Lake texture');
   last=img
  }
  if(el.hidden)el.hidden=false;
  const w=el.width,h=el.height,ratio=w/h*img.height/img.width;
  gl.viewport(0,0,w,h);gl.uniform2f(u.size,w,h);gl.uniform2f(u.cover,Math.min(1,ratio),Math.min(1,1/ratio));gl.uniform2f(u.center,x,y);
  gl.uniform2f(u.stream,currents[id][0]*Math.min(1,ratio),currents[id][1]);
  gl.uniform1f(u.time,t);gl.uniform1f(u.spot,id);gl.uniform1f(u.ring,r);gl.uniform1f(u.energy,e);
  gl.drawArrays(gl.TRIANGLES,0,3);return true
 };
}

function createWorld(){
 const canvas=document.querySelector('#world'),layer=document.querySelector('#water'),back=document.querySelector('#scenery'),signal=document.querySelector('#signal');
 const ctx=canvas.getContext('2d'),TAU=Math.PI*2,S=Math.sin,C=Math.cos,rand=Math.random;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let sea=null,W,H,F,ratio,spot=0,current,now=0,bursts=[],drops=[],old=-2,quality=1,sampleTime=0,samples=0,fast=0;
 const masks=[0,1,2].map(waterMask),atlas=waveAtlas();
 function initSea(){
  try{sea=createWater(layer,masks,atlas)}catch{sea=null}
  layer.hidden=true
 }
 layer.addEventListener('webglcontextlost',e=>{e.preventDefault();sea=null;layer.hidden=true});
 layer.addEventListener('webglcontextrestored',initSea);
 initSea();
 const photos=[0,1,2].map(n=>{let a=new Image();a.fetchPriority=n===player.area?'high':'auto';a.src='lake'+n+'.png';return a});
 function place(n){spot=n;current=photos[n];back.style.backgroundImage='url("'+current.src+'")';bursts=[];drops=[];old=-2}
 function resolution(){
  const q=Math.min(1.5,ratio,Math.sqrt(1850000/(W*H)))*quality;
  const w=Math.round(W*q),h=Math.round(H*q);
  if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
 }
 function adapt(dt){
  if(dt<=0||dt>.09||!sea)return;
  sampleTime+=dt;samples++;if(samples<54)return;
  const ms=1000*sampleTime/samples;
  if(ms>20.5&&quality>.57){quality=Math.max(.57,quality*.84);fast=0;resolution()}
  else if(ms<17.5&&quality<1){if(++fast>12){quality=Math.min(1,quality+.07);fast=0;resolution()}}
  else fast=0;
  samples=sampleTime=0
 }
 function resize(){
  W=innerWidth;H=innerHeight;ratio=Math.min(2,devicePixelRatio,Math.sqrt(2800000/(W*H)));
  F=Math.max(.65,Math.min(1.75,H/760,W/670));
  canvas.width=W*ratio;canvas.height=H*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
  projection();resolution();old=-2;
 }
 let fullW=0,fullH=0,edgeX,edgeY;
 resize();window.addEventListener('resize',resize);place(0);
 function grad(x,y,a,b,colors){
  const g=ctx.createLinearGradient(x,y,a,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function oval(x,y,w,h,color,edge,l=1,rot=0){
  ctx.beginPath();ctx.ellipse(x,y,w,h,rot,0,TAU);if(color){ctx.fillStyle=color;ctx.fill()}if(edge){ctx.strokeStyle=edge;ctx.lineWidth=l;ctx.stroke()}
 }
 function stroke(x,y,a,b,c,width,m,n){
  ctx.beginPath();ctx.moveTo(x,y);if(m===undefined)ctx.lineTo(a,b);else ctx.quadraticCurveTo(m,n,a,b);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()
 }
 function ripple(x,y,r,alpha,k){
  if(r<2||alpha<.01)return;
  ctx.save();ctx.translate(x,y);ctx.scale(1,.48);ctx.rotate(k);
  for(let j=0;j<3;j++){
   ctx.beginPath();
   for(let i=0;i<=52;i++){let a=i*TAU/52,rr=r+(.48*S(7*a+now*2)+.36*C(a*13-now*1.9))*Math.min(r/25,1)+j*1.9;ctx.lineTo(C(a)*rr,S(a)*rr)}
   ctx.lineWidth=j==1?1.5:2;ctx.strokeStyle=grad(-r*.8,-r,r*.72,r,j===0?['#152f26','#041916','#051e16']:j===1?['#fff8bc','#a6e4ff33','#fffdeb','#9cdace66','#d6fff8']:['#14261d44','#173627','#bad9aa33']);
   ctx.globalAlpha=alpha*(j===1?1:.59);ctx.stroke()
  }
  ctx.restore()
 }
 function splash(x,y,power=1){
  bursts.push({x,y,t:now,power});
  for(let i=0;i<22*power;i++){
   let a=rand()*TAU,v=(.3+rand())*152*power;
   drops.push({t:now,x,y,vx:C(a)*v,vy:S(a)*v*.46,vz:rand()*178*power+55,r:.7+rand()*2.2});
  }
 }
 function waterFX(x,y){
  bursts=bursts.filter(b=>now-b.t<1.5);
  for(const b of bursts)for(let j=0;j<3;j++){let dt=now-b.t-j*.14;if(dt>0)ripple(b.x*W,b.y*H,(9+Math.pow(dt,.67)*140*b.power)*F,Math.max(0,.9-dt*.72),.14*j)}
  drops=drops.filter(d=>{
   const t=now-d.t,z=d.vz*t-390*t*t;if(z<0)return false;
   let X=d.x*W+d.vx*t*F,Y=d.y*H+(d.vy*t-z)*F;
   oval(X,Y,d.r*F,d.r*1.4*F,'#b7e3df88','#edfffc99',.65,d.vx*.005);
   oval(X+d.r*.3,Y-d.r*.36,.42*d.r,.46*d.r,'#ffffffdc');return true
  })
 }
 // Fish are viewed from above. Tail excursion grows from the head towards the fluke.
 function shadow(x,y,L,angle,phase,alpha){
  ctx.save();ctx.translate(x,y);ctx.scale(1,.73);ctx.rotate(angle);ctx.scale(L/120,L/120);
  ctx.globalAlpha=alpha;ctx.fillStyle=spot===2?'#051427':'#031d18';
  let points=[[],[]],tip=S(phase+4)*13;
  for(let i=0;i<=28;i++){
   let v=i/28,h=v*v*S(phase+v*4)*13,w=(Math.sqrt(1-(v*2-1)**2)*(1-v*.92)*18+v*2);
   points[0].push([52-100*v,h-w]);points[1].unshift([52-100*v,h+w]);
  }
  ctx.beginPath();for(const p of points[0])ctx.lineTo(...p);
  ctx.lineTo(-69,tip-12);ctx.lineTo(-62,tip);ctx.lineTo(-69,tip+12);
  for(const p of points[1])ctx.lineTo(...p);
  ctx.moveTo(24,-8);ctx.lineTo(9,-21);ctx.lineTo(5,-9);ctx.moveTo(24,8);ctx.lineTo(9,21);ctx.lineTo(5,9);ctx.fill();ctx.restore()
 }
 const gold=['#27180f','#835429','#f1c46f','#fff2b0','#c99651','#815429','#392114'];
 const steel=['#091310','#658083','#f5f5e4','#9ea7a0','#434340','#0a100e'];
 const bamboo=['#371406','#783613','#aa5317','#f39d43','#ffdd8b','#d38227','#a35419','#58280d'];
 const black=['#090c0a','#262423','#66524a','#a29a7e','#4b413b','#211c15','#080906'];
 // Build tapered sections from a projected quadratic blank. Local +y is on the guide side.
 function rod(x,y,cast,reel,bend,t,hookX,hookY){
  let sx=W*(W/H<.84?1.04:.957),sy=H*1.10,tx=x+Math.min(.128*W,171*F)+S(t*1.43)*3*F+cast*W*.09,ty=y-H*.235+S(t*2)*3*F-H*(cast*.32+reel*.04)+bend*69*F;
  if(reel===1)ty-=H*.17;
  let mx=(tx+sx)/2+F*24+W*.04,my=ty+(sy-ty)*(.18-bend*.18)+cast*H*.09;
  let path=(v)=>{let a=1-v;return [v*v*sx+2*v*a*mx+a*a*tx,v*v*sy+2*v*a*my+a*a*ty]};
  let angle=v=>Math.atan2((sy-my)*v+(my-ty)*(1-v),(sx-mx)*v+(mx-tx)*(1-v));
  let R=v=>F*(1.35+v*5+v*v*8.4);
  function part(v,length,r,palette,r2=r){
   let [a,b]=path(v);ctx.save();ctx.translate(a,b);ctx.rotate(angle(v));
   ctx.fillStyle=grad(0,r,0,-r,palette);
   ctx.beginPath();ctx.moveTo(-length/2,r);ctx.lineTo(length/2,r2);ctx.lineTo(length/2,-r2);ctx.lineTo(-length/2,-r);ctx.closePath();ctx.fill();ctx.restore()
  }
  const guides=[0,.105,.245,.425,.636,.84];
  let prev=null;
  for(const v of guides){
   let [a,b]=path(v),ang=angle(v),r=R(v),distance=r+F*(4.3+v*9);
   let gx=a-distance*S(ang),gy=b+distance*C(ang);
   if(prev){stroke(...prev,gx,gy,'#041a1a80',1.7*F);stroke(...prev,gx,gy,'#f9f1c8c9',.82*F)}
   else{
    const slack=F*(reel>0?1:16+S(t*2)*2),ex=(hookX+gx)*.5-slack,ey=(hookY+gy)*.5+slack;
    stroke(gx,gy,hookX,hookY,'#031b1b6e',1.8*F,ex,ey);
    stroke(gx,gy,hookX,hookY,'#fff9d7d9',.95*F,ex,ey)
   }
   prev=[gx,gy];ctx.save();ctx.translate(a,b);ctx.rotate(ang);
   let rr=F*(3+v*7);
   stroke(-r*.8,r*.7,0,distance,'#151b18',1.9*F);stroke(1.9*r,r*.7,0,distance,'#131411',1.75*F);
   stroke(1.9*r,r*.7,0,distance,'#c49b59',.68*F);
   oval(0,distance,rr*.65,rr,null,'#111516',2.5*F);oval(0,distance,rr*.66,rr,null,'#d3c9a3',.8*F);
   ctx.restore()
  }
  for(let i=0;i<49;i++){
   let a=i/49,b=(i+1)/49,p=path(a),q=path(b);
   part((a+b)/2,Math.hypot(q[1]-p[1],q[0]-p[0])+1.3,R(a),b<.8?bamboo:black,R(b))
  }
  for(let v of guides){
   let r=R(v),l=r*2+F*6;
   part(v,l,r*1.16,black);part(v+.005,l*.14,r*1.19,gold);
   if(v>.05){part(v-.011,1.7*F,r*1.14,gold);part(v+.017,2.1*F,r*1.2,gold)}
  }
  for(let v of [.34,.54,.736]){
   let r=R(v);
   part(v,4*F,r*1.13,gold);part(v+.007,4*F,r*1.13,black);part(v+.011,2*F,r*1.13,steel)
  }
  part(.798,9*F,R(.8)*1.17,gold);part(.818,9*F,R(.82)*1.17,black);
  part(.874,12*F,R(.9)*1.32,gold);
  part(.952,Math.hypot(sx-tx,sy-ty)*.19,F*18,['#533314','#97633b','#d89859','#ffe0a3','#e7ae65','#966338','#4c2d19']);
  for(let i=0;i<7;i++)part(.89+i*.017,1.35*F,F*18.2,['#442714','#865a30','#c68749','#f6cb8d','#d3934e','#805131','#381e12'])
 }
 function bobber(X,Y,dip,angle,k){
  ctx.save();ctx.translate(X,Y);ctx.scale(k,k);
  oval(-4,2,28,7,'#001c18a0');
  ctx.save();ctx.beginPath();ctx.rect(-80,0,160,112);ctx.clip();
  ctx.globalAlpha=.37*(1-dip);
  for(let i=0;i<60;i+=2){
   let dx=S(i*.33+now*3)*(1+i*.07)-angle*i,r=i<8?15:i<24?Math.sqrt(1-((i-8)/16)**2)*15:2.6;
   stroke(dx-r,i,dx+r,i,i<7?'#ffefd0':i<23?'#ef4214':'#ea6e22',2)
  }ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(-60,-120,120,125);ctx.clip();
  ctx.translate(0,dip*31);ctx.rotate(angle);ctx.lineCap='round';
  stroke(0,-54,0,-18,'#312717',5);
  stroke(0,-53,0,-39,'#ff3c13',5.4);stroke(0,-36,0,-31,'#ffd771',4.7);stroke(1,-53,1,-39,'#ffac5e',1.4);
  oval(0,-56,2.4,2.4,null,'#d9c497',1.1);
  let g=ctx.createRadialGradient(5,-18,1,0,-8,19);
  g.addColorStop(0,'#fff');g.addColorStop(.52,'#fff7da');g.addColorStop(.87,'#d0c5a3');g.addColorStop(1,'#79755a');
  oval(0,-8,16.5,17,g,'#2b1e0a77',.8);
  ctx.beginPath();ctx.ellipse(0,-8,16.5,17,0,Math.PI,TAU);ctx.bezierCurveTo(12,-3,-12,-3,-16.5,-8);
  let red=ctx.createRadialGradient(5,-19,1,0,-11,19);red.addColorStop(0,'#ffb26d');red.addColorStop(.28,'#ff4b21');red.addColorStop(.66,'#ea240c');red.addColorStop(.93,'#951408');red.addColorStop(1,'#520e05');ctx.fillStyle=red;ctx.fill();
  ctx.strokeStyle='#80270e';ctx.lineWidth=.65;ctx.stroke();oval(7,-19,3.8,1.4,'#fff7d399',null,0,.55);
  ctx.restore();oval(0,4,17,2,'#133b2c4d','#f7f0d19c',.7);ctx.restore()
 }
 // The same projection drives the bank mask, floating objects and fallback reflections.
 const contours=masks.map(m=>m.getContext('2d').getImageData(0,0,m.width,m.height).data);
 function projection(){
  fullW=Math.max(W,H*1672/941);fullH=Math.max(H,W*941/1672);
  edgeX=(W-fullW)*.5;edgeY=(H-fullH)*.5
 }
 function afloat(x,y){
  const i=Math.floor((x-edgeX)*734/fullW),j=Math.floor((y-edgeY)*414/fullH);
  return i<0||i>=734||j<0||j>=414?0:contours[spot][4*(i+734*j)+3]/255
 }
 function breeze(t){
  return .63*S(t*1.48+.24*S(t*.73))+.26*S(t*2.33+spot)+.21*S(t*3.44+.8)
 }
 // Project the same constant surface velocity as the shader. A given distance
 // spans more screen pixels in the foreground. No drift term grows with session age.
 function streamPoint(x,y,seconds){
  const px=(x-W*.5)/fullW,py=(y-H*.5)/fullH;
  const [vx,vy]=currents[spot],d=1+.38*py;
  const u=seconds*d,scale=1/Math.max(.44,1-.38*vy*u);
  const offsetX=(px+vx*(W/fullW)*u)*scale,offsetY=(py+vy*u)*scale;
  return [W*.5+offsetX*fullW,H*.5+offsetY*fullH]
 }
 function highlightX(y){
  const cover=W/fullW,k=Math.max(0,Math.min(1,(cover-.72)/.28));
  const a=[.31,.193,-.264][spot]*cover,b=[.432,.226,-.324][spot];
  return W*.5+fullW*(a+(b-a)*k*k*(3-2*k)-(spot===2?-.086:.086)*(y-edgeY)/fullH)
 }
 // Camera-facing glow sprites avoid blur passes for each mote and sparkle.
 function bloom(color){
  const c=document.createElement('canvas');c.width=c.height=80;
  const p=c.getContext('2d'),g=p.createRadialGradient(40,40,0,40,40,40);
  g.addColorStop(0,'#fffdeaff');g.addColorStop(.055,color+'ed');g.addColorStop(.2,color+'72');g.addColorStop(.55,color+'1e');g.addColorStop(1,color+'00');
  p.fillStyle=g;p.fillRect(0,0,80,80);return c
 }
 const beams=['#fff4ab','#ffb047','#9bdcff','#c1ff89'].map(bloom);
 // Grow a set of irregular lobes around the petiole. Cache the resulting
 // leaf surfaces; their position, pitch, roll and shadows are simulated separately.
 const foliage=new Map();
 const noise=k=>{const v=S(k*45.773+1.23)*4375.217;return v-Math.floor(v)};
 const green=[['#193209','#46650b','#90ac23'],['#345211','#86a815','#dce644'],['#344912','#74880e','#b6c639'],['#566510','#9aaf15','#edee64'],['#5a5710','#c3a418','#ffde5c']];
 const red=[['#4b1007','#931108','#de3710'],['#681306','#cc2107','#fd7013'],['#881904','#e74709','#ffa635'],['#791107','#cc2511','#fb5c0c'],['#ac4207','#e68012','#ffd552']];
 function blade(id){
  const key=spot*10+id;
  if(foliage.has(key))return foliage.get(key);
  const pic=document.createElement('canvas');pic.width=pic.height=144;
  const p=pic.getContext('2d'),autumn=spot===1,colors=(autumn?red:green)[id%5];
  p.translate(72,72);p.scale(57,57);
  const line=(x,y,a,b,w,color)=>{
   p.beginPath();p.moveTo(x,y);p.lineTo(a,b);p.lineWidth=w;p.strokeStyle=color;p.stroke()
  };
  const top=autumn?'#ffdf7a':'#f6f582';
  if(id===4&&!autumn){
   const g=p.createLinearGradient(.1,-.39,-.12,.38);
   g.addColorStop(0,colors[2]);g.addColorStop(.48,colors[1]);g.addColorStop(.53,'#d6bc33');g.addColorStop(1,colors[0]);
   p.fillStyle=g;p.beginPath();p.moveTo(-.76,0);
   p.bezierCurveTo(-.26,-.58,.38,-.36,1.13,-.11);p.bezierCurveTo(.44,.12,-.07,.65,-.76,0);p.fill();
   line(-1.05,.05,.96,-.09,.024,top+'bb');
   for(let i=0;i<5;i++)for(const side of [-1,1])line(i*.24-.61,0,i*.24-.25,.23*side-.04,.012,colors[0]+'48')
  }else{
   line(-.91,.08,-.15,0,.043,colors[0]);line(-.92,.064,-.14,-.016,.018,colors[2]);
   p.translate(-.19,0);
   for(const j of (autumn?[3,-3,2,-2,1,-1,0]:[2,-2,1,-1,0])){
    const seed=id*33+j*3.3,dist=Math.abs(j);
    const len=(1.29-.048*dist-.072*dist*dist)*(.92+.14*noise(seed));
    const breadth=(autumn?.17:.32)*(1+.16*noise(seed+2));
    p.save();p.rotate((autumn?.66:.89)*j+.11*(noise(seed+1)-.5));p.scale(len,len);
    const curl=(noise(seed+2.2)-.5)*.24;
    const vein=x=>curl*x*x;
    for(const side of [-1,1]){
     let light=side===-1;
     const shade=p.createLinearGradient(.07,0,.93,side*breadth*.72);
     shade.addColorStop(0,colors[0]);shade.addColorStop(.41,colors[1]);shade.addColorStop(.92,light?colors[2]:colors[1]);shade.addColorStop(1,colors[2]);
     p.beginPath();p.moveTo(0,0);
     const reach=x=>side*breadth*(S(x*Math.PI)**.85)*(1.31-.83*x);
     for(let i=1;i<7;i++){
      const f=i/7;
      p.lineTo(f+.032,vein(f)+reach(f)*(1.13+.09*noise(i+seed)));
      p.lineTo(f+.011,vein(f)+reach(f)*.83)
     }
     p.lineTo(1,vein(1));
     p.quadraticCurveTo(.5,-.018*side,0,0);p.fillStyle=shade;p.fill();
     if(!light){p.fillStyle='#32160128';p.fill()}
     for(let i=2;i<6;i++){
      const f=i/7;
      line(f-.19,vein(f-.19),f+.017,vein(f)+reach(f)*.96,.011,top+'4e')
     }
    }
    p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(.5,0,.98,vein(.98));
    p.strokeStyle=top+'80';p.lineWidth=.016;p.stroke();p.restore()
   }
  }
  // Prefilter fine vein details once to avoid shimmering as a blade rotates.
  const filtered=document.createElement('canvas');filtered.width=filtered.height=56;
  const q=filtered.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(pic,0,0,56,56);
  foliage.set(key,filtered);return filtered
 }
 // Use the projected long and short axes of the blade so it can turn edge-on.
 function pose(pic,x,y,r,yaw,pitch,roll,root=false){
  const a=C(yaw),b=S(yaw),u=S(pitch),v=C(pitch),m=C(roll),n=S(roll);
  ctx.save();ctx.transform(a*v,b*v,-b*m-a*u*n,a*m-b*u*n,x,y);
  ctx.drawImage(pic,(root?-.36:-1.263)*r,(root?-1.339:-1.263)*r,2.526*r,2.526*r);ctx.restore()
 }
 function windLeaves(t){
  if(spot===2)return;
  const count=spot?5:3,period=spot?19:24;
  for(let i=0;i<count;i++){
   const clock=t+period*(i+.31+.22*noise(61+i))/count,turn=Math.floor(clock/period);
   const seed=12.04*i+turn*5.473+spot*1.37;
   const fall=3.15+1.69*noise(seed+3),elapsed=clock%period,age=elapsed-fall;
   const baseX=(.195+.191*noise(seed))*W,baseY=(.26+.245*noise(seed+1))*H;
   const r=(spot?12.4:8.6)*F*(.74+.51*noise(seed+2));
   const pic=blade(spot?1+Math.floor(noise(seed+9)*4):4);
   const power=.88+.125*noise(seed+4),w=2.51+1.26*noise(seed+5);
   const phase=seed*.71,twist=S(phase)>.2?1:-1,yaw=phase+.35*S(seed);
   const air=age<0,slide=Math.max(0,age),flight=Math.min(0,age);
   const settle=1-Math.exp(-slide*5.5),flow=slide-.46*(1-Math.exp(-slide/.46));
   // Differentiate the final aerial arc for the small amount of remaining drift.
   const inertia=F*18*w*C(phase)+W*.03;
   const [streamX,streamY]=streamPoint(baseX,baseY,flow*power);
   const x=streamX+flight*W*.03+F*18*(S(flight*w+phase)-S(phase))+
    inertia*.17*(1-Math.exp(-slide/.17))+F*4.5*S(slide*1.02);
   const y=streamY+(air?flight*(baseY+3*r)/fall+F*8*(S(2.3*flight+phase)-S(phase)):
     2.8*F*(S(slide*1.18+phase)-S(phase)));
   if(x< -2*r||x>W+2*r||y< -2*r||y>H+2*r)continue;
   const alpha=Math.min(1,(period-elapsed)*.77,air?1:afloat(x,y));
   if(alpha<.01)continue;
   const spin=yaw+twist*(.97*flight+.52*(S(flight*w+phase)-S(phase))+
     .117*settle+.12*flow+.22*(S(.69*slide+seed)-S(seed)));
   ctx.save();ctx.globalAlpha=alpha;
   if(air){
    const roll=1.21*(S(phase+w*flight)-S(phase))+.17*S(5.61*flight);
    const pitch=.47*S(flight*3.1);
    if(age>-.65){
     ctx.globalAlpha=alpha*.25*(1+age/.65);
     oval(x-4*F,y-age*H*.32+2*F,r*.77,r*.28,'#08170f');ctx.globalAlpha=alpha
    }
    const settling=Math.max(0,1+flight/.37);
    ctx.translate(x,y);ctx.scale(1,1-(.52-.071*S(seed))*settling*settling);
    pose(pic,0,0,r,spin,pitch,roll)
   }else{
    const rippleAge=age/1.48;
    if(rippleAge<1){
     const radius=F*(4+52*Math.sqrt(rippleAge)),[x0,y0]=streamPoint(baseX,baseY,age*.67);
     ctx.globalAlpha=alpha*.51*(1-rippleAge);
     oval(x0,y0,radius,radius*.39,null,'#f9f3bc',F*.89);
     oval(x0,y0+F,radius+F,radius*.39,null,'#09271eaa',F*1.21)
    }
    const tilt=.48+.071*S(slide*3.1+seed)+.18*Math.exp(-slide*4)*S(slide*15);
    ctx.globalAlpha=alpha*.36;
    oval(x-1.4*F,y+2.3*F,r*.94,r*.34,'#061917');
    ctx.globalAlpha=alpha*.19;pose(pic,x-1.3*F,y+3.6*F,r,spin+.04,0,1.25);
    ctx.globalAlpha=alpha*.96;
    ctx.translate(x,y);ctx.scale(1,tilt);ctx.rotate(spin);ctx.drawImage(pic,-1.263*r,-1.263*r,2.526*r,2.526*r);
    ctx.globalAlpha=alpha*.51;
    stroke(-r*.54,.16*r,.33*r,-r*.07,'#fff7b1',.57*F)
   }
   ctx.restore()
  }
 }
 function surface(t){
  ctx.save();const night=spot===2;
  // Carry foam downstream. Concentrate short-lived glints along the reflected light.
  for(let i=0;i<153;i++){
   const seed=i*73.721,v=currents[spot][1],duration=1.12/v;
   const clock=(seed+t*(.895+.124*S(seed)))%duration;
   const [tx,ty]=streamPoint((noise(i*1.72+.78)*1.5-.25)*W,edgeY-.024*fullH,clock);
   const x=tx+F*4*S(clock*1.3+seed),y=ty+F*1.43*C(clock*2.17+seed);
   if(x<0||x>W||y<0||y>H)continue;
   const wet=afloat(x,y)*Math.min(1,clock*1.3,(duration-clock)*1.3);
   if(wet<.09)continue;
   const twinkle=Math.max(0,C(t*(1.95+.73*S(i))+seed))**5;
   const lit=Math.exp(-(((x-highlightX(y))/(.14*W+10))**2));
   ctx.globalAlpha=wet*(.095+twinkle*(.23+lit*.46));
   if(twinkle>.4&&lit>.34){
    const r=(14+12*twinkle)*F;
    ctx.drawImage(beams[spot],x-r*1.46,y-r*.63,r*2.92,r*1.26)
   }
   const w=F*(1.45+twinkle*3.3+lit*1.26);
   stroke(x-w,y,x+w,y-.3*F,night?'#d6f7ff':'#fffbd9',F*(.82+.55*twinkle),x+.31*w,y+F);
   if(i%3===0)oval(x+w*1.9,y+2*F,.89*F,.73*F,'#f3fdf5');
   if(i%5===1){
    // Tiny bubbles travel in loose groups behind the fleck.
    const [px,py]=streamPoint(x,y,-.38);
    for(let j=1;j<6;j++){
     const u=noise(i+j*.73),v=noise(i-j*.28);
     ctx.globalAlpha=wet*(.11+.25*u)*(.68+.32*S(t+j+seed));
     oval(x+(px-x)*u+F*6*(v-.5),y+(py-y)*u+F*2*C(t+j),(.65+v)*F,(.43+v*.5)*F,'#edfdf6')
    }
   }
  }
  ctx.restore();windLeaves(t);
  // A soft ring where a drop leaves the canopy or a fish brushes the surface.
  for(let i=0;i<3;i++){
   const cycle=8.7+i*2.2,clock=t+i*3.77,dt=clock%cycle;
   if(dt>1.84)continue;
   const seed=Math.floor(clock/cycle)*11.61+i*7.3+spot*.83;
   const [x,y]=streamPoint((.49+.326*S(seed+2))*W,(.45+.21*C(seed*1.38))*H,dt*.78);
   const fade=afloat(x,y)*Math.min(1,dt*6)*(1-dt/1.84);
   if(fade<.025)continue;
   ctx.save();
   for(let j=0;j<2;j++){
    const r=F*(2+43*(dt-.22*j));if(r<2)continue;
    ctx.globalAlpha=fade*(j?.34:.55);
    oval(x,y,r,r*.36,null,spot===2?'#c3e6fa':'#e5f5db',1.07*F);
    oval(x,y+F,r+F,r*.36,null,'#071f248a',1.14*F)
   }
   ctx.restore()
  }
 }
 function motes(t){
  ctx.save();ctx.globalCompositeOperation='lighter';
  const night=spot===2;
  for(let i=0;i<(night?22:30);i++){
   const a=i*12.187,far=(i%7)/7,h=.5+.5*C(a*4.2),phase=t*(.66+.4*far)+a;
   const x=W*(.51+.52*S(a*2.37)+.025*S(phase*.8)+.026*C(a+t*.39)),y=H*(.07+h*.63)+F*(14*C(phase*.86)+6*S(phase*1.47));
   const alpha=Math.max(0,S(phase*1.51))**2*(night?.88:.63);
   if(alpha<.05||x<0||x>W||y<0)continue;
   const r=F*(6+far*13)*(night?1.25:.86);
   ctx.globalAlpha=alpha;
   ctx.drawImage(beams[night?3:spot],x-r,y-r,2*r,2*r);
   oval(x,y,r*.073,r*.079,night?'#e4ffc2':'#ffefd2')
  }
  ctx.restore()
 }
 // A small collection of branches rooted in the existing canopy. Sub-stems
 // follow the parent tangent, then bend under the weight of the leaf.
 function canopy(t){
  const pine=spot===2;
  const rock=spot===1;
  const narrow=W/fullW<.54;
  const s=Math.min(1.8,Math.max(.62,fullH/612));
  // root in scene space, projected length, drop, foliage size and branch phase
  const twigs=pine?[[.818,.135,106,26,.83,4],[.913,.167,86,40,.76,6]]:
   rock?[[.091,.121,93,64,1.2,4],[.157,.05,96,61,1.05,6],[.043,.156,55,83,.91,1]]:
   [[.189,.159,110,56,1.03,1],[.111,.128,64,60,.91,6],[.068,.061,70,48,.85,2],[.316,.003,85,27,.82,5]];
  if(narrow){
   const root=.5-(pine?-.51:.51)*W/fullW;
   twigs.push([root,.5-.456*H/fullH,103,70,.91,7],[root,.5-.504*H/fullH,76,98,1.05,3.4])
  }
  for(const [rx,ry,len,drop,scale,seed] of twigs){
   const left=edgeX+rx*fullW,top=edgeY+ry*fullH;
   if(left< -len*s*1.5||left>W+len*s*1.5||top< -drop*s*1.8)continue;
   ctx.save();ctx.translate(left,top);ctx.scale(pine?-s:s,s);
   const wind=(u,lag)=>breeze(t-.38*u-lag+.033*len)*(.36+.64*u)+.13*S(t*3.4+seed+u);
   const bark=pine?'#09151b':rock?'#4a1d0d':'#31331c';
   const tip=len+4.2*wind(1,0),height=drop+5.7*wind(1,.14);
   const mx=len*(.52+.11*S(seed))+wind(.5,0),my=.21*drop+wind(.45,0)*1.26;
   stroke(0,0,tip,height,bark,1.18,mx,my);
   stroke(0,-.7,tip,height-.2,pine?'#66879470':'#e7c15a70',.48,mx,my-.7);
   for(let j=0;j<5;j++){
    const key=seed*4.23+j,u=j===4?1:.14+j*.193+noise(key)*.121,z=1-u;
    const x=2*u*z*mx+u*u*tip,y=2*u*z*my+u*u*height;
    const dir=j===4?.59:j%2?-.47:1.1,flex=wind(u,.18);
    const a=dir+.39*noise(key+.78)+.093*flex,r=6+noise(key+.2)*19;
    const ax=x+r*C(a),ay=y+r*S(a);
    stroke(x,y,ax,ay,bark,.77,(x+ax)/2,(y+ay)/2-3);
    if(pine){
     for(let q=0;q<23;q++){
      const phi=a+(noise(key*13+q)-.5)*2.58+.05*flex;
      const extent=9+noise(q*6+key)*19;
      stroke(ax,ay,ax+C(phi)*extent,ay+S(phi)*extent,q%4?'#0b2827cd':'#5f8b7da6',.69,
        ax+C(phi)*extent*.52,ay+S(phi)*extent*.5-1.3)
     }
    }else{
     for(let l=0;l<(j%2?3:2);l++){
      const h=key+l*37.04,lag=wind(u,.22+noise(h)*.29);
      const angle=a+(l===0?-.62:l===1?.51:1.63)+.64*(noise(h)-.5)+.126*lag;
      const r=(12+10*noise(h+4.4))*scale*(1-.14*u),pitch=.61*(noise(h*1.92)-.5)+.18*lag;
      const roll=.51+.67*noise(h+.13)+.21*lag+.092*S(2.73*t+h);
      const id=(j+l+Math.floor(seed))%4;
      pose(blade(id),ax,ay,r,angle,pitch,roll,true)
     }
    }
   }
   ctx.restore()
  }
 }
 // Flexible tapered grasses bend from anchored roots, with a lag at their tips.
 function bankWind(t){
  const gust=breeze(t),edge=Math.min(W*.24,166*F),k=F*(W/H<.9?.81:1);
  ctx.save();
  const greens=spot===2?['#102527','#1b3c39','#457165','#93b4a8']:spot===1?['#362406','#7a5217','#cea249','#ffe3a3']:['#202d08','#49661d','#89aa35','#ecf9a2'];
  for(let i=0;i<28;i++){
   const ph=i*7.421,root=i<21?edge*.12:edge*.73,d=i<21?1:.52;
   const x=root+edge*.13*C(ph*3.3),y=H+7*k;
   const height=(70+42*(1+S(ph*1.46)))*k*d;
   const curl=(.49+.72*C(ph*2.31))*height;
   const tipX=x+curl+height*(.119*gust+.041*S(ph+2.4*t));
   const tipY=y-height+Math.abs(curl)*.51+gust*curl*.114;
   const bendX=x+curl*.39+height*.038*breeze(t+.23),bendY=y-height*.89;
   const w=(1.1+1.6*(1+C(ph)))*k;
   const g=grad(x,y,tipX,tipY,[greens[0],greens[1],greens[i%3===0?3:2]]);
   ctx.globalAlpha=.91;
   ctx.beginPath();ctx.moveTo(x-w,y);ctx.bezierCurveTo(x+curl*.06-w,y-height*.32,bendX-w,bendY,tipX,tipY);
   ctx.bezierCurveTo(bendX+w,bendY,x+curl*.06+w,y-height*.32,x+w,y);ctx.fillStyle=g;ctx.fill();
   if(i%6===0){
    ctx.globalAlpha=.68;
    const a=Math.atan2(tipY-bendY,tipX-bendX);
    ctx.save();ctx.translate(tipX,tipY);ctx.rotate(a);
    stroke(-.8,0,28*k,-2*k,greens[3],.66*k,12*k,-3*k);
    for(let j=0;j<9;j++){
     const sign=j%2?1:-1;
     oval((6+2.44*j)*k,(-1.6+sign*2)*k,(5.4-j*.21)*k,1.09*k,greens[i%4===0?3:2],null,0,.43*sign)
    }
    ctx.restore()
   }
  }
  ctx.restore()
 }
 // Hardware-independent flow. Reuse the same wave atlas and shore mask, with
 // an anchored reflection behind travelling light and shadow tiles.
 let flat=null;
 function canvasWater(t){
  if(!current.complete||!current.naturalWidth)return;
  if(!flat){
   const tile=document.createElement('canvas');tile.width=tile.height=256;
   const paint=tile.getContext('2d'),rgba=paint.createImageData(256,256);
   for(let i=0;i<atlas.length;i+=4){
    const slope=atlas[i+1]-128,focus=atlas[i+3]/255;
    rgba.data[i]=slope>0?191:2;rgba.data[i+1]=slope>0?234:18;rgba.data[i+2]=slope>0?237:32;
    rgba.data[i+3]=Math.min(128,Math.abs(slope)*.42+Math.max(slope-62,0)*1.17+focus*11)
   }
   paint.putImageData(rgba,0,0);
   const temp=document.createElement('canvas');temp.width=1000;temp.height=563;
   flat={temp,paint:temp.getContext('2d'),tile}
  }
  const {temp,paint:c,tile}=flat,[vx,vy]=currents[spot];
  // Hold the small original leaf silhouettes still on the low-power renderer.
  if(flat.spot!==spot){
   flat.spot=spot;
   const m=document.createElement('canvas');m.width=734;m.height=414;
   const mc=m.getContext('2d');mc.drawImage(masks[spot],0,0);
   mc.globalCompositeOperation='destination-out';mc.shadowColor='#000';mc.shadowBlur=12;
   const islands=spot===0?[[245,290,13],[561,208,11]]:spot===1?[[611,358,20],[681,310,19],[723,284,19]]:[];
   for(const [x,y,r] of islands){mc.beginPath();mc.arc(x,y,r,0,TAU);mc.fill()}
   flat.mask=m
  }
  ctx.drawImage(current,edgeX,edgeY,fullW,fullH);
  c.clearRect(0,0,1000,563);
  c.drawImage(current,0,0,1000,563);
  for(let i=0;i<2;i++){
   c.globalAlpha=i?.47:.87;
   const w=i?365:712,h=i?96:201;
   const x0=(((t*vx*1000*W/fullW*(i?1.05:.98))%w)+w)%w-w,y0=(t*vy*563*(i?.92:1.02))%h-h;
   for(let y=y0;y<563;y+=h)for(let x=x0;x<1000;x+=w)c.drawImage(tile,x,y,w+.32,h+.32)
  }
  c.globalCompositeOperation='lighter';
  const light=(highlightX(.31*H)-edgeX)*1000/fullW;
  for(let j=0;j<95;j++){
   const y=8+((4.74*j+t*vy*563)%545);
   const x=light+C(j*4.6)*(12+y*.18)+S(t*1.02+j)*6;
   const f=Math.max(0,C(t*3.1+j*14.243))**3;
   if(f<.03)continue;
   c.globalAlpha=f*.92;c.drawImage(beams[spot],x-32,y-8,64,16);
   c.fillStyle=spot===2?'#b8e3ff':'#ffe39f';c.fillRect(x-6*f,y,12*f,1.38)
  }
  c.globalAlpha=.36+.13*S(t*.91);c.drawImage(beams[spot],light-315,-330,630,840);
  c.globalCompositeOperation='destination-in';c.globalAlpha=1;c.drawImage(flat.mask,0,0,1000,563);
  c.globalCompositeOperation='source-over';ctx.drawImage(temp,edgeX,edgeY,fullW,fullH)
 }
 function glow(x,y,g,age,bite){
  const color=g.glow,level=g.tier,elapsed=now-g.hook;
  const strength=bite?1:.55+.24*(g.surge||0);
  const scale=F*(1+.08*level),pulse=reduce?1:.92+.08*C(elapsed*9);
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale*.56);ctx.globalCompositeOperation=g.fish.secret?'source-over':'lighter';
  ctx.globalAlpha=strength*pulse;
  let radiance=ctx.createRadialGradient(0,0,0,0,0,111);
  radiance.addColorStop(0,color+'ee');radiance.addColorStop(.22,color+'99');radiance.addColorStop(.54,color+'39');radiance.addColorStop(1,color+'00');
  oval(0,0,111,111,radiance);
  ctx.shadowColor=color;ctx.shadowBlur=10*scale;
  for(let i=0;i<3;i++){
   let p=reduce?.2+i*.24:(elapsed*.96+i/3)%1;
   ctx.globalAlpha=(1-p)*strength*.88;
   oval(0,0,19+p*80,19+p*80,null,color,2.3-p);
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=strength;
  ctx.shadowBlur=0;
  if(bite){
   const left=Math.max(0,1-age/g.hookTime);
   oval(0,0,51,51,null,'#122a2de0',6);
   ctx.beginPath();ctx.arc(0,0,51,-Math.PI/2,TAU*left-Math.PI/2);
   ctx.lineWidth=3.7;ctx.strokeStyle=color;ctx.stroke()
  }
  if(!reduce)for(let i=0;i<11+level*4;i++){
   let p=(elapsed*(.68+.17*C(i))+i*.353)%1;
   let a=i*2.399+elapsed*.47,b=34+39*p;
   ctx.globalAlpha=strength*S(p*Math.PI);
   oval(C(a)*b,S(a)*b-86*p,1.72,3.2,color,'#ffffff88',.68)
  }
  ctx.restore()
 }
 function shellShadow(x,y,len,kind,age,fade){
  ctx.save();ctx.translate(x,y);ctx.scale(len/90,len/120);ctx.rotate(.21*S(3*age));
  ctx.globalAlpha=fade*.36;ctx.fillStyle='#031810';
  if(kind===2){
   oval(0,0,22,15,'#031810');
   for(let k of [-1,1]){
    for(let j=0;j<4;j++)stroke(12*k,j*4-7,(34+S(age*7+j)*3)*k,j*9-5,'#031810',2.4,k*33,j*5-13);
    stroke(15*k,-7,26*k,-25,'#031810',5,32*k,-13);oval(k*23,-24,9,5,'#031810')
   }
  }else{
   oval(-4,0,24,8,'#031810');for(let i=0;i<6;i++)oval(16+i*4,i*i*.47,7-i*.5,6-i*.51,'#031810');
   for(let k of [-1,1])stroke(-19,0,-48,k*14,'#031810',1.3,-39,-k*5);
   oval(42,14,8,6,'#031810')
  }
  ctx.restore()
 }
 function draw(t,g){
  now=t;
  const st=g.phase,age=t-g.start,cast=st==='cast'?S(Math.PI*Math.min(1,age/.68)):0;
  const hooked=st==='fight',nibble=st==='bite',caught=st==='land',wait=st==='wait';
  const pull=hooked?g.progress:caught?1:0;
  let dip=nibble?.7+.26*S(t*19):hooked?.53+.35*S(t*12):wait&&age>g.delay-.56?.17+.14*S(t*29):0;
  const breezeTime=reduce?t*.21:t, bob=breezeTime*(spot===1?2.75:spot===2?2.46:2.18);
  const flowSide=spot===2?-1:1;
  let x=g.x*W+F*(flowSide*4.5*S(bob*.53)+2.6*breeze(breezeTime));
  let y=g.y*H+F*(S(bob)*2.37+S(bob*1.68)*1.32);
  if(hooked){x+=S(age*(4.1+.62*g.tier))*F*(46+12*g.tier+26*(g.surge||0))*(1-pull);y+=Math.min(.085,Math.max(0,Math.min(.73,1-132/H)-g.y))*H*pull+F*S(age*6)*8}
  let wave=bursts[bursts.length-1],elapsed=wave?t-wave.t:2;
  adapt(t-old);old=t;
  let rendered=false;
  if(sea){
   try{rendered=sea(current,breezeTime,spot,x/W,y/H,elapsed,Math.max(0,1-elapsed*.79))}
   catch{layer.hidden=true;sea=null}
  }
  ctx.clearRect(0,0,W,H);
  if(!rendered)canvasWater(breezeTime);
  if(!reduce){
   for(let i=0;i<5;i++){
    const a=t*(.105+i*.008)+i*2.4+spot*.73,b=a*1.33+.66*i+1.1;
    const xx=(.49+(.31+.057*S(i*7.64))*C(a))*W,yy=(.49+.226*S(b))*H;
    const alpha=afloat(xx,yy)*(.145+.092*S(2.73*a+i));
    if(alpha>.018)shadow(xx,yy,(59+i*10)*F,Math.atan2(.30*H*C(b),-.32*W*S(a)),t*(3.4+.21*i)+i,alpha)
   }
   surface(t);motes(t)
  }
  bankWind(breezeTime);canopy(breezeTime);
  if(wait||nibble||hooked){
   let v=wait?Math.min(1,age/g.delay):1;
   let a=hooked?age*5:2.88;
   let length=(g.fish?Math.min(217,84+g.fish.cm*.95):125)*F;
   let dist=(1-v)*W*.24+length*.38;
   if(g.kind) shellShadow(x+(1-v)*W*.18,y+10*F,(75+Math.min(g.fish.cm,45))*F,g.kind,t,v);
   else shadow(x-C(a)*dist,y-S(a)*dist*.74+13*F,length,a,t*(hooked?16:6),.46*v)
  }
  if(cast<.08&&!caught){
   for(let i=0;i<3;i++){
    let z=(t*.54+i/3)%1;
    const [cx,cy]=streamPoint(x,y,z*.41);
    ripple(cx,cy,(18+z*94)*F,.54*(1-z)**1.18,i*.09)
   }
   if(nibble||hooked)ripple(x,y,(18+(t*2.65%1)*64)*F,.86*(1-t*2.65%1),0)
  }
  if((nibble||hooked)&&g.glow)glow(x,y,g,age,nibble);
  let X=x+cast*F*51,Y=y-cast*H*.29;
  const tilt=flowSide*(.065*S(bob-.53)+.057*S(bob*.52)-.037)+dip*.57;
  const f=caught?Math.min(1,age/.66):0,sz=F*(116+156*f),angle=.78-.54*f+.11*S(f*8);
  const fishX=x+35*F*f,fishY=y+H*.09-H*.31*S(f*2.32);
  const hookX=caught?fishX-.46*sz*C(angle):X+F*56*S(tilt);
  const hookY=caught?fishY-.46*sz*S(angle):Y+F*(dip*31-56*C(tilt));
  rod(X,Y,cast,pull,hooked?g.tension:0,t,hookX,hookY);
  if(!caught)bobber(X,Y,dip,tilt,F);
  waterFX(x,y);
  if(signal.hidden===nibble)signal.hidden=!nibble;
  if(nibble)signal.style.transform='translate3d('+x+'px,'+(y-51*F)+'px,0) translate(-50%,-100%)';
  if(caught&&g.fish.secret){
   glow(x,y,g,age,false);
   ctx.save();ctx.translate(hookX,hookY);
   let radius=F*(14+f*50),halo=ctx.createRadialGradient(0,0,0,0,0,radius);
   halo.addColorStop(0,'#fff4d9');halo.addColorStop(.2,'#ff5c51');halo.addColorStop(1,'#ff142500');
   oval(0,0,radius,radius,halo);ctx.restore()
  }else if(caught){
   ctx.save();ctx.translate(fishX,fishY);ctx.rotate(angle);
   drawSpecies(ctx,g.fish.id,-sz/2,-sz*.281,sz,sz*.562);ctx.restore()
  }
 }
 return {draw,splash,place}
}
