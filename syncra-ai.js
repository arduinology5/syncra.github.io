/* SYNCRA AI: HTDemucs karaoke. PC + NVIDIA GPU only, runs locally per device.
   Load after syncra-viz.js. Models download from their original source (Hugging Face) into Downloads/syncraAI. */
(()=>{
const V="https://cdn.jsdelivr.net/npm/",ORT=V+"onnxruntime-web@1.30.0/dist/",DEM=V+"demucs-web@1.0.2/src/index.js",TJS=V+"@huggingface/transformers@3.8.1/+esm",HOST="https://syncra-ai.local/";
const S={aik:["Karaoke AI","AI Karaoke"],ail:["Lirik AI","AI Lyrics"],need:["AI memerlukan PC dengan GPU NVIDIA (Chrome atau Edge).","AI needs a PC with an NVIDIA GPU (Chrome or Edge)."],st:["Model AI","AI models"],
intro:["Ciri AI berjalan sepenuhnya pada PC anda. Model dimuat turun sekali terus dari sumber asalnya (Hugging Face) dan disimpan dalam folder Downloads/syncraAI.","AI features run entirely on your PC. Models are downloaded once, directly from their original source (Hugging Face), and kept in your Downloads/syncraAI folder."],
agree:["Saya bersetuju memuat turun fail model AI (HTDemucs) dari sumber asalnya (Hugging Face) dan menyimpannya dalam folder yang saya pilih. Model berlesen sumber terbuka dan berjalan pada peranti ini sahaja; audio tidak dimuat naik.","I agree to download the AI model files (HTDemucs) from their original source (Hugging Face) and save them to the folder I choose. The models use open-source licences and run on this device only; no audio is uploaded."],
tip:["Chrome tidak membenarkan folder Downloads itu sendiri. Dalam tetingkap pilihan: buka Downloads, klik Folder baharu, namakan syncraAI, buka folder itu, kemudian klik Pilih Folder.","Chrome blocks the Downloads folder itself. In the picker: open Downloads, click New folder, name it syncraAI, open that folder, then click Select Folder."],auto:["Auto (kesan bahasa)","Auto-detect"],q0:["Pantas","Fast"],q1:["Lebih tepat","More accurate"],iso:["Mengasingkan vokal","Isolating vocals"],iso0:["Asingkan vokal dahulu (lebih tepat)","Isolate vocals first (more accurate)"],pre:["Siapkan lagu seterusnya lebih awal","Prepare the next song in advance"],preh:["Memproses Karaoke AI untuk lagu seterusnya semasa lagu semasa dimainkan, supaya tiada beban GPU mendadak. Hanya pada hos; pendengar menerima satu lagu pada satu masa.","Processes AI Karaoke for the next song while the current one plays, so there is no sudden GPU load. Host only: listeners receive one song at a time."],chg:["Tukar folder AI","Change AI folder"],fsv:["Folder AI disimpan.","AI folder saved."],pick:["Pilih folder syncraAI","Choose syncraAI folder"],cont:["Teruskan","Continue"],close:["Tutup","Close"],
nag:["Sila tandakan persetujuan dahulu.","Please tick the agreement first."],chk:["Menyemak model…","Checking models…"],dl:["Memuat turun","Downloading"],ready:["Model sedia.","Models ready."],nomf:["Senarai model AI tidak dijumpai di tapak ini.","The AI model list wasn’t found on this site."],fail:["Gagal","Failed"],
ldm:["Memuatkan model AI…","Loading AI model…"],lyg:["Menjana lirik…","Generating lyrics…"],lyw:["Mainkan lagu untuk menjana lirik.","Play a song to generate lyrics."],lyn:["Tiada lirik dikesan.","No lyrics detected."],lyh:["Lirik dijana AI pada peranti anda dan mungkin tidak tepat.","Lyrics are AI-generated on your device and may be inaccurate."]};
const x=k=>S[k][lang=="ms"?0:1],mb=n=>Math.round(n/1048576);
const HF="https://huggingface.co/";
const MD={htdemucs:{label:"HTDemucs (AI karaoke)",sz:"≈180 MB",files:[{p:"htdemucs/htdemucs_embedded.onnx",u:HF+"timcsy/demucs-web-onnx/resolve/main/htdemucs_embedded.onnx",m:1e8}]}};
let IDX={};

const st=document.createElement("style");st.textContent=`
.aiov{position:fixed;inset:0;z-index:20;display:grid;place-items:center;background:rgba(0,0,0,.45);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.aisheet{width:min(92vw,460px);margin:0}.aib{height:6px;border-radius:6px;background:var(--fl);overflow:hidden;margin:10px 0}.aib i{display:block;height:100%;width:0;background:var(--ac);transition:width .2s}
.aichg{font-size:12px;padding:5px 12px;margin-top:4px}
`;document.head.append(st);

/* capture the media-element source so the original path can be muted while AI stems play */
const SX={},_c=AudioContext.prototype.createMediaElementSource;
AudioContext.prototype.createMediaElementSource=function(e){const n=_c.call(this,e);SX.src=n;return n};

/* ---------- eligibility: PC + NVIDIA GPU + File System Access ---------- */
async function elig(){try{if(!window.showDirectoryPicker||!navigator.gpu||IOS||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.userAgentData&&navigator.userAgentData.mobile))return 0;
 const a=await navigator.gpu.requestAdapter({powerPreference:"high-performance"});if(!a)return 0;const i=a.info||{};
 if(/nvidia/i.test(i.vendor+" "+i.description+" "+i.architecture))return 1;
 const c=document.createElement("canvas").getContext("webgl"),e=c&&c.getExtension("WEBGL_debug_renderer_info");return e&&/nvidia/i.test(c.getParameter(e.UNMASKED_RENDERER_WEBGL))?1:0}catch(e){return 0}}

/* ---------- model folder (Downloads/syncraAI) ---------- */
let DIR=null;
const idb=(m,v)=>new Promise((ok,no)=>{const r=indexedDB.open("syncra-ai",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onerror=no;r.onsuccess=()=>{const s=r.result.transaction("k",m=="get"?"readonly":"readwrite").objectStore("k"),q=m=="get"?s.get("dir"):s.put(v,"dir");q.onsuccess=()=>ok(q.result);q.onerror=no}});
const perm=async(h,ask)=>{const o={mode:"readwrite"};return await h.queryPermission(o)=="granted"||(ask&&await h.requestPermission(o)=="granted")};
async function fh(p,create){const a=p.split("/");let d=DIR;for(const s of a.slice(0,-1))d=await d.getDirectoryHandle(s,{create});return d.getFileHandle(a[a.length-1],{create})}
const file=async p=>(await fh(p)).getFile();
const has=async f=>{try{const z=(await file(f.p)).size;return z>0&&(IDX[f.p]==z||(f.m>1e6&&z>=f.m))}catch(e){return 0}};
const loadIdx=async()=>{try{IDX=JSON.parse(await(await file(".syncra-index.json")).text())}catch(e){IDX={}}},saveIdx=async()=>{const w=await(await fh(".syncra-index.json",1)).createWritable();await w.write(JSON.stringify(IDX));await w.close()};
async function dl(f,cb){const r=await fetch(f.u);if(!r.ok)throw Error(r.status+" "+f.p.split("/").pop());const tot=+r.headers.get("content-length")||0,enc=r.headers.get("content-encoding"),w=await(await fh(f.p,1)).createWritable();
 try{const rd=r.body.getReader();let n=0;for(;;){const q=await rd.read();if(q.done)break;await w.write(q.value);n+=q.value.length;cb(n,tot)}if(tot&&!enc&&n!=tot)throw Error("incomplete "+f.p);await w.close();IDX[f.p]=n;await saveIdx()}catch(e){try{await w.abort()}catch(_){}throw e}}
function sheet(g){return new Promise(res=>{const o=mk("div","aiov"),m=MD[g];
 o.innerHTML='<div class="card aisheet"><h2></h2><p class="nt"></p><p class="nt"><b></b></p><label class="ck"><input type="checkbox" id="aic"><span></span></label><p class="nt"></p><div class="aib"><i id="aip"></i></div><p class="nt" id="ais"></p><div class="row"><button class="pri" id="aig"></button><button id="aix"></button></div></div>';
 const q=o.querySelectorAll("h2,p,b,span");q[0].textContent=x("st");q[1].textContent=x("intro");q[2].textContent=m.label+" · "+m.sz;q[3].textContent=x("agree");q[4].textContent=x("tip");
 document.body.append(o);const c=$("#aic"),gb=$("#aig"),sx=$("#ais"),bar=$("#aip");let ok=0;try{ok=localStorage.sx_ai=="1"}catch(e){}c.checked=ok;gb.textContent=DIR?x("cont"):x("pick");$("#aix").textContent=x("close");
 const end=v=>{o.remove();res(v)};$("#aix").onclick=()=>end(0);
 gb.onclick=async()=>{if(!c.checked)return toast(x("nag"));gb.disabled=true;
  try{if(!DIR||!await perm(DIR,1)){DIR=await showDirectoryPicker({id:"syncraAI",mode:"readwrite",startIn:"downloads"});await idb("put",DIR)}
   try{localStorage.sx_ai="1"}catch(e){}sx.textContent=x("chk");await loadIdx();const miss=[];for(const f of m.files)if(!await has(f))miss.push(f);
   for(let i=0;i<miss.length;i++){const f=miss[i],lb=x("dl")+" "+f.p.split("/").pop()+" ("+(i+1)+"/"+miss.length+")";sx.textContent=lb;bar.style.width="0";
    try{await dl(f,(n,t)=>{sx.textContent=lb+" · "+mb(n)+(t?" / "+mb(t):"")+" MB";if(t)bar.style.width=100*n/t+"%"})}catch(e){if(!f.o)throw e}}
   bar.style.width="100%";sx.textContent=x("ready");end(1)}catch(e){sx.textContent=e.name=="AbortError"?"":x("fail")+": "+(e.message||e);gb.disabled=false}}})}
async function ensure(g){const m=MD[g];
 try{if(!DIR)DIR=await idb("get");if(DIR&&localStorage.sx_ai=="1"&&await perm(DIR,1)){await loadIdx();let ok=1;for(const f of m.files)if(!f.o&&!await has(f)){ok=0;break}if(ok)return 1}}catch(e){}
 return sheet(g)}
/* GPU job queue: the current song goes first; "next song" preparation only runs when idle */
const JQ=[];let JR=0,FG=0;const fgw=p=>{FG++;return p.then(()=>{FG--;pump()})};
function GQ(f,bg){if(!bg&&RJ&&RJ.bg&&WK){RJ.bg=0;WK.postMessage({c:"mode",fast:1})}return new Promise((ok,no)=>{JQ.push({f,bg,ok,no});pump()})}
async function pump(){if(JR)return;JR=1;for(;;){let i=JQ.findIndex(j=>!j.bg);if(i<0){if(FG>0)break;i=0}const j=JQ.splice(i,1)[0];if(!j)break;try{j.ok(await j.f())}catch(e){j.no(e)}}JR=0}
let BZ=0;const busy=d=>{BZ+=d};
/* AI runs in a Web Worker so the page's main thread (UI, animations) never blocks */
function workerMain(){
 let C={},DIR=null,proc=null,pause=60,fast=0;const WPS={},dead=new Set(),sl=ms=>new Promise(r=>setTimeout(r,ms));
 const fh=async p=>{const a=p.split("/");let d=DIR;for(const s of a.slice(0,-1))d=await d.getDirectoryHandle(s);return d.getFileHandle(a[a.length-1])};
 self.onmessage=async e=>{const m=e.data;
  if(m.c=="init"){C=m;DIR=m.dir;return}
  if(m.c=="pause"){pause=m.v;return}if(m.c=="cancel"){dead.add(m.id);return}if(m.c=="mode"){fast=m.fast;return}
  try{fast=m.fast;
   if(m.c=="demucs"){
    if(!proc){const ort=await import(C.ort+"ort.webgpu.min.mjs"),{DemucsProcessor}=await import(C.dem);ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=C.ort;
     proc=new DemucsProcessor({ort,sessionOptions:{executionProviders:["webgpu"]}});await proc.loadModel(await(await(await fh("htdemucs/htdemucs_embedded.onnx")).getFile()).arrayBuffer())}
    const L=m.l,R=m.r,n=L.length,CH=44100*(fast?14:6),OV=44100*(fast?1:.9),o={vl:new Float32Array(n),vr:new Float32Array(n),il:new Float32Array(n),ir:new Float32Array(n)};
    for(let s=0;s<n;s+=CH){if(dead.has(m.id)){dead.delete(m.id);postMessage({c:"err",id:m.id,e:"cancelled"});return}const t0=performance.now(),a=Math.max(0,s-OV),b=Math.min(n,s+CH+OV),r=await proc.separate(L.subarray(a,b),R.subarray(a,b)),e2=Math.min(n,s+CH);
     for(let i=s;i<e2;i++){const j=i-a;o.vl[i]=r.vocals.left[j];o.vr[i]=r.vocals.right[j];o.il[i]=r.drums.left[j]+r.bass.left[j]+r.other.left[j];o.ir[i]=r.drums.right[j]+r.bass.right[j]+r.other.right[j]}
     postMessage({c:"prog",id:m.id,v:e2/n});await sl((performance.now()-t0)*(fast?1/9:2/3))}
    postMessage({c:"done",id:m.id,...o},[o.vl.buffer,o.vr.buffer,o.il.buffer,o.ir.buffer]);return}

  }catch(err){postMessage({c:"err",id:m.id,e:String(err&&err.message||err)})}}}
let WK=null,CID=0;const PM=new Map();
function call(msg,tr,pg){let cid;const pr=new Promise((ok,no)=>{
 if(!WK){WK=new Worker(URL.createObjectURL(new Blob(["("+workerMain+")()"],{type:"text/javascript"})),{type:"module"});WK.postMessage({c:"init",dir:DIR,host:HOST,ort:ORT,dem:DEM,tjs:TJS});
  WK.onmessage=e=>{const m=e.data,h=PM.get(m.id);if(!h)return;if(m.c=="prog"){h.pg&&h.pg(m.v);return}PM.delete(m.id);m.c=="err"?h.no(Error(m.e)):h.ok(m)};
  WK.onerror=()=>{PM.forEach(h=>h.no(Error("worker")));PM.clear();WK=null}}
 const id=cid=++CID;PM.set(id,{ok,no,pg});WK.postMessage({...msg,id},tr||[])});pr.cid=cid;return pr}

const sid=()=>Q[cur]?Q[cur].id:0,nxt=()=>role=="h"?nextId(1):(st&&st.nx)||0,wanted=id=>id==sid()||id==nxt();
let RJ=null;
function chk(){if(!RJ||!WK)return;if(!wanted(RJ.sid))WK.postMessage({c:"cancel",id:RJ.cid});else if(RJ.bg&&RJ.sid==sid()){RJ.bg=0;WK.postMessage({c:"mode",fast:1})}}
au.addEventListener("loadstart",chk);
async function ab(id){const q=Q.find(y=>y.id==id);if(q&&q.file)return q.file.arrayBuffer();if(sid()==id&&au.dataset.id==String(id))return(await fetch(au.src)).arrayBuffer();throw Error("no file")}
async function dec(buf,sr){const ac=new AudioContext({sampleRate:sr});try{return await ac.decodeAudioData(buf)}finally{ac.close()}}

/* ---------- AI Karaoke (HTDemucs) ---------- */
const ks=$("#ks"),K={on:0},ST=new Map();let ps=null;
const setK=v=>{const e=$("#aikE");if(e)e.textContent=v||"";};
function hook(){if(SX.og||!SX.src||!fl.length)return;const c=ctx;SX.og=c.createGain();SX.ig=c.createGain();SX.vg=c.createGain();SX.sv=c.createGain();
 SX.src.disconnect();SX.src.connect(SX.og);SX.og.connect(fl[0]);SX.ig.connect(SX.sv);SX.vg.connect(SX.sv);SX.sv.connect(fl[0]);SX.sv.gain.value=au.volume}
au.addEventListener("volumechange",()=>{if(SX.sv)SX.sv.gain.value=au.volume});
const mix=()=>{if(SX.vg)SX.vg.gain.value=ks.value/100};
function stopP(){if(ps){try{ps.i.stop();ps.v.stop()}catch(e){}ps=null}if(SX.og)SX.og.gain.value=1}
function playP(){stopP();const b=ST.get(sid());if(!K.on||!b||au.paused||!SX.og)return;
 const mk2=(f,g)=>{const s=ctx.createBufferSource();s.buffer=f;s.connect(g);return s},i=mk2(b.ib,SX.ig),v=mk2(b.vb,SX.vg),o=au.currentTime;
 i.start(0,o);v.start(0,o);ps={i,v,t0:ctx.currentTime,off:o};SX.og.gain.value=0}
function sep(id,bg){return GQ(async()=>{if(ST.has(id)||!K.on||!wanted(id))return;busy(1);
 try{if(!ctx)eqInit();const b=await dec(await ab(id),44100),l=b.getChannelData(0).slice(),r=(b.numberOfChannels>1?b.getChannelData(1):b.getChannelData(0)).slice();
  const pr=call({c:"demucs",fast:bg?0:1,l,r},[l.buffer,r.buffer],p=>{if(sid()==id)setK(Math.round(p*100)+"%")});RJ={sid:id,cid:pr.cid,bg};let o;try{o=await pr}catch(e){if(e.message=="cancelled")return;throw e}finally{if(RJ&&RJ.cid==pr.cid)RJ=null}
  const mkb=(a,c)=>{const z=ctx.createBuffer(2,a.length,44100);z.copyToChannel(a,0);z.copyToChannel(c,1);return z};
  ST.set(id,{ib:mkb(o.il,o.ir),vb:mkb(o.vl,o.vr)});for(const k of ST.keys()){if(ST.size<=3)break;if(k!=sid())ST.delete(k)}}
 finally{busy(-1);if(sid()==id)setK("")}},bg)}
function run(){const id=sid();if(!K.on||!id)return;if(ST.has(id))return playP();
 fgw(sep(id).then(()=>{if(K.on&&sid()==id)playP()}).catch(e=>{toast(x("fail")+": "+(e.message||e));offK()}))}
["play","playing","seeked"].forEach(e=>au.addEventListener(e,()=>{if(K.on)playP()}));
au.addEventListener("pause",stopP);au.addEventListener("loadstart",()=>{stopP();run()});
setInterval(()=>{if(ps&&!au.paused&&Math.abs(ps.off+ctx.currentTime-ps.t0-au.currentTime)>.15)playP()},1000);
function offK(){K.on=0;stopP();$("#aik").classList.remove("on");setK("");$("#kb").disabled=false;$("#kp").classList.remove("open")}
async function togK(){if(K.on)return offK();if(!await ensure("htdemucs"))return;
 const kb=$("#kb");if(kb.classList.contains("on"))kb.click();kb.disabled=true;K.on=1;$("#aik").classList.add("on");
 eqInit();hook();$("#kp").classList.add("open");ks.value=0;ks.dispatchEvent(new Event("input"));mix();run();pre()}
ks.addEventListener("input",mix);

/* ---------- prepare the NEXT song while the current one plays (host only) ---------- */
let PRE=1;
function pre(){if(!PRE||role!="h")return;const n=nextId(1);if(!n||n==sid())return;if(K.on)sep(n,1).catch(()=>{})}
au.addEventListener("loadstart",pre);

/* ---------- buttons ---------- */
const note=mk("p","nt"),em=mk("em"),ak=mk("button","fxb");ak.id="aik";ak.disabled=true;em.id="aikE";let E=0;
($("#fxg")||$("#vol").closest(".row")).append(ak);if($("#fxn"))$("#fxn").before(note);else ak.after(note);
const cb=mk("button","aichg"),ac2=mk("div","card"),h2c=mk("h2");
const pc=mk("label","ck"),pi=mk("input"),pt=mk("span"),ph=mk("p","nt");pi.type="checkbox";pi.checked=true;pc.append(pi,pt);ac2.append(h2c,cb,pc,ph);$$(".pane")[3].querySelector("details.card").before(ac2);pi.onchange=()=>{PRE=pi.checked?1:0;if(PRE)pre()};
cb.onclick=async()=>{try{DIR=await showDirectoryPicker({id:"syncraAI",mode:"readwrite",startIn:"downloads"});await idb("put",DIR);IDX={};await loadIdx();if(WK){WK.terminate();WK=null}toast(x("fsv"))}catch(e){}};
const lab=()=>{$("#aik").replaceChildren("✦ "+x("aik")+" ",em);note.textContent=E?"":x("need");cb.textContent=x("chg");cb.hidden=!E;h2c.textContent=x("aik");pt.textContent=x("pre");ph.textContent=x("preh");ac2.hidden=!E};
$("#aik").onclick=togK;
const _tr=tr;tr=()=>{_tr();lab()};
const _s2=show;show=i=>{if(i=="home"){if(K.on)offK();ST.clear()}_s2(i)};
elig().then(v=>{E=v;$("#aik").disabled=lab()});tr();
})();
