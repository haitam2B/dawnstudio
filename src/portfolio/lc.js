/* ===== LCSB · bulle de cristal, fenêtre du projet, maillots 3D, logos 3D ===== */
(function(){
'use strict';
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const lc=q('#lc'),lcs=q('#lcs'),orb=q('#orb'),sc=q('#s-direction'),mainEl=q('main'),navEl=q('nav'),progEl=q('#lcProg');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};

/* ---------- Références (textes du PDF) posées sur les maillots : x,y en pixels du cadre commun face/dos ---------- */
const T_OR="Les liserés des emmanchures se prolongent visuellement sur le short.";
const T_OR2="Les liserés or relient visuellement les côtés du haut au short.";
const T_LET="Capitales à empattements de style universitaire américain, arquées sur la poitrine et dans le dos.";
const T_AIG="L’aigle visible sur les maillots est encore celui de la Piste 01 (or et rouge) : il reste à remplacer par l’emblème rouge et noir validé.";
const T_MAI="Maille polyester mate microperforée et sublimation envisagées. Or imprimé, sans effet métallique. Intentions à éprouver avec un fabricant : aucun prototype physique n’a été réalisé.";
const LCK={
  black:{w:366,h:866,thick:.27,dots:[
    {g:'or',side:'front',x:98,y:203,n:'01',c:'01',t:'Continuité dorée',d:T_OR},
    {g:'plume',side:'front',x:66,y:395,n:'02',c:'02',t:'Plumes rouges',d:'Les panneaux latéraux passent au noir : le rouge se concentre dans les plumes, du maillot au short.'},
    {g:'lettre',side:'front',x:215,y:216,n:'03',c:'03',t:'Lettrage universitaire',d:T_LET},
    {g:'aigle',side:'front',x:212,y:148,n:'Note',c:'i',t:'Aigle de la Piste 01',d:T_AIG},
    {g:'maille',side:'front',x:240,y:470,n:'Matière',c:'m',t:'Maille sportive mate',d:T_MAI},
    {g:'or',side:'front',x:72,y:660,n:'01',c:'01',t:'Continuité dorée',d:T_OR2},
    {g:'lettre',side:'back',x:174,y:246,n:'03',c:'03',t:'Numéros',d:'Les numéros clairs, cernés de rouge et d’or, restent contrastés.'}
  ]},
  red:{w:368,h:828,thick:.27,dots:[
    {g:'or',side:'front',x:75,y:197,n:'01',c:'01',t:'Continuité dorée',d:T_OR},
    {g:'plume',side:'front',x:62,y:345,n:'02',c:'02',t:'Plumes sur fond noir',d:'Comme sur la tenue principale, les plumes rouges se détachent sur des flancs noirs : les deux tenues partagent la même signature.'},
    {g:'lettre',side:'front',x:196,y:214,n:'03',c:'03',t:'Lettrage universitaire',d:'Mêmes capitales à empattements et mêmes placements que sur la tenue noire.'},
    {g:'aigle',side:'front',x:200,y:138,n:'Note',c:'i',t:'Aigle de la Piste 01',d:T_AIG},
    {g:'maille',side:'front',x:250,y:400,n:'Matière',c:'m',t:'Maille sportive mate',d:T_MAI},
    {g:'or',side:'front',x:78,y:620,n:'01',c:'01',t:'Continuité dorée',d:T_OR2},
    {g:'lettre',side:'back',x:179,y:247,n:'03',c:'03',t:'Numéros',d:'Les numéros clairs, cernés de noir, restent contrastés.'}
  ]}
};

/* ---------- Chargement paresseux : polices, three.js (embarqué), puis composants 3D ---------- */
function loadFonts(){
  if(q('#lcfonts'))return;
  const l=document.createElement('link');l.id='lcfonts';l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Roboto+Slab:wght@800&display=swap';
  document.head.append(l);
}
function loadThree(){
  if(window.THREE)return true;
  try{
    const el=document.getElementById('three-src');if(!el)return false;
    const s=document.createElement('script');s.textContent=el.textContent;document.head.append(s);s.remove();
  }catch(e){return false}
  return !!window.THREE;
}
/* repli : si l'exécution en ligne est refusée, on tente le CDN autorisé (cdnjs) */
function loadThreeCDN(){
  return new Promise(ok=>{
    if(window.THREE)return ok(true);
    const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    const t=setTimeout(()=>ok(!!window.THREE),9000);
    s.onload=()=>{clearTimeout(t);ok(!!window.THREE)};s.onerror=()=>{clearTimeout(t);ok(false)};document.head.append(s);
  });
}
window.lcThree=async()=>loadThree()||await loadThreeCDN();
let lcOpen=false,started=false,ready=false,threeOK=false;
const kits=[];
const L={sec:q('#lcl'),cv:q('#lcLogoCv'),stage:q('.lc-logo-stage'),co:q('.lc-caps .o'),cn:q('.lc-caps .n'),rail:q('#lcRail'),rs:qa('.lc-rail span'),view:null,vis:false,nx:0,ny:0,has:false};

/* ---------- Maillots ---------- */
function flatKit(k){
  const {cfg,key,stage}=k,img=stage.querySelector('.lc-flat'),flip=stage.querySelector('.lc-flip');
  k.cv.hidden=true;img.hidden=false;flip.hidden=false;img.style.aspectRatio=cfg.w+'/'+cfg.h;
  let side='front';
  const set=s=>{side=s;img.src=LCA['kit_'+key+'_'+s];img.style.transform='translate(-50%,-50%)'+(s==='back'?' scaleX(-1)':'')};
  set('front');flip.onclick=()=>set(side==='front'?'back':'front');
  return{state:{yaw:0,idle:0,target:null},size(){},tick(){},focus(i){set(cfg.dots[i].side)},turnTo(a){set(Math.cos(a)>=0?'front':'back')},nudge(){set(side==='front'?'back':'front')},
    project(i){const d=cfg.dots[i];if(d.side!==side)return{x:0,y:0,vis:0};
      const r=img.getBoundingClientRect(),sr=stage.getBoundingClientRect(),fx=side==='back'?1-d.x/cfg.w:d.x/cfg.w;
      return{x:r.left-sr.left+fx*r.width,y:r.top-sr.top+d.y/cfg.h*r.height,vis:1}}};
}
function buildKit(sec){
  const key=sec.dataset.kit,cfg=LCK[key],stage=sec.querySelector('.lc-kit-stage'),layer=stage.querySelector('.hs-layer'),chips=sec.querySelector('.lc-chips');
  const k={key,cfg,sec,stage,cv:stage.querySelector('canvas'),view:null,vis:false,pin:-1,px:null,py:null,els:[],pos:cfg.dots.map(()=>({x:0,y:0,vis:0})),act:-2,chipEls:{}};
  cfg.dots.forEach((d,i)=>{
    const b=document.createElement('button');b.type='button';b.className='hs';b.dataset.dot=i;
    b.setAttribute('aria-label',(/^\d/.test(d.n)?'Référence '+d.n+' : ':d.n+' : ')+d.t);b.innerHTML='<i></i>';
    b.addEventListener('click',e=>{e.stopPropagation();k.pin=k.pin===i?-1:i});
    layer.append(b);k.els.push(b)});
  const line=document.createElement('i');line.className='hs-line';layer.append(line);k.line=line;
  const card=document.createElement('div');card.className='hs-card glass';card.setAttribute('aria-live','polite');layer.append(card);k.card=card;
  const seen=new Set();
  cfg.dots.forEach((d,i)=>{
    if(seen.has(d.g))return;seen.add(d.g);
    const li=document.createElement('li'),c=document.createElement('button');c.type='button';c.className='lc-chip';
    c.innerHTML='<b>'+d.c+'</b>'+d.t;c.onclick=()=>{k.pin=i;if(k.view)k.view.focus(i)};
    li.append(c);chips.append(li);k.chipEls[d.g]=c});
  stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=stage.getBoundingClientRect();k.px=e.clientX-r.left;k.py=e.clientY-r.top});
  stage.addEventListener('pointerleave',()=>{k.px=null});
  let dn=null;
  stage.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,t:e.target};if(!e.target.closest('.hs,.lc-flip'))stage.classList.add('dr')});
  const end=e=>{stage.classList.remove('dr');if(dn&&e.type==='pointerup'){const mv=Math.hypot(e.clientX-dn.x,e.clientY-dn.y);if(mv<6&&!dn.t.closest('.hs,.lc-flip'))k.pin=-1}dn=null};
  stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
  stage.addEventListener('keydown',e=>{if(!k.view)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){k.view.nudge(e.key==='ArrowLeft'?-1:1);e.preventDefault()}});
  stage._lcv=v=>{k.vis=v};
  return k;
}
async function initKit(k){
  const c=k.cfg;let view=null;
  if(threeOK){try{view=await LCSB3D.createKit({THREE,canvas:k.cv,drag:k.stage,w:c.w,h:c.h,thick:c.thick,depth:LCA['kit_'+k.key+'_depth'],front:LCA['kit_'+k.key+'_front'],back:LCA['kit_'+k.key+'_back'],dots:c.dots,reduced:RM})}catch(e){console.warn('maillot 3D indisponible',e);view=null}}
  k.view=view||flatKit(k);k.is3d=!!view;
}
function showCard(k){
  const a=k.act;
  k.els.forEach((e,i)=>e.classList.toggle('on',i===a));
  const g=a>=0?k.cfg.dots[a].g:null;for(const gg in k.chipEls)k.chipEls[gg].classList.toggle('on',gg===g);
  if(a>=0){const d=k.cfg.dots[a];k.card.innerHTML='<span class="n">'+d.n+'</span><h4>'+d.t+'</h4><p>'+d.d+'</p>';k.card.classList.add('v')}
  else k.card.classList.remove('v');
  k.line.classList.toggle('v',a>=0);
}
function updKit(k,dt){
  const v=k.view,n=k.cfg.dots.length,sw=k.stage.clientWidth,sh=k.stage.clientHeight;let best=-1,bd=1e9;
  v.tick(dt);
  for(let i=0;i<n;i++){
    const p=v.project(i),el=k.els[i];k.pos[i]=p;
    el.style.transform='translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0)';el.style.opacity=p.vis.toFixed(2);
    const vis=p.vis>.35;el.classList.toggle('v',vis);
    if(vis&&k.px!==null){const d=Math.hypot(k.px-p.x,k.py-p.y);if(d<bd){bd=d;best=i}}
  }
  let act=k.pin>=0?k.pin:(bd<64?best:-1);
  if(act>=0&&k.pos[act].vis<=.35)act=-1;
  if(act!==k.act){k.act=act;showCard(k)}
  if(act>=0){
    if(v.state)v.state.idle=0;
    const p=k.pos[act],c=k.card,cw=c.offsetWidth,ch=c.offsetHeight,M=12,pad=22;
    const hit=(x,y)=>p.x>x-pad&&p.x<x+cw+pad&&p.y>y-pad&&p.y<y+ch+pad;
    const yc=clamp(p.y-ch/2,M,sh-ch-M),pr=p.x>=sw/2;
    const cand=[[pr?sw-cw-M:M,yc],[pr?M:sw-cw-M,yc],[clamp(p.x-cw/2,M,sw-cw-M),clamp(p.y+30,M,sh-ch-M)],[clamp(p.x-cw/2,M,sw-cw-M),clamp(p.y-ch-30,M,sh-ch-M)]];
    let pick=cand[0];for(const q of cand){if(!hit(q[0],q[1])){pick=q;break}}
    const x=pick[0],y=pick[1];c.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
    const qx=clamp(p.x,x,x+cw),qy=clamp(p.y,y,y+ch),dx=qx-p.x,dy=qy-p.y,len=Math.hypot(dx,dy);
    k.line.style.width=len.toFixed(1)+'px';k.line.style.transform='translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0) rotate('+Math.atan2(dy,dx).toFixed(4)+'rad)';
  }
}

/* ---------- Logos : ancien -> nouveau au défilement ---------- */
async function initLogo(){
  if(threeOK){try{L.view=await LCSB3D.createLogos({THREE,canvas:L.cv,oldSrc:LCA.logo_old,newSrc:LCA.logo_new})}catch(e){console.warn('logos 3D indisponibles',e);L.view=null}}
  if(!L.view){L.cv.hidden=true;const o=q('.lc-lf.o'),n=q('.lc-lf.n');o.src=LCA.logo_old;n.src=LCA.logo_new;o.hidden=n.hidden=false}
  L.stage.addEventListener('pointermove',e=>{const r=L.stage.getBoundingClientRect();L.nx=((e.clientX-r.left)/r.width-.5)*2;L.ny=((e.clientY-r.top)/r.height-.5)*2;L.has=true});
  L.stage.addEventListener('pointerleave',()=>{L.has=false});
  L.stage._lcv=v=>{L.vis=v};L.sec._lcv=v=>{L.vis=v};
}
function updLogo(t,dt){
  const h=Math.max(1,L.sec.offsetHeight-lcs.clientHeight),p=clamp((lcs.scrollTop-L.sec.offsetTop)/h,0,1),qv=sst(.1,.9,p);
  const nx=L.has?L.nx:(RM?0:Math.sin(t*.0007)*.5),ny=L.has?L.ny:(RM?0:Math.cos(t*.0009)*.22);
  if(L.view){L.view.setProgress(qv);L.view.setPointer(nx,ny);L.view.tick(dt)}
  else{q('.lc-lf.o').style.opacity=1-sst(.25,.75,qv);q('.lc-lf.n').style.opacity=sst(.25,.75,qv)}
  L.co.classList.toggle('on',qv<.5);L.cn.classList.toggle('on',qv>=.5);
  L.rail.style.setProperty('--q',(qv*100).toFixed(1)+'%');L.rs[0].classList.toggle('on',qv<.5);L.rs[1].classList.toggle('on',qv>=.5);
}

/* ---------- Ouverture / fermeture ---------- */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{root:lcs,threshold:.1});
const vio=new IntersectionObserver(es=>es.forEach(e=>{const f=e.target._lcv;if(f)f(e.isIntersecting)}),{root:lcs,rootMargin:'12% 0px'});
const rzo=typeof ResizeObserver==='function'?new ResizeObserver(es=>es.forEach(e=>{const f=e.target._lcr;if(f)f()})):null;

async function start(){
  if(started)return;started=true;
  loadFonts();threeOK=loadThree()||await loadThreeCDN();
  qa('img[data-lca]').forEach(i=>{i.src=LCA[i.dataset.lca]});
  qa('.lc-rev').forEach(e=>rio.observe(e));
  qa('.lc-kit').forEach(s=>{const k=buildKit(s);kits.push(k)});
  await Promise.all([...kits.map(initKit),initLogo()]);
  kits.forEach(k=>{vio.observe(k.stage);if(rzo){k.stage._lcr=()=>k.view.size();rzo.observe(k.stage)}});
  vio.observe(L.sec);if(rzo){L.stage._lcr=()=>L.view&&L.view.size();rzo.observe(L.stage)}
  ready=true;
}
let oc={x:0,y:0,r:60},from=null;
function openLC(el){
  if(lcOpen)return;lcOpen=true;from=(el&&el.nodeType===1)?el:orb;
  const r=from.getBoundingClientRect();oc={x:r.left+r.width/2,y:r.top+r.height/2,r:Math.min(r.width,r.height)/2};
  const R=Math.hypot(Math.max(oc.x,innerWidth-oc.x),Math.max(oc.y,innerHeight-oc.y))+24;
  lc.hidden=false;lcs.scrollTop=0;if(nv)nv.pause();if(from===orb)orb.classList.add('go');
  const bl=q('#lcClose span+span');if(bl)bl.textContent=from===orb?'Direction artistique':(from.closest&&from.closest('#s-win')?'Win Project':'Nouveauté');
  mainEl.inert=true;navEl.inert=true;
  if(RM){lc.style.clipPath='none'}
  else{
    lc.style.transition='none';lc.style.clipPath='circle('+oc.r+'px at '+oc.x+'px '+oc.y+'px)';lc.getBoundingClientRect();
    lc.style.transition='clip-path .9s cubic-bezier(.65,0,.2,1)';lc.style.clipPath='circle('+R+'px at '+oc.x+'px '+oc.y+'px)';
    clearTimeout(openLC.t);openLC.t=setTimeout(()=>{if(lcOpen){lc.style.transition='';lc.style.clipPath='none'}},960);
  }
  start();
  try{q('#lcX').focus({preventScroll:true})}catch(e){}
}
function closeLC(){
  if(!lcOpen)return;lcOpen=false;
  clearTimeout(openLC.t);mainEl.inert=false;navEl.inert=false;
  const o=from||orb,fin=()=>{lc.hidden=true;nvRun(typeof cur==='string'&&cur==='nouveaute');lc.style.transition='';lc.style.clipPath='';orb.classList.remove('go');try{o.focus({preventScroll:true})}catch(e){}};
  if(RM){fin();return}
  const r=o.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))+24;
  orb.classList.remove('go');
  lc.style.transition='none';lc.style.clipPath='circle('+R+'px at '+cx+'px '+cy+'px)';lc.getBoundingClientRect();
  lc.style.transition='clip-path .7s cubic-bezier(.6,0,.2,1)';lc.style.clipPath='circle('+Math.max(8,Math.min(r.width,r.height)/2)+'px at '+cx+'px '+cy+'px)';
  clearTimeout(closeLC.t);closeLC.t=setTimeout(()=>{if(!lcOpen)fin()},740);
}
q('#lcClose').onclick=q('#lcX').onclick=q('#lcClose2').onclick=closeLC;
q('#lcTop').onclick=()=>lcs.scrollTo({top:0,behavior:RM?'auto':'smooth'});
window.lcClose=closeLC;window.lcIsOpen=()=>lcOpen;

/* ---------- Section Nouveauté : carte du dernier projet ---------- */
const nw=q('#nwCard');let nwImg=false;
function nwInit(){
  if(nwImg||!nw)return;nwImg=true;
  const a=nw.querySelector('.a'),b=nw.querySelector('.b');a.src=LCA.kit_black_front;b.src=LCA.kit_red_front;
}
if(nw){
  nw.addEventListener('click',()=>openLC(nw));
  nw.addEventListener('pointermove',e=>{const r=nw.getBoundingClientRect();nw.style.setProperty('--mx',(e.clientX-r.left).toFixed(0)+'px');nw.style.setProperty('--my',(e.clientY-r.top).toFixed(0)+'px')},{passive:true});
}

/* ---------- Nouveauté : teaser vidéo ---------- */
const nv=q('#nwV'),nvF=q('#nwVid'),nvVeil=q('#nwVeil'),nvP=q('#nwPlay'),nvS=q('#nwSnd'),nvB=q('#nwBig');
let nvUser=false,nvBig=false;
function nvSync(){if(!nv)return;nvP.classList.toggle('paused',nv.paused);nvP.setAttribute('aria-label',nv.paused?'Lire la vidéo':'Mettre en pause');
  nvS.setAttribute('aria-pressed',String(!nv.muted));nvS.setAttribute('aria-label',nv.muted?'Activer le son':'Couper le son')}
function nvRun(on){if(!nv)return;
  if(on){if(!nv.getAttribute('src')){nv.src='teaser.mp4'}if(!nvUser&&!RM){const p=nv.play();p&&p.catch(()=>{nv.muted=true;nv.play().catch(()=>{})})}}
  else{nv.pause();if(nvBig)nvSize(false)}nvSync()}
function nvSize(big){
  if(!nv||big===nvBig)return;const r0=nvF.getBoundingClientRect();nvBig=big;
  nvF.classList.toggle('big',big);nvVeil.hidden=!big;requestAnimationFrame(()=>nvVeil.classList.toggle('on',big));
  nvB.setAttribute('aria-pressed',String(big));nvB.setAttribute('aria-label',big?'Réduire la vidéo':'Agrandir la vidéo');
  const r1=nvF.getBoundingClientRect();
  if(!RM&&nvF.animate)nvF.animate([{transform:'translate('+((r0.left+r0.width/2)-(r1.left+r1.width/2))+'px,'+((r0.top+r0.height/2)-(r1.top+r1.height/2))+'px) scale('+(r0.height/r1.height)+')'},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'});
  if(!big)setTimeout(()=>{if(!nvBig)nvVeil.hidden=true},460);
}
if(nv){
  nvP.onclick=()=>{if(nv.paused){nvUser=false;const p=nv.play();p&&p.catch(()=>{})}else{nvUser=true;nv.pause()}nvSync()};
  nvS.onclick=()=>{nv.muted=!nv.muted;if(!nv.muted&&nv.paused){nvUser=false;const p=nv.play();p&&p.catch(()=>{})}nvSync()};
  nvB.onclick=()=>nvSize(!nvBig);nvVeil.onclick=()=>nvSize(false);
  nv.addEventListener('play',nvSync);nv.addEventListener('pause',nvSync);nv.addEventListener('volumechange',nvSync);
  nv.addEventListener('click',()=>nvSize(!nvBig));
}
window.lcOpenFrom=el=>openLC(el);window.nwVidRun=nvRun;window.nwVidBig=()=>nvBig;window.nwVidSmall=()=>nvSize(false);

/* ---------- Bulle de cristal : suit le curseur / le doigt, grandit avec le mouvement ---------- */
const O={x:0,y:0,vx:0,vy:0,s:1,vs:0,a:0,str:0,init:false,armed:false,p0:null,hov:false,prev:''};
const P={x:0,y:0,t:0,type:'mouse',down:false};
addEventListener('pointermove',e=>{P.x=e.clientX;P.y=e.clientY;P.t=performance.now();P.type=e.pointerType||'mouse'},{passive:true});
sc.addEventListener('pointerdown',e=>{P.x=e.clientX;P.y=e.clientY;P.t=performance.now();P.type=e.pointerType||'mouse';P.down=true;O.armed=true});
addEventListener('pointerup',()=>{P.down=false});addEventListener('pointercancel',()=>{P.down=false});
sc.addEventListener('click',e=>{
  if(lcOpen||e.target.closest('nav'))return;
  const r=sc.getBoundingClientRect(),w=orb.offsetWidth*.5*O.s;
  if(e.target.closest('#orb')||Math.hypot(e.clientX-(r.left+O.x),e.clientY-(r.top+O.y))<w*1.25)openLC();
});
function orbTick(t,dt){
  const r=sc.getBoundingClientRect(),W=r.width,H=r.height,base=orb.offsetWidth,f=Math.min(dt*60,3),R=base*.5;
  const portrait=W/H<.85;
  const ax=W*(portrait?.68:.8)+(RM?0:Math.cos(t*.00042)*W*.016),ay=H*(portrait?.24:.19)+(RM?0:Math.sin(t*.00042)*H*.02+Math.sin(t*.0011)*4);
  if(!O.init){O.x=ax;O.y=ay;O.vx=O.vy=0;O.s=1;O.vs=0;O.init=true;O.p0={x:P.x,y:P.y}}
  const moved=O.p0&&Math.hypot(P.x-O.p0.x,P.y-O.p0.y)>4;
  const live=moved&&P.t&&performance.now()-P.t<8000&&(P.type!=='touch'||P.down);
  const px=P.x-r.left,py=P.y-r.top,dx=px-O.x,dy=py-O.y,d=Math.hypot(dx,dy);
  const nr=live?1-sst(R*1.05,R*3.4,d):0;O.near=(O.near||0)+(nr-(O.near||0))*.12*f;
  let tx=ax,ty=ay;
  if(O.near>.01){const pull=Math.min(Math.hypot(px-ax,py-ay)*.2,R*.4)*O.near,dd=Math.hypot(px-ax,py-ay)||1;tx+=(px-ax)/dd*pull;ty+=(py-ay)/dd*pull}
  if(RM){O.x=tx;O.y=ty}
  else{O.vx+=(tx-O.x)*.05*f;O.vy+=(ty-O.y)*.05*f;const dm=Math.pow(.82,f);O.vx*=dm;O.vy*=dm;O.x+=O.vx*f;O.y+=O.vy*f}
  O.hov=live&&d<R*1.08*O.s;
  const ts=1+O.near*.12+(O.hov?.08:0)+(P.down&&O.hov?.05:0)+(RM?0:Math.sin(t*.0014)*.018);
  if(RM)O.s=ts;else{O.vs+=(ts-O.s)*.1*f;O.vs*=Math.pow(.8,f);O.s+=O.vs*f}
  const hi=clamp(.32+O.near*.6+(O.hov?.08:0),.3,1);
  orb.style.transform='translate3d('+O.x.toFixed(1)+'px,'+O.y.toFixed(1)+'px,0) scale('+O.s.toFixed(3)+')';
  orb.style.setProperty('--a','0rad');orb.style.setProperty('--sx','1');orb.style.setProperty('--sy','1');
  const tl=O.near*Math.min(1,d/(R*3));
  orb.style.setProperty('--px',clamp(dx*.05,-9,9)*tl+'px');orb.style.setProperty('--py',clamp(dy*.05,-9,9)*tl+'px');
  orb.style.setProperty('--hi',hi.toFixed(2));orb.style.setProperty('--s',O.s.toFixed(3));orb.style.setProperty('--near',O.near.toFixed(3));
  // lune en orbite sur l'anneau incliné
  const ma=RM?2.2:t*.00065,mx0=Math.cos(ma)*R*1.66,my0=Math.sin(ma)*R*.34,cr=Math.cos(-.279),sr=Math.sin(-.279);
  orb.style.setProperty('--mx',(mx0*cr-my0*sr).toFixed(1)+'px');orb.style.setProperty('--my',(mx0*sr+my0*cr).toFixed(1)+'px');
  orb.style.setProperty('--mz',Math.sin(ma)>0?'4':'-1');orb.style.setProperty('--ms',(.8+.35*(Math.sin(ma)*.5+.5)).toFixed(2));
  orb.classList.toggle('hov',O.hov);
}
let lt0=0,seen=false;
window.lcTick=function(t){
  const dt=Math.min(.05,(t-lt0)/1000||.016);lt0=t;
  const c=typeof cur==='string'?cur:'';
  if(c!==O.prev){if(c==='direction')O.init=false;if(c==='nouveaute')nwInit();nvRun(c==='nouveaute');if((c==='direction'||c==='nouveaute')&&!seen){seen=true;setTimeout(()=>{loadFonts();loadThree()},1400)}O.prev=c}
  if(c==='direction'&&!lcOpen&&!(window.ctIsOpen&&ctIsOpen()))orbTick(t,dt);
  if(lcOpen&&ready){
    const mx=lcs.scrollHeight-lcs.clientHeight;progEl.style.setProperty('--p',mx>0?(lcs.scrollTop/mx).toFixed(4):0);
    if(L.vis)updLogo(t,dt);
    for(const k of kits)if(k.vis)updKit(k,dt);
  }
};
window.__lc={open:openLC,close:closeLC,kits,L,O,P,get ready(){return ready}};
})();
