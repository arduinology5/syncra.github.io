/* SYNCRA Lyrics: synced lyrics from LRCLIB (https://lrclib.net). Works on every device and role.
   Load after syncra-ai.js. Only the song title and artist are sent to lrclib.net. */
(()=>{
const API="https://lrclib.net/api/";
Object.assign(D.ms,{lyb:"Lirik",lyt:"Lirik",lysb:"Cari",lyph:"Cari artis atau tajuk",lyg:"Cari",lysrc:"Lirik daripada LRCLIB (lrclib.net). Tajuk dan artis lagu dihantar ke lrclib.net untuk mencari lirik.",
 ly_wait:"Mainkan lagu untuk melihat lirik.",ly_srch:"Mencari lirik…",ly_nf:"Lirik tidak dijumpai. Cuba cari secara manual.",ly_err:"Tidak dapat menghubungi lrclib.net. Semak internet anda.",ly_inst:"Lagu instrumental.",ly_plain:"Lirik ini tidak disegerakkan (teks sahaja).",ly_pick:"Pilih padanan yang betul:"});
Object.assign(D.en,{lyb:"Lyrics",lyt:"Lyrics",lysb:"Search",lyph:"Search artist or title",lyg:"Search",lysrc:"Lyrics from LRCLIB (lrclib.net). The song title and artist are sent to lrclib.net to find lyrics.",
 ly_wait:"Play a song to see its lyrics.",ly_srch:"Searching lyrics…",ly_nf:"Lyrics not found. Try searching manually.",ly_err:"Couldn’t reach lrclib.net. Check your internet.",ly_inst:"Instrumental track.",ly_plain:"These lyrics aren’t synced (text only).",ly_pick:"Pick the right match:"});

const st=document.createElement("style");st.textContent=`
#lyp{display:none;min-width:0}body.ly #lyp{display:block}
#lyp .card{height:70vh;margin:0;display:flex;flex-direction:column}
#lyp .row{flex-wrap:wrap}
.lysb{font-size:13px;padding:7px 14px}
#lyq{margin-top:10px}#lyq input{margin:0}
#lyr{max-height:26vh;overflow-y:auto;margin-top:8px}#lyr .qi{cursor:pointer}#lyr .qi button{display:none}
#lyl{position:relative;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;scroll-behavior:smooth;padding:28vh 6px;scrollbar-width:none;-webkit-mask-image:linear-gradient(transparent,#000 18%,#000 82%,transparent);mask-image:linear-gradient(transparent,#000 18%,#000 82%,transparent)}
#lyl::-webkit-scrollbar{display:none}
#lyl p{width:78%;overflow-wrap:anywhere;word-break:break-word;font-size:clamp(22px,2.5vw,34px);font-weight:800;line-height:1.22;margin:0 0 .8em;color:var(--t2);opacity:.38;transform-origin:left center;transition:opacity .45s,transform .45s cubic-bezier(.2,.8,.2,1),color .45s;cursor:pointer}
#lyl p.on{color:var(--tx);opacity:1;transform:scale(1.28)}#lyl p.on+p,#lyl p:has(+p.on){opacity:.6}
#lyl.plain{padding:12px 6px}#lyl.plain p{width:100%;opacity:.9;color:var(--tx);font-size:clamp(17px,1.9vw,24px);font-weight:700;cursor:default}
@media(min-width:960px){#lyp .card{height:100%}}
@media(max-width:959px){
.stage>.art,.stage>#lyp{grid-area:1/1}
body.ly .stage>.art{filter:blur(14px) brightness(.5);transform:scale(1.05)}
.stage>#lyp{width:min(100%,300px);aspect-ratio:1;z-index:2;min-height:0;margin-top:6px}
.stage>#lyp .card{height:100%;margin:0;padding:8px 10px;background:none;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
.stage>#lyp .card::before{display:none}
.stage>#lyp h2,.stage>#lyp .card>.nt:last-child{display:none}
.stage>#lyp .row{justify-content:flex-end}
.stage>#lyp #lys{font-size:11px;margin:2px 0}
.stage>#lyp #lyl{padding:80px 2px}
.stage>#lyp #lyl p{font-size:clamp(17px,5.2vw,22px)}
}
`;document.head.append(st);

const sid=()=>Q[cur]?Q[cur].id:0,enc=encodeURIComponent,fmtT=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const norm=s=>String(s||"").replace(/\.[^.]+$/,"").replace(/\([^)]*\)|\[[^\]]*\]/g," ").replace(/\s+/g," ").trim();
let on=0,LN=[],LI=-1;const LC=new Map();

/* ---------- UI ---------- */
const ly=mk("div");ly.id="lyp";
ly.innerHTML='<div class="card"><div class="row"><h2 data-i="lyt" style="flex:1;margin:0"></h2><button class="gl lysb" id="lyo" data-i="lysb"></button></div>'
 +'<div class="row" id="lyq" hidden><input type="text" id="lyi" maxlength="120" data-p="lyph"><button class="pri" id="lyg" style="width:auto" data-i="lyg"></button></div><div id="lyr" hidden></div>'
 +'<p class="nt" id="lys"></p><div id="lyl"></div><p class="nt" data-i="lysrc" style="margin:8px 0 0"></p></div>';
{const dk=matchMedia("(min-width:960px)"),stg=$(".stage"),place=()=>{if(dk.matches)$("#pl").append(ly);else stg.append(ly)};place();dk.addEventListener("change",place)}
const btn=mk("button","fxb");btn.id="lyb";btn.setAttribute("aria-pressed","false");
btn.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M4 5h16v2H4zm0 6h16v2H4zm0 6h10v2H4z"/></svg><span data-i="lyb"></span>';
($("#fxg")||$("#vol").closest(".row")).append(btn);

/* ---------- LRCLIB ---------- */
async function jget(p){const r=await fetch(API+p);if(!r.ok)throw Error(r.status);return r.json()}
async function search(title,artist){let r=await jget(artist?"search?track_name="+enc(title)+"&artist_name="+enc(artist):"search?q="+enc(title));
 if(!r.length&&artist)r=await jget("search?q="+enc(artist+" "+title));return r}
function best(rs,dur){const ok=rs.filter(r=>!r.instrumental),syn=ok.filter(r=>r.syncedLyrics),pool=syn.length?syn:ok.filter(r=>r.plainLyrics);
 if(!pool.length)return rs.find(r=>r.instrumental)||null;
 return pool.sort((a,b)=>Math.abs((a.duration||0)-dur)-Math.abs((b.duration||0)-dur))[0]}
function parse(t){const out=[];for(const ln of String(t).split(/\r?\n/)){const ts=[...ln.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];if(!ts.length)continue;
  const tx=ln.replace(/\[[^\]]*\]|<[^>]*>/g,"").trim();for(const m of ts)out.push({s:+m[1]*60+ +m[2],t:tx})}
 out.sort((a,b)=>a.s-b.s);out.forEach((o,i)=>{o.e=i<out.length-1?out[i+1].s:o.s+8});return out.filter(o=>o.t)}

/* ---------- render (same look and transitions as the lyric window you chose) ---------- */
function render(ls,plain){LN=plain?[]:ls;LI=-1;const el=$("#lyl");el.classList.toggle("plain",!!plain);el.scrollTop=0;
 el.replaceChildren(...ls.map(l=>{const p=mk("p","",l.t);if(!plain)p.onclick=()=>{if(isC())act("sk",l.s)};return p}))}
au.addEventListener("timeupdate",()=>{if(!on||!LN.length)return;const t=au.currentTime+.15;let i=LN.findIndex(l=>t>=l.s&&t<l.e);if(i<0)i=LN.filter(l=>l.s<=t).length-1;
 if(i!=LI){LI=i;const el=$("#lyl"),c=[...el.children];c.forEach((p,j)=>p.classList.toggle("on",j==i));if(c[i])el.scrollTo({top:c[i].offsetTop-el.clientHeight/2+c[i].offsetHeight/2})}});
function showLy(b){const sx=$("#lys");
 if(!b){render([]);sx.textContent=t("ly_nf");return}
 if(b.instrumental&&!b.syncedLyrics&&!b.plainLyrics){render([]);sx.textContent=t("ly_inst");return}
 const head=[b.artistName,b.trackName].filter(Boolean).join(" — ");
 if(b.syncedLyrics){const ls=parse(b.syncedLyrics);if(ls.length){render(ls);sx.textContent=head;return}}
 if(b.plainLyrics){render(String(b.plainLyrics).split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(s=>({t:s})),1);sx.textContent=head+" · "+t("ly_plain");return}
 render([]);sx.textContent=t("ly_nf")}

/* ---------- auto lookup for the current song ---------- */
async function load(){const id=sid(),sx=$("#lys");if(!on)return;
 if(!id){render([]);sx.textContent=t("ly_wait");return}
 const q=Q[cur],ck=String(id);$("#lyr").hidden=true;
 if(LC.has(ck)){showLy(LC.get(ck));return}
 render([]);sx.textContent=t("ly_srch");$("#lyi").value=[q.ar,q.name].filter(Boolean).join(" ");
 try{const rs=await search(norm(q.name),norm(q.ar)),b=best(rs,au.duration||0);if(sid()!=id||!on)return;LC.set(ck,b);showLy(b)}
 catch(e){if(sid()==id&&on){render([]);sx.textContent=t("ly_err")}}}
au.addEventListener("loadstart",load);

/* ---------- manual search ---------- */
async function manual(){const v=$("#lyi").value.trim();if(!v)return;const id=sid(),sx=$("#lys"),box=$("#lyr");sx.textContent=t("ly_srch");
 try{const rs=(await jget("search?q="+enc(v))).filter(r=>r.syncedLyrics||r.plainLyrics||r.instrumental).slice(0,8);
  if(!rs.length){sx.textContent=t("ly_nf");box.hidden=true;return}
  sx.textContent=t("ly_pick");box.replaceChildren(...rs.map(r=>{const d=mk("div","qi"),m=mk("div","mt");m.append(mk("div","nm",r.trackName||"—"),mk("div","nt",[r.artistName,r.albumName,fmtT(r.duration||0)+(r.syncedLyrics?" · ♪":"")].filter(Boolean).join(" · ")));d.append(m);
   d.onclick=()=>{if(id)LC.set(String(id),r);box.hidden=true;showLy(r)};return d}));box.hidden=false}
 catch(e){sx.textContent=t("ly_err")}}
$("#lyo").onclick=()=>{const q=$("#lyq");q.hidden=!q.hidden;if(!q.hidden)$("#lyi").focus()};
$("#lyg").onclick=manual;$("#lyi").onkeydown=e=>{if(e.key=="Enter"){e.preventDefault();manual()}};

/* ---------- toggle ---------- */
btn.onclick=()=>{on=on?0:1;document.body.classList.toggle("ly",!!on);btn.classList.toggle("on",!!on);btn.setAttribute("aria-pressed",!!on);if(on)load()};
const _s3=show;show=i=>{if(i=="home"){if(on)btn.click();LC.clear()}_s3(i)};
tr();
})();
