/* ===== ASPTT La Ciotat (projet fictif et conceptuel) · planète de cristal, page projet, écusson et maillot 3D ===== */
(function(){
'use strict';
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const ct=q('#ct'),cts=q('#cts'),orb=q('#orb3'),sc=q('#s-direction'),mainEl=q('main'),navEl=q('nav'),progEl=q('#ctProg'),bgEl=q('.ct-bg');
if(!ct||!cts||!orb||!sc)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};

/* ---------- images (fichiers voisins de la page) ---------- */
const CTA={club:'asptt/club.webp',old:'asptt/logo_old.webp',nw:'asptt/logo_new.webp',front:'asptt/kit_front.webp',back:'asptt/kit_back.webp',depth:'asptt/kit_depth.png'};

/* ---------- points d'ancrage sur le maillot (pixels du cadre commun 720 × 883 ; dos : image miroir) ---------- */
const CTK={w:720,h:883,thick:.15,dots:[
  {g:'ecu',side:'front',x:480,y:206,n:'01',c:'01',t:'Écusson côté cœur',d:'Le nouvel écusson prend place côté cœur : trois portes entre les tours blanches, la crosse et la sardine en or.'},
  {g:'bandes',side:'front',x:258,y:422,n:'02',c:'02',t:'Deux bandes noires',d:'Elles encadrent le col et s’écartent vers l’ourlet, comme le sillage d’un bateau qui quitte le port.'},
  {g:'bandes',side:'front',x:473,y:696,n:'02',c:'02',t:'Le sillage',d:'Vers l’ourlet, les deux bandes s’écartent : c’est le sillage du bateau qui quitte le port.'},
  {g:'col',side:'front',x:368,y:88,n:'03',c:'03',t:'Le col',d:'Bordé de noir, avec sa petite fente en V, il est encadré par les deux bandes.'},
  {g:'puma',side:'front',x:239,y:194,n:'04',c:'04',t:'Équipementier',d:'Le logo de l’équipementier se place sur la poitrine, face à l’écusson. Marque citée à titre indicatif : elle appartient à son détenteur.'},
  {g:'num',side:'back',x:357,y:300,n:'05',c:'05',t:'Le numéro 13',d:'Au dos, le bleu uni fait ressortir le numéro. Le 13 évoque les Bouches-du-Rhône.'},
  {g:'ville',side:'back',x:357,y:58,n:'06',c:'06',t:'Marquage La Ciotat',d:'Le nom de la ville, en capitales blanches, marque la nuque.'}
]};

/* ---------- chargement paresseux ---------- */
function loadFonts(){
  if(q('#ctfonts'))return;
  const l=document.createElement('link');l.id='ctfonts';l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=IBM+Plex+Mono:wght@400;500&family=Montserrat:wght@400;500;600;700&display=swap';
  document.head.append(l);
}
const loadImg=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
let ctOpen=false,started=false,ready=false,threeOK=false,kit=null;
const L={sec:q('#ctl'),cv:q('#ctLogoCv'),stage:q('.ct-logo-stage'),co:q('.ct-caps .o'),cn:q('.ct-caps .n'),rail:q('#ctRail'),rs:qa('.ct-rail span'),view:null,vis:false,nx:0,ny:0,has:false};

/* ---------- maillot : version à plat (repli sans WebGL) ---------- */
function flatKit(k){
  const {cfg,stage}=k,img=stage.querySelector('.ct-flat'),flip=stage.querySelector('.ct-flip');
  k.cv.hidden=true;img.hidden=false;flip.hidden=false;img.style.aspectRatio=cfg.w+'/'+cfg.h;
  let side='front';
  const set=s=>{side=s;img.src=s==='back'?CTA.back:CTA.front;img.style.transform='translate(-50%,-50%)'+(s==='back'?' scaleX(-1)':'')};
  set('front');flip.onclick=()=>set(side==='front'?'back':'front');
  return{state:{yaw:0,idle:0,target:null},size(){},tick(){},focus(i){set(cfg.dots[i].side)},turnTo(a){set(Math.cos(a)>=0?'front':'back')},nudge(){set(side==='front'?'back':'front')},
    project(i){const d=cfg.dots[i];if(d.side!==side)return{x:0,y:0,vis:0};
      const r=img.getBoundingClientRect(),sr=stage.getBoundingClientRect(),fx=side==='back'?1-d.x/cfg.w:d.x/cfg.w;
      return{x:r.left-sr.left+fx*r.width,y:r.top-sr.top+d.y/cfg.h*r.height,vis:1}}};
}
function buildKit(sec){
  const cfg=CTK,stage=sec.querySelector('.ct-kit-stage'),layer=stage.querySelector('.hs-layer'),chips=sec.querySelector('.ct-chips');
  const k={cfg,sec,stage,cv:stage.querySelector('canvas'),view:null,vis:false,pin:-1,px:null,py:null,els:[],pos:cfg.dots.map(()=>({x:0,y:0,vis:0})),act:-2,chipEls:{}};
  cfg.dots.forEach((d,i)=>{
    const b=document.createElement('button');b.type='button';b.className='hs';b.dataset.dot=i;
    b.setAttribute('aria-label','Référence '+d.n+' : '+d.t);b.innerHTML='<i></i>';
    b.addEventListener('click',e=>{e.stopPropagation();k.pin=k.pin===i?-1:i});
    layer.append(b);k.els.push(b)});
  const line=document.createElement('i');line.className='hs-line';layer.append(line);k.line=line;
  const card=document.createElement('div');card.className='hs-card glass';card.setAttribute('aria-live','polite');layer.append(card);k.card=card;
  const seen=new Set();
  cfg.dots.forEach((d,i)=>{
    if(seen.has(d.g))return;seen.add(d.g);
    const li=document.createElement('li'),c=document.createElement('button');c.type='button';c.className='ct-chip';
    c.innerHTML='<b>'+d.c+'</b>'+d.t;c.onclick=()=>{k.pin=i;if(k.view)k.view.focus(i)};
    li.append(c);chips.append(li);k.chipEls[d.g]=c});
  stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=stage.getBoundingClientRect();k.px=e.clientX-r.left;k.py=e.clientY-r.top});
  stage.addEventListener('pointerleave',()=>{k.px=null});
  let dn=null;
  stage.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,t:e.target};if(!e.target.closest('.hs,.ct-flip'))stage.classList.add('dr')});
  const end=e=>{stage.classList.remove('dr');if(dn&&e.type==='pointerup'){const mv=Math.hypot(e.clientX-dn.x,e.clientY-dn.y);if(mv<6&&!dn.t.closest('.hs,.ct-flip'))k.pin=-1}dn=null};
  stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
  stage.addEventListener('keydown',e=>{if(!k.view)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){k.view.nudge(e.key==='ArrowLeft'?-1:1);e.preventDefault()}});
  stage._ctv=v=>{k.vis=v};
  return k;
}
async function initKit(k){
  const c=k.cfg;let view=null;
  if(threeOK){try{view=await LCSB3D.createKit({THREE,canvas:k.cv,drag:k.stage,w:c.w,h:c.h,thick:c.thick,depth:CTA.depth,front:CTA.front,back:CTA.back,dots:c.dots,reduced:RM,
    light:{sky:0xeaf6ff,ground:0x123a5e,key:0xf2f9ff,rim:0x6fc4ff},backTint:0x4d79ad})}catch(e){console.warn('maillot 3D indisponible',e);view=null}}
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
    let pick=cand[0];for(const c2 of cand){if(!hit(c2[0],c2[1])){pick=c2;break}}
    const x=pick[0],y=pick[1];c.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
    const qx=clamp(p.x,x,x+cw),qy=clamp(p.y,y,y+ch),dx=qx-p.x,dy=qy-p.y,len=Math.hypot(dx,dy);
    k.line.style.width=len.toFixed(1)+'px';k.line.style.transform='translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0) rotate('+Math.atan2(dy,dx).toFixed(4)+'rad)';
  }
}

/* ---------- écussons : actuel -> proposé au défilement ---------- */
async function initLogo(){
  if(threeOK){try{L.view=await LCSB3D.createLogos({THREE,canvas:L.cv,oldSrc:CTA.old,newSrc:CTA.nw,edge:[.62,.9,1]})}catch(e){console.warn('écussons 3D indisponibles',e);L.view=null}}
  if(!L.view){L.cv.hidden=true;const o=q('.ct-lf.o'),n=q('.ct-lf.n');o.src=CTA.old;n.src=CTA.nw;o.hidden=n.hidden=false}
  L.stage.addEventListener('pointermove',e=>{const r=L.stage.getBoundingClientRect();L.nx=((e.clientX-r.left)/r.width-.5)*2;L.ny=((e.clientY-r.top)/r.height-.5)*2;L.has=true});
  L.stage.addEventListener('pointerleave',()=>{L.has=false});
  L.stage._ctv=v=>{L.vis=v};L.sec._ctv=v=>{L.vis=v};
}
function updLogo(t,dt){
  const h=Math.max(1,L.sec.offsetHeight-cts.clientHeight),p=clamp((cts.scrollTop-L.sec.offsetTop)/h,0,1),qv=sst(.1,.9,p);
  const nx=L.has?L.nx:(RM?0:Math.sin(t*.0007)*.5),ny=L.has?L.ny:(RM?0:Math.cos(t*.0009)*.22);
  if(L.view){L.view.setProgress(qv);L.view.setPointer(nx,ny);L.view.tick(dt)}
  else{q('.ct-lf.o').style.opacity=1-sst(.25,.75,qv);q('.ct-lf.n').style.opacity=sst(.25,.75,qv)}
  L.co.classList.toggle('on',qv<.5);L.cn.classList.toggle('on',qv>=.5);
  L.rail.style.setProperty('--q',(qv*100).toFixed(1)+'%');L.rs[0].classList.toggle('on',qv<.5);L.rs[1].classList.toggle('on',qv>=.5);
}

/* ---------- ouverture / fermeture : la planète s'ouvre en portail ---------- */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{root:cts,threshold:.1});
const vio=new IntersectionObserver(es=>es.forEach(e=>{const f=e.target._ctv;if(f)f(e.isIntersecting)}),{root:cts,rootMargin:'12% 0px'});
const rzo=typeof ResizeObserver==='function'?new ResizeObserver(es=>es.forEach(e=>{const f=e.target._ctr;if(f)f()})):null;
async function start(){
  if(started)return;started=true;
  loadFonts();threeOK=window.lcThree?await window.lcThree():false;
  qa('img[data-ct]').forEach(i=>{i.src=CTA[i.dataset.ct]});
  qa('.ct-rev').forEach(e=>rio.observe(e));
  kit=buildKit(q('#ctk'));
  await Promise.all([initKit(kit),initLogo()]);
  vio.observe(kit.stage);if(rzo){kit.stage._ctr=()=>kit.view.size();rzo.observe(kit.stage)}
  vio.observe(L.sec);if(rzo){L.stage._ctr=()=>L.view&&L.view.size();rzo.observe(L.stage)}
  ready=true;
}
let from=null;
function openCT(el){
  if(ctOpen)return;ctOpen=true;from=(el&&el.nodeType===1)?el:orb;
  const r=from.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,r0=Math.min(r.width,r.height)/2;
  const R=Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))+24;
  ct.hidden=false;cts.scrollTop=0;window.nwVidRun&&window.nwVidRun(false);if(from===orb)orb.classList.add('go');
  const bl=q('#ctClose span+span');if(bl)bl.textContent=from===orb?'Direction artistique':(from.closest&&from.closest('#s-win')?'Win Project':'Nouveauté');
  mainEl.inert=true;navEl.inert=true;
  if(RM){ct.style.clipPath='none'}
  else{
    ct.style.transition='none';ct.style.clipPath='circle('+r0+'px at '+cx+'px '+cy+'px)';ct.getBoundingClientRect();
    ct.style.transition='clip-path .9s cubic-bezier(.65,0,.2,1)';ct.style.clipPath='circle('+R+'px at '+cx+'px '+cy+'px)';
    clearTimeout(openCT.t);openCT.t=setTimeout(()=>{if(ctOpen){ct.style.transition='';ct.style.clipPath='none'}},960);
  }
  start();
  try{q('#ctX').focus({preventScroll:true})}catch(e){}
}
function closeCT(){
  if(!ctOpen)return;ctOpen=false;
  clearTimeout(openCT.t);mainEl.inert=false;navEl.inert=false;
  const o=from||orb,fin=()=>{ct.hidden=true;window.nwVidRun&&window.nwVidRun(typeof cur==='string'&&cur==='nouveaute');ct.style.transition='';ct.style.clipPath='';orb.classList.remove('go');try{o.focus({preventScroll:true})}catch(e){}};
  if(RM){fin();return}
  const r=o.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))+24;
  orb.classList.remove('go');
  ct.style.transition='none';ct.style.clipPath='circle('+R+'px at '+cx+'px '+cy+'px)';ct.getBoundingClientRect();
  ct.style.transition='clip-path .7s cubic-bezier(.6,0,.2,1)';ct.style.clipPath='circle('+Math.max(8,Math.min(r.width,r.height)/2)+'px at '+cx+'px '+cy+'px)';
  clearTimeout(closeCT.t);closeCT.t=setTimeout(()=>{if(!ctOpen)fin()},740);
}
q('#ctClose').onclick=q('#ctX').onclick=q('#ctClose2').onclick=closeCT;
q('#ctTop').onclick=()=>cts.scrollTo({top:0,behavior:RM?'auto':'smooth'});
window.ctOpen=openCT;window.ctClose=closeCT;window.ctIsOpen=()=>ctOpen;

/* ---------- photo d'équipe : reflet et inclinaison du verre ---------- */
const ph=q('.ct-photo');
if(ph){
  ph.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=ph.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    ph.style.setProperty('--mx',(x*100).toFixed(1)+'%');ph.style.setProperty('--my',(y*100).toFixed(1)+'%');
    if(!RM){ph.style.setProperty('--ry',((x-.5)*6).toFixed(2)+'deg');ph.style.setProperty('--rx',((.5-y)*5).toFixed(2)+'deg')}},{passive:true});
  ph.addEventListener('pointerleave',()=>{ph.style.setProperty('--rx','0deg');ph.style.setProperty('--ry','0deg')});
}

/* ---------- Nouveauté : carte du dernier projet ---------- */
const nw=q('#nwCT');
if(nw){
  nw.addEventListener('click',()=>openCT(nw));
  nw.addEventListener('pointermove',e=>{const r=nw.getBoundingClientRect();nw.style.setProperty('--mx',(e.clientX-r.left).toFixed(0)+'px');nw.style.setProperty('--my',(e.clientY-r.top).toFixed(0)+'px')},{passive:true});
}

/* ---------- planète de cristal : flotte dans le ciel, s'approche du curseur ---------- */
const O={x:0,y:0,vx:0,vy:0,s:1,vs:0,init:false,near:0,hov:false,p0:null};
const P={x:-1e4,y:-1e4,t:0,type:'mouse',down:false};
addEventListener('pointermove',e=>{P.x=e.clientX;P.y=e.clientY;P.t=performance.now();P.type=e.pointerType||'mouse'},{passive:true});
addEventListener('pointerdown',e=>{P.x=e.clientX;P.y=e.clientY;P.t=performance.now();P.type=e.pointerType||'mouse';P.down=true},{passive:true});
addEventListener('pointerup',()=>{P.down=false});addEventListener('pointercancel',()=>{P.down=false});
orb.addEventListener('click',e=>{e.stopPropagation();openCT()});
function orbTick(t,dt){
  const r=sc.getBoundingClientRect(),W=r.width,H=r.height,R=orb.offsetWidth*.5,f=Math.min(dt*60,3),portrait=W/H<.85;
  const ax=W*(portrait?.27:.2)+(RM?0:Math.sin(t*.00041+2)*W*.014),ay=H*(portrait?.17:.25)+(RM?0:Math.cos(t*.00039+1)*H*.016+Math.sin(t*.0012)*3);
  if(!O.init){O.x=ax;O.y=ay;O.init=true;O.p0={x:P.x,y:P.y}}
  const moved=O.p0&&Math.hypot(P.x-O.p0.x,P.y-O.p0.y)>4,live=moved&&P.t&&performance.now()-P.t<8000&&(P.type!=='touch'||P.down);
  const px=P.x-r.left,py=P.y-r.top,dx=px-O.x,dy=py-O.y,d=Math.hypot(dx,dy);
  O.near+=((live?1-sst(R*1.05,R*3.4,d):0)-O.near)*.12*f;
  let tx=ax,ty=ay;if(O.near>.01){const dd=Math.hypot(px-ax,py-ay)||1,pull=Math.min(dd*.2,R*.4)*O.near;tx+=(px-ax)/dd*pull;ty+=(py-ay)/dd*pull}
  if(RM){O.x=tx;O.y=ty}else{O.vx+=(tx-O.x)*.05*f;O.vy+=(ty-O.y)*.05*f;const dm=Math.pow(.82,f);O.vx*=dm;O.vy*=dm;O.x+=O.vx*f;O.y+=O.vy*f}
  O.hov=live&&d<R*1.08*O.s;if(O.near>.3)loadFonts();
  const ts=1+O.near*.12+(O.hov?.08:0)+(RM?0:Math.sin(t*.0013+3)*.018);if(RM)O.s=ts;else{O.vs+=(ts-O.s)*.1*f;O.vs*=Math.pow(.8,f);O.s+=O.vs*f}
  orb.style.transform='translate3d('+O.x.toFixed(1)+'px,'+O.y.toFixed(1)+'px,0) scale('+O.s.toFixed(3)+')';
  const tl=O.near*Math.min(1,d/(R*3));
  orb.style.setProperty('--px',clamp(dx*.05,-9,9)*tl+'px');orb.style.setProperty('--py',clamp(dy*.05,-9,9)*tl+'px');
  orb.style.setProperty('--hi',clamp(.32+O.near*.6+(O.hov?.08:0),.3,1).toFixed(2));orb.style.setProperty('--near',O.near.toFixed(3));orb.style.setProperty('--s',O.s.toFixed(3));
  const ma=RM?3:t*.0007+4,mx0=Math.cos(ma)*R*1.66,my0=Math.sin(ma)*R*.34,cr=Math.cos(-.14),sr=Math.sin(-.14);
  orb.style.setProperty('--mx',(mx0*cr-my0*sr).toFixed(1)+'px');orb.style.setProperty('--my',(mx0*sr+my0*cr).toFixed(1)+'px');
  orb.style.setProperty('--mz',Math.sin(ma)>0?'4':'-1');orb.style.setProperty('--ms',(.8+.35*(Math.sin(ma)*.5+.5)).toFixed(2));
  orb.classList.toggle('hov',O.hov);
}
let t0=0,seen=false,lastP=-1;
window.ctTick=function(t){
  const dt=Math.min(.05,(t-t0)/1000||.016);t0=t;
  const c=typeof cur==='string'?cur:'';
  if(c==='direction'&&!ctOpen&&!(window.lcIsOpen&&lcIsOpen())&&!(window.f44IsOpen&&f44IsOpen())){orbTick(t,dt);if(!seen){seen=true;setTimeout(loadFonts,1500)}}
  if(c!=='direction')O.init=false;
  if(ctOpen&&ready){
    const mx=cts.scrollHeight-cts.clientHeight,p=mx>0?clamp(cts.scrollTop/mx,0,1):0;
    if(Math.abs(p-lastP)>.0015){lastP=p;const v=p.toFixed(4);progEl.style.setProperty('--p',v);bgEl.style.setProperty('--p',v)}
    if(L.vis)updLogo(t,dt);
    if(kit&&kit.vis)updKit(kit,dt);
  }
};
window.__ct={open:openCT,close:closeCT,get kit(){return kit},L,O,get ready(){return ready}};
})();
