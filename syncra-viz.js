/* SYNCRA Visuals: 10 rhythm animations, per device, on/off. Load after syncra-plus.js. */
(()=>{
Object.assign(D.ms,{vis:"Animasi",taken:"Nama ini sedang digunakan dalam stesen. Sila pilih nama lain."});
Object.assign(D.en,{vis:"Animation",taken:"That name is already in use in this station. Choose another."});
const st=document.createElement("style");st.textContent=`
.vzp{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.3,1,.5,1)}.vzp.open{grid-template-rows:1fr}.vzi{overflow:hidden;min-height:0}
.vzp canvas{display:block;width:100%;aspect-ratio:16/9;margin-top:12px;border-radius:22px;background:#07060f;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 10px 30px rgba(0,0,0,.25);cursor:pointer}
.vzp canvas:fullscreen{width:100vw;height:100vh;aspect-ratio:auto;border-radius:0;margin:0}
.vzp canvas:-webkit-full-screen{width:100vw;height:100vh;aspect-ratio:auto;border-radius:0;margin:0}
`;document.head.append(st);

let lF=0,dpS=1,ema=16.7,okN=0,on=0,sel=0,vA,fD,tD,W=0,H=0,dp=1,raf=0,T=0,lastP=0,fr=0,bt=0,avg=0,lastB=0;
const lv={bass:0,mid:0,hi:0},sm={},rg=[],pt=[];
let P=["#7b5cff","#4f8cff","#c77dff","#5ee7ff"];
const bk=Array.from({length:22},()=>({a:Math.random()*6,s:.2+Math.random()*.4}));
let tp=0,cv,g;

/* log-spaced, smoothed frequency bands 0..1 */
function bn(n){const o=sm[n]||(sm[n]=new Float32Array(n)),e=i=>2+358*Math.pow(i/n,2.2);
 for(let i=0;i<n;i++){const a=e(i)|0,z=Math.max(a+1,e(i+1)|0);let s=0;for(let j=a;j<z;j++)s+=fD[j];
  const v=Math.min(1,Math.pow(s/(z-a)/255,1.5)*1.3*(1+i/n*.8));o[i]=Math.max(v,o[i]*.86)}return o}
const rr=(x,y,w,h,r)=>g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);
const lin=(x,y,x2,y2,a,b)=>{const q=g.createLinearGradient(x,y,x2,y2);q.addColorStop(0,a);q.addColorStop(1,b);return q};

let clr=1,vrot=0,mr=0,gr=0,tacc=0;const pk=new Float32Array(32),TH=[],gal=Array.from({length:420},(_,i)=>{const arm=i%3,r=Math.pow(Math.random(),.7);return{r,a:r*7+arm*2.094+Math.random()*.5,arm,s:.2+Math.random()*.8}}),bld=Array.from({length:22},(_,i)=>({w:.03+Math.random()*.035,hh:.35+Math.random()*.4,c:i%4}));
/* each: [draw, additive, trail-fade] */
const A=[
/* Peaks */[()=>{const n=32,b=bn(n),w=W/n,r=Math.min(w*.3,9*dp),base=H*.78,mx=H*.66;
 for(let i=0;i<n;i++){const c=(i*4/n)|0,h=Math.max(r*2,b[i]*mx),x=i*w+w*.18,bw=w*.64;pk[i]=Math.max(b[i]*mx,pk[i]-.9*dp);
  g.fillStyle=lin(0,base,0,base-mx,P[c],P[(c+1)%4]);g.beginPath();rr(x,base-h,bw,h,r);g.fill();
  g.globalAlpha=.18;g.fillStyle=P[c];g.beginPath();rr(x,base+4*dp,bw,h*.45,r);g.fill();g.globalAlpha=1;
  g.fillStyle="#fff";g.beginPath();rr(x,base-pk[i]-r*2.4,bw,r*.9,r*.45);g.fill()}},0,0],
/* Vinyl */[()=>{const cx=W/2,cy=H/2,R=H*.43,b=bn(48);vrot+=.012+lv.bass*.04;
 g.fillStyle="#0c0a17";g.beginPath();g.arc(cx,cy,R*(1+lv.bass*.035),0,7);g.fill();
 g.lineWidth=dp;for(let i=0;i<18;i++){const k=b[(i*5)%48],r=R*(.36+i*.034);g.strokeStyle=P[i%4];g.globalAlpha=.1+k*.6;g.beginPath();g.arc(cx,cy,r+k*5*dp,0,7);g.stroke()}
 g.save();g.translate(cx,cy);g.rotate(vrot);
 for(let s=0;s<2;s++){g.rotate(s?Math.PI:0);g.globalAlpha=.16;g.fillStyle=lin(0,0,R,0,"rgba(255,255,255,0)","#fff");g.beginPath();g.moveTo(0,0);g.arc(0,0,R,-.3,.3);g.closePath();g.fill()}
 g.globalAlpha=1;g.fillStyle=lin(-R*.3,-R*.3,R*.3,R*.3,P[0],P[2]);g.beginPath();g.arc(0,0,R*.3*(1+lv.bass*.07),0,7);g.fill();
 g.strokeStyle="rgba(255,255,255,.85)";g.lineWidth=3*dp;g.lineCap="round";g.beginPath();g.moveTo(R*.1,0);g.lineTo(R*.25,0);g.stroke();
 g.fillStyle="#07060f";g.beginPath();g.arc(0,0,R*.035,0,7);g.fill();g.restore();g.globalAlpha=1},0,0],
/* Terrain */[()=>{const hz=H*.4,cols=26,N=16,b=bn(cols),now=performance.now();
 if(now-tacc>85){tacc=now;TH.unshift(Float32Array.from(b));if(TH.length>N)TH.pop()}
 g.fillStyle=lin(0,hz-H*.3,0,hz,P[0],P[2]);g.beginPath();g.arc(W/2,hz-H*.02,H*(.17+lv.bass*.03),Math.PI,0);g.fill();
 g.fillStyle="#07060f";for(let i=0;i<5;i++)g.fillRect(W*.3,hz-H*.02-i*H*.028,W*.4,H*(.004+i*.0035));
 for(let k=0;k<TH.length;k++){const pz=Math.pow((k+1)/N,1.7),y0=hz+(H-hz)*pz,sc=(.18+pz*1.25)*1.5,row=TH[k];
  g.beginPath();for(let j=0;j<cols;j++){const x=W/2+(j/(cols-1)-.5)*W*sc,y=y0-row[j]*H*.34*pz;j?g.lineTo(x,y):g.moveTo(x,y)}
  g.lineTo(W/2+W*sc/2,H);g.lineTo(W/2-W*sc/2,H);g.closePath();g.fillStyle="#07060f";g.fill();
  g.strokeStyle=P[k%4];g.lineWidth=(1+pz*2.4)*dp;g.globalAlpha=.35+pz*.65;g.stroke()}g.globalAlpha=1},0,0],
/* Aurora */[()=>{for(let k=0;k<5;k++){g.beginPath();g.moveTo(0,H);for(let i=0;i<=48;i++){const x=i/48*W,y=H*(.66-.07*k)-Math.sin(x/W*5+T*(.6+k*.25)+k*2)*H*(.05+lv.bass*.17)-Math.sin(x/W*9-T*.8+k)*H*.03*(1+lv.mid*3)-Math.sin(x/W*17+T*1.7)*H*.015*lv.hi*3;g.lineTo(x,y)}
 g.lineTo(W,H);g.closePath();const q=g.createLinearGradient(0,H*.15,0,H);q.addColorStop(0,P[k%4]);q.addColorStop(1,"transparent");g.globalAlpha=.55;g.fillStyle=q;g.fill()}g.globalAlpha=1},1,0],
/* Ripples */[()=>{const cx=W/2,cy=H/2;if(bt)rg.push({x:cx,y:cy,r:H*.05,c:rg.length%4,m:W*.55,w:4});if(lv.hi>.3&&Math.random()<.12)rg.push({x:Math.random()*W,y:Math.random()*H,r:2,c:Math.random()*4|0,m:H*.3,w:2});
 for(let i=rg.length-1;i>=0;i--){const o=rg[i];o.r+=(1.5+lv.bass*5)*dp*(o.w>3?1:.5);const a=1-o.r/o.m;if(a<=0){rg.splice(i,1);continue}g.globalAlpha=a;g.lineWidth=o.w*dp;g.strokeStyle=P[o.c];g.beginPath();g.arc(o.x,o.y,o.r,0,7);g.stroke()}
 g.fillStyle=P[1];g.globalAlpha=.25;g.beginPath();g.arc(cx,cy,H*(.12+lv.bass*.1),0,7);g.fill();g.globalAlpha=1;g.beginPath();g.arc(cx,cy,H*(.07+lv.bass*.07),0,7);g.fill()},1,.3],
/* Halo */[()=>{const n=72,b=bn(36),cx=W/2,cy=H/2,r0=H*(.2+lv.bass*.04);g.lineCap="round";
 for(let s=0;s<2;s++){g.lineWidth=(s?2.2:3.6)*dp;for(let i=0;i<n;i++){const a=i/n*6.283+T*(s?-.2:.15),v=b[i<n/2?i:n-1-i]*(s?.6:1),l=2*dp+v*H*.27,r1=s?r0*.88:r0,r2=s?r1-l*.6:r1+l;g.strokeStyle=P[(((i*4/n)|0)+s*2)%4];g.beginPath();g.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);g.stroke()}}
 const q=g.createRadialGradient(cx,cy,0,cx,cy,r0*.8);q.addColorStop(0,P[1]);q.addColorStop(1,"transparent");g.globalAlpha=.25+lv.bass*.6;g.fillStyle=q;g.beginPath();g.arc(cx,cy,r0*.8,0,7);g.fill();g.globalAlpha=1},1,.35],
/* Galaxy */[()=>{const cx=W/2,cy=H/2,R=Math.min(W*.46,H*.95);gr+=.0035+lv.bass*.02;
 for(const s of gal){const a=s.a+gr*(1.5-s.r),x=cx+Math.cos(a)*s.r*R,y=cy+Math.sin(a)*s.r*R*.5;g.globalAlpha=.35+s.s*.65;g.fillStyle=P[s.arm];g.beginPath();g.arc(x,y,(.7+s.s*1.5+lv.hi*2.2)*dp,0,7);g.fill()}
 const rr2=H*(.14+lv.bass*.16),q=g.createRadialGradient(cx,cy,0,cx,cy,rr2);q.addColorStop(0,"#fff");q.addColorStop(.3,P[0]);q.addColorStop(1,"transparent");g.globalAlpha=.9;g.fillStyle=q;g.beginPath();g.arc(cx,cy,rr2,0,7);g.fill();g.globalAlpha=1},1,.22],
/* Mandala */[()=>{const cx=W/2,cy=H/2,b=bn(24);mr+=.003+lv.mid*.01;g.lineWidth=2*dp;
 for(let k=0;k<3;k++){const n=12+k*4,r0=H*(.06+k*.07),L2=H*(.14+k*.07);for(let i=0;i<n;i++){const a=i/n*6.283+mr*(k%2?-1:1)*(1+k*.4),v=b[(i*2+k*5)%24],l=L2*(.4+v*1.1),w=.22-k*.03,c=Math.cos(a),s=Math.sin(a);
  g.beginPath();g.moveTo(cx+c*r0,cy+s*r0);g.quadraticCurveTo(cx+Math.cos(a-w)*(r0+l*.6),cy+Math.sin(a-w)*(r0+l*.6),cx+c*(r0+l),cy+s*(r0+l));g.quadraticCurveTo(cx+Math.cos(a+w)*(r0+l*.6),cy+Math.sin(a+w)*(r0+l*.6),cx+c*r0,cy+s*r0);
  g.fillStyle=g.strokeStyle=P[(i+k)%4];g.globalAlpha=.16+v*.3;g.fill();g.globalAlpha=.8;g.stroke()}}
 g.globalAlpha=1;g.fillStyle="#fff";g.beginPath();g.arc(cx,cy,H*(.02+lv.bass*.03),0,7);g.fill()},1,0],
/* Skyline */[()=>{const b=bn(22),gnd=H*.92;let x=0;
 g.fillStyle=lin(0,0,0,H*.4,P[2],P[0]);g.globalAlpha=.9;g.beginPath();g.arc(W*.82,H*.2,H*(.07+lv.bass*.02),0,7);g.fill();g.globalAlpha=1;
 bld.forEach((o,i)=>{const w=o.w*W*1.15,h=(o.hh*.5+b[i]*.55)*H*.78,y=gnd-h;
  g.fillStyle="#120f24";g.fillRect(x,y,w-2*dp,h);g.fillStyle=P[o.c];g.fillRect(x,y,w-2*dp,3*dp);
  const cols=Math.max(2,w/(9*dp)|0),rows=h/(11*dp)|0;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(((i*7+r*3+c*5+(T*2|0))%5<2)&&(r/rows<b[i]*1.4+.15)){g.fillStyle=P[(r+c)%4];g.globalAlpha=.8;g.fillRect(x+3*dp+c*(w-6*dp)/cols,y+8*dp+r*11*dp,3.5*dp,5*dp)}}
  g.globalAlpha=1;x+=w})},0,0],
/* Scope */[()=>{const n=tD.length-40,cx=W/2,cy=H/2,s=H*.42;g.lineWidth=2*dp;g.lineJoin="round";
 for(let k=0;k<3;k++){const d=8+k*14;g.beginPath();for(let i=0;i<n;i+=2){const x=(tD[i]-128)/128,y=(tD[i+d]-128)/128,px=cx+(x+y*.2)*s*1.4,py=cy+(y-x*.2)*s;i?g.lineTo(px,py):g.moveTo(px,py)}g.strokeStyle=P[k];g.globalAlpha=.9;g.stroke()}g.globalAlpha=1},1,.22]
];

function draw(){T=performance.now()/1000;
 dp=Math.max(.6,Math.min(2,devicePixelRatio||1)*dpS);const w=cv.clientWidth*dp|0,h=cv.clientHeight*dp|0;if(w!=W||h!=H){W=cv.width=w;H=cv.height=h}
 vA.getByteFrequencyData(fD);vA.getByteTimeDomainData(tD);
 const m=(a,z)=>{let s=0;for(let i=a;i<z;i++)s+=fD[i];return s/(z-a)/255};
 lv.bass=Math.max(m(1,6),lv.bass*.88);lv.mid=Math.max(m(6,60)*1.6,lv.mid*.88);lv.hi=Math.max(m(60,300)*2.5,lv.hi*.88);
 avg=avg*.95+lv.bass*.05;bt=lv.bass>avg*1.35+.05&&lv.bass>.3&&T-lastB>.22;if(bt)lastB=T;
 if(!(fr++%20)){const c=$$("#bg i").map(e=>getComputedStyle(e).getPropertyValue("--c").trim()).filter(Boolean);if(c.length==4)P=c}
 const a=A[sel];g.globalCompositeOperation="source-over";g.globalAlpha=1;g.fillStyle=clr||!a[2]?"#07060f":"rgba(7,6,15,"+a[2]+")";g.fillRect(0,0,W,H);clr=0;g.globalCompositeOperation=a[1]?"lighter":"source-over";a[0]();g.globalCompositeOperation="source-over"}
function loop(){raf=0;if(!on||document.hidden)return;
 if(!cv.offsetWidth){setTimeout(()=>{if(on&&!raf)raf=requestAnimationFrame(loop)},400);return}
 const now=performance.now();if(now-lF<15){raf=requestAnimationFrame(loop);return}   /* cap at 60 fps on 120/144 Hz screens */
 const dt=now-lF;lF=now;if(!au.paused)lastP=now;
 if(dt<100){ema=ema*.9+dt*.1;   /* keep 60 fps: lower the canvas resolution if frames get late, raise it again when there is headroom */
  if(ema>19.5&&dpS>.4){dpS=Math.max(.4,dpS-.1);ema=16.7;okN=0}else if(ema<17.6&&dpS<1&&++okN>150){dpS=Math.min(1,dpS+.1);okN=0}}
 draw();
 if(performance.now()-lastP<2500)raf=requestAnimationFrame(loop)}
const kick=()=>{lastP=performance.now();if(on&&vA&&!raf)raf=requestAnimationFrame(loop)};
au.addEventListener("play",kick);document.addEventListener("fullscreenchange",kick);document.addEventListener("webkitfullscreenchange",kick);document.addEventListener("visibilitychange",kick);

/* ---------- UI ---------- */
const row=mk("div","fxr"),pn=mk("div","vzp");
row.innerHTML='<button class="fxb" id="vb" aria-pressed="false"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M3 12h2v0zm2-3h2v6H5zm4-5h2v16H9zm4 4h2v8h-2zm4-2h2v12h-2z"/></svg><span data-i="vis"></span></button><button class="fxb" id="fsb" disabled aria-label="Fullscreen" style="flex:none;width:54px"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>';
pn.innerHTML='<div class="vzi"><canvas id="vc"></canvas></div>';
($("#kp")||$("#vol").closest(".row")).after(row,pn);
cv=$("#vc");g=cv.getContext("2d",{alpha:false});dp=Math.min(2,devicePixelRatio||1);
function pick(i){sel=(i+A.length)%A.length;clr=1;rg.length=pt.length=TH.length=0;if(on&&!raf)raf=requestAnimationFrame(loop)}
cv.onclick=()=>pick(sel+1);
{const dk=matchMedia("(min-width:960px)"),mark=mk("span");mark.hidden=true;pn.before(mark);
 const place=()=>{if(dk.matches)$("#np").prepend(pn);else mark.after(pn)};place();dk.addEventListener("change",place)}
$("#fsb").onclick=()=>{try{(cv.requestFullscreen||cv.webkitRequestFullscreen).call(cv)}catch(e){}};
$("#vb").onclick=()=>{on=on?0:1;
 if(on){try{eqInit();if(!vA){vA=ctx.createAnalyser();vA.fftSize=1024;vA.smoothingTimeConstant=.78;an.connect(vA);const z=ctx.createGain();z.gain.value=0;vA.connect(z);z.connect(ctx.destination);fD=new Uint8Array(vA.frequencyBinCount);tD=new Uint8Array(vA.fftSize)}}catch(e){on=0;toast(t("unsup"))}}
 $("#vb").classList.toggle("on",!!on);$("#vb").setAttribute("aria-pressed",!!on);pn.classList.toggle("open",!!on);$("#fsb").disabled=!on;if(on){lastP=performance.now();raf=requestAnimationFrame(loop)}};
tr();
})();
