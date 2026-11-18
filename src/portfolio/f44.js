/* ===== Ferrari F44 : planète + carnet De Vinci → liquid glass ===== */
(function(){
'use strict';
const M=/*F44META*/null;
const q=s=>document.querySelector(s),qa=(s,r)=>[...(r||document).querySelectorAll(s)];
const box=q('#f44'),fxs=q('#fxs'),orb=q('#orb2'),sc=q('#s-direction');if(!box||!orb||!M)return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,lerp=(a,b,t)=>a+(b-a)*t;
let open=false,fontsOK=false;
function fonts(){if(fontsOK)return;fontsOK=true;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=La+Belle+Aurore&display=swap';document.head.append(l)}

/* ---------- planète F44 ---------- */
const O={x:0,y:0,vx:0,vy:0,s:1,vs:0,init:false,near:0,hov:false,p0:null};
const P={x:-1e4,y:-1e4,t:0,type:'mouse',down:false};
addEventListener('pointermove',e=>{P.x=e.clientX;P.y=e.clientY;P.t=performance.now();P.type=e.pointerType||'mouse'},{passive:true});
addEventListener('pointerdown',e=>{P.x=e.clientX;P.y=e.clientY;P.t=performance.now();P.type=e.pointerType||'mouse';P.down=true},{passive:true});
addEventListener('pointerup',()=>{P.down=false});addEventListener('pointercancel',()=>{P.down=false});
orb.addEventListener('click',e=>{e.stopPropagation();openF44()});
function orbTick(t,dt){
  const r=sc.getBoundingClientRect(),W=r.width,H=r.height,R=orb.offsetWidth*.5,f=Math.min(dt*60,3),portrait=W/H<.85;
  const ax=W*(portrait?.27:.15)+(RM?0:Math.sin(t*.00037)*W*.014),ay=H*(portrait?.635:.76)+(RM?0:Math.cos(t*.00037)*H*.016+Math.sin(t*.0013)*3);
  if(!O.init){O.x=ax;O.y=ay;O.init=true;O.p0={x:P.x,y:P.y}}
  const moved=O.p0&&Math.hypot(P.x-O.p0.x,P.y-O.p0.y)>4,live=moved&&P.t&&performance.now()-P.t<8000&&(P.type!=='touch'||P.down);
  const px=P.x-r.left,py=P.y-r.top,dx=px-O.x,dy=py-O.y,d=Math.hypot(dx,dy);
  O.near+=((live?1-sst(R*1.05,R*3.4,d):0)-O.near)*.12*f;
  let tx=ax,ty=ay;if(O.near>.01){const dd=Math.hypot(px-ax,py-ay)||1,pull=Math.min(dd*.2,R*.4)*O.near;tx+=(px-ax)/dd*pull;ty+=(py-ay)/dd*pull}
  if(RM){O.x=tx;O.y=ty}else{O.vx+=(tx-O.x)*.05*f;O.vy+=(ty-O.y)*.05*f;const dm=Math.pow(.82,f);O.vx*=dm;O.vy*=dm;O.x+=O.vx*f;O.y+=O.vy*f}
  O.hov=live&&d<R*1.08*O.s;if(O.near>.3)fonts();
  const ts=1+O.near*.12+(O.hov?.08:0)+(RM?0:Math.sin(t*.0012+1)*.018);if(RM)O.s=ts;else{O.vs+=(ts-O.s)*.1*f;O.vs*=Math.pow(.8,f);O.s+=O.vs*f}
  orb.style.transform='translate3d('+O.x.toFixed(1)+'px,'+O.y.toFixed(1)+'px,0) scale('+O.s.toFixed(3)+')';
  const tl=O.near*Math.min(1,d/(R*3));
  orb.style.setProperty('--px',clamp(dx*.05,-9,9)*tl+'px');orb.style.setProperty('--py',clamp(dy*.05,-9,9)*tl+'px');
  orb.style.setProperty('--hi',clamp(.32+O.near*.6+(O.hov?.08:0),.3,1).toFixed(2));orb.style.setProperty('--near',O.near.toFixed(3));
  const ma=RM?1:t*.0006+2,mx0=Math.cos(ma)*R*1.66,my0=Math.sin(ma)*R*.34,cr=Math.cos(.244),sr=Math.sin(.244);
  orb.style.setProperty('--mx',(mx0*cr-my0*sr).toFixed(1)+'px');orb.style.setProperty('--my',(mx0*sr+my0*cr).toFixed(1)+'px');
  orb.style.setProperty('--mz',Math.sin(ma)>0?'4':'-1');orb.style.setProperty('--ms',(.8+.35*(Math.sin(ma)*.5+.5)).toFixed(2));
  orb.classList.toggle('hov',O.hov);
}

/* ---------- croquis qui se dessinent ---------- */
const imgCache={};
function loadImg(src){if(!imgCache[src]){imgCache[src]=new Promise(res=>{const i=new Image();i.decoding='async';i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src})}return imgCache[src]}
function Drawer(host,key,onDone){
  const cv=host.querySelector('canvas'),ctx=cv.getContext('2d'),pts=M.draw[key],N=pts.length/2,mk=document.createElement('canvas'),mx=mk.getContext('2d');
  let line=null,i=1,state='idle',w=0,h=0,t0=0;
  const D={start(){if(state!=='idle')return;state='load';loadImg('f44/'+key+'_line.webp').then(im=>{line=im;if(!im||RM){finish();return}size();state='run';t0=performance.now()})},
    tick(){if(state!=='run')return;
      const goal=Math.min(N,Math.ceil(N*eio(Math.min(1,(performance.now()-t0)/2800))*1.0001)),per=Math.max(1,goal-i),lw=Math.max(5,w*.014),gap=w*.07;
      mx.lineCap='round';mx.lineJoin='round';mx.lineWidth=lw;mx.strokeStyle='#000';mx.beginPath();
      let x0=pts[(i-1)*2]/1000*w,y0=pts[(i-1)*2+1]/1000*h;mx.moveTo(x0,y0);
      for(let k=0;k<per&&i<N;k++,i++){const x=pts[i*2]/1000*w,y=pts[i*2+1]/1000*h;if(Math.hypot(x-x0,y-y0)<gap)mx.lineTo(x,y);else mx.moveTo(x,y);x0=x;y0=y}
      mx.stroke();
      ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,w,h);ctx.drawImage(line,0,0,w,h);ctx.globalCompositeOperation='destination-in';ctx.drawImage(mk,0,0);ctx.globalCompositeOperation='source-over';
      ctx.fillStyle='rgba(59,36,19,.9)';ctx.beginPath();ctx.arc(x0,y0,Math.max(2,w*.003),0,6.283);ctx.fill();
      if(i>=N)finish()},
    get done(){return state==='done'}};
  function size(){const r=host.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);w=Math.max(1,Math.round(r.width*d));h=Math.max(1,Math.round(r.height*d));cv.width=mk.width=w;cv.height=mk.height=h}
  function finish(){state='done';if(line){if(!w)size();ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,w,h);ctx.drawImage(line,0,0,w,h)}
    cv.style.transition='opacity 1.6s';requestAnimationFrame(()=>{cv.style.opacity='.0'});onDone&&onDone()}
  return D;
}

/* ---------- vues éclatées ---------- */
const boards=[];
qa('.fx-ex',box).forEach(sec=>{
  const key=sec.dataset.ex,b=sec.querySelector('.fx-board'),m=M[key];
  b.style.setProperty('--ar',b.dataset.ar);
  b.innerHTML='<img class="fx-base" alt="" src="f44/'+key+'_board.webp" loading="lazy">';
  const base=b.querySelector('.fx-base');
  const lis=qa('.fx-ann li',sec),labels=lis.map(l=>l.dataset.p);
  const pcs=m.p.map((p,k)=>{
    const el=document.createElement('span');el.className='fx-pc';el.setAttribute('aria-hidden','true');
    el.style.cssText='left:'+p.x*100+'%;top:'+p.y*100+'%;width:'+p.w*100+'%;height:'+p.h*100+'%;opacity:0';
    el.innerHTML='<img alt="" src="f44/'+key+'_'+p.n+'.webp" loading="lazy">';b.append(el);
    const cx=p.x+p.w/2-.5,cy=p.y+p.h/2-.5,l=Math.hypot(cx,cy)||1,li=labels.indexOf(p.n),kk=li>=0?.15:.1;
    const sgn=(k%2?1:-1);
    let dx=cx/l*kk+(li>=0?0:sgn*.02),dy=cy/l*kk*1.25+(cy===0?-.08:0);
    dx=clamp(dx,-.02-p.x,1.02-p.x-p.w);dy=clamp(dy*1.4,-.05-p.y,1.05-p.y-p.h);
    const o={el,p,dx,dy,rot:sgn*(5+k*1.7),li,mk:null};
    if(li>=0){const mk=document.createElement('span');mk.className='fx-mk';mk.textContent=sec.classList.contains('m')?'0'+(li+1):String(li+1);mk.style.left=(p.x+p.w/2)*100+'%';mk.style.top=(p.y+p.h/2)*100+'%';b.append(mk);o.mk=mk}
    return o;
  });
  const st={sec,key,b,base,pcs,lis,a:0,va:0,tgt:0,ovr:null,ovrAt:0,prog:-1,ready:false,la:-9,hk:-1,
    show(){if(st.ready)return;st.ready=true;b.classList.add('ready');base.style.transition='opacity 1s';pcs.forEach((p,k)=>{p.el.style.transition='opacity .9s '+(RM?0:k*.08)+'s';p.el.style.opacity='1'})}};
  b.addEventListener('click',()=>{if(!st.ready)return;st.ovr=st.a>.5?0:1;st.ovrAt=fxs.scrollTop});
  b.setAttribute('role','button');b.setAttribute('tabindex','0');b.setAttribute('aria-label','Assembler ou démonter la voiture');
  b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}});
  lis.forEach((li,k)=>{li.addEventListener('pointerenter',()=>hl(st,k));li.addEventListener('pointerleave',()=>hl(st,-1))});
  boards.push(st);
});
function hl(st,k){st.hk=k;st.la=-9;st.lis.forEach((l,i)=>l.classList.toggle('on',i===k))}
function boardTick(st,dt,t){
  if(!st.ready)return;
  const tgt=st.ovr!==null?st.ovr:sst(.22,.68,st.prog);
  if(RM)st.a=tgt;else{st.va+=(tgt-st.a)*.09*Math.min(dt*60,3);st.va*=.78;st.a+=st.va}
  const a=clamp(st.a,-.1,1.1),e=clamp(1-a,0,1.1),bob=!RM&&e>.04;
  if(!bob&&Math.abs(a-st.la)<.0008)return;st.la=a;
  const mob=innerWidth<860?.7:1,W=st.b.clientWidth,H=st.b.clientHeight,T=t*.001;
  st.base.style.opacity=(.26+.74*clamp(a,0,1)).toFixed(3);
  for(let k=0;k<st.pcs.length;k++){const p=st.pcs[k];
    const fl=bob?Math.sin(T*1.1+k*1.7)*4*e:0,fr=bob?Math.sin(T*.8+k)*1.2*e:0;
    const x=p.dx*e*W*mob,y=p.dy*e*H*mob+fl;
    p.el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+(p.rot*e+fr).toFixed(2)+'deg) scale('+(1+.05*e).toFixed(3)+')';
    const hot=p.li>=0&&p.li===st.hk,f=hot?'drop-shadow(0 0 7px rgba(200,60,40,.95))':(e>.05?'drop-shadow(0 '+(10*e).toFixed(0)+'px '+(12*e).toFixed(0)+'px rgba(40,22,8,'+(.35*e).toFixed(2)+'))':'none');
    if(p.f!==f){p.el.style.filter=f;p.f=f}
    if(p.mk){p.mk.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';p.mk.style.opacity=(.25+.75*Math.min(1,e)).toFixed(2)}
  }
}

/* ---------- défilement ---------- */
const coverDraw=(()=>{const h=q('.fx-draw',box);return h?Drawer(h,h.dataset.draw,()=>h.classList.add('done')):null})();
const trans=q('#fxTrans'),year=q('#fxYear'),prog=q('#fxProg'),part=q('#fxPart'),reveal=q('.fx-reveal',box);
qa('.fx-draw',box).forEach(h=>h.style.setProperty('--ar',h.dataset.ar));
let io=null,lastOld='';
function onScroll(){
  const st=fxs.scrollTop,vh=fxs.clientHeight,max=fxs.scrollHeight-vh;
  prog.style.width=(max>0?st/max*100:0)+'%';
  const tt=(st-trans.offsetTop)/(trans.offsetHeight-vh),old=1-sst(.18,.62,tt),os=old.toFixed(3);
  if(os!==lastOld){lastOld=os;box.style.setProperty('--old',os);box.classList.toggle('dk',old<.5);box.classList.toggle('po',old>=.999);box.classList.toggle('mo',old<=.001);part.textContent=old<.5?'· le présent':'· le carnet'}
  year.textContent=Math.round(1987+(2026-1987)*sst(.1,.75,tt));
  trans.style.setProperty('--nw',sst(.45,.75,tt).toFixed(2));trans.style.setProperty('--lg',sst(.3,.7,tt).toFixed(2));
  trans.style.setProperty('--lc',old>.5?'#3b2413':'#c9f4f8');trans.style.setProperty('--tc',old>.5?'#6b4a2c':'#c9c9d2');
  for(const b of boards){
    b.prog=(st-b.sec.offsetTop)/(b.sec.offsetHeight-vh);
    if(b.ovr!==null&&Math.abs(st-b.ovrAt)>70)b.ovr=null;
    if(b.sec.offsetTop-st<vh*.9)b.show();
  }
  if(reveal){const r=(st-reveal.offsetTop+vh)/(reveal.offsetHeight+vh);reveal.style.setProperty('--rv',clamp(r,0,1).toFixed(3))}
}
fxs.addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',()=>{if(open)onScroll()});

/* ---------- ouverture / fermeture (portail depuis la planète) ---------- */
let from=null;
function openF44(el){
  if(open)return;open=true;fonts();from=(el&&el.nodeType===1)?el:orb;
  const r=from.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))+24;
  box.hidden=false;fxs.scrollTop=0;if(from===orb)orb.classList.add('go');window.nwVidRun&&window.nwVidRun(false);
  const lbl=from===orb?'Direction artistique':(from.closest&&from.closest('#s-win')?'Win Project':'Nouveauté');q('#fxClose span+span').textContent=lbl;q('#fxClose2').textContent='← '+lbl;
  q('main').inert=true;q('nav').inert=true;
  if(!io){io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{root:fxs,threshold:.12});qa('.fx-rv',box).forEach(el=>io.observe(el))}
  onScroll();
  if(RM){box.style.clipPath=''}else{box.style.transition='none';box.style.clipPath='circle('+Math.min(r.width,r.height)/2+'px at '+cx+'px '+cy+'px)';box.offsetWidth;box.style.transition='clip-path 1.1s cubic-bezier(.7,0,.2,1)';box.style.clipPath='circle('+R+'px at '+cx+'px '+cy+'px)'}
  setTimeout(()=>{coverDraw&&coverDraw.start()},RM?0:700);
  setTimeout(()=>{try{q('#fxClose').focus({preventScroll:true})}catch(e){}},400);
}
function closeF44(){
  if(!open)return;open=false;q('main').inert=false;q('nav').inert=false;
  const o=from||orb,r=o.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const fin=()=>{box.hidden=true;box.style.transition='';box.style.clipPath='';orb.classList.remove('go');window.nwVidRun&&window.nwVidRun(typeof cur==='string'&&cur==='nouveaute');try{o.focus({preventScroll:true})}catch(e){}};
  if(RM){fin();return}
  box.style.transition='clip-path .9s cubic-bezier(.7,0,.2,1)';box.style.clipPath='circle('+Math.max(8,Math.min(r.width,r.height)/2)+'px at '+cx+'px '+cy+'px)';setTimeout(fin,900);
}
q('#fxClose').onclick=closeF44;q('#fxX').onclick=closeF44;q('#fxClose2').onclick=closeF44;
q('#fxTop').onclick=()=>fxs.scrollTo({top:0,behavior:RM?'auto':'smooth'});
{const nc=q('#nwF44');if(nc){nc.addEventListener('click',()=>openF44(nc));nc.addEventListener('pointermove',e=>{const r=nc.getBoundingClientRect();nc.style.setProperty('--mx',(e.clientX-r.left).toFixed(0)+'px');nc.style.setProperty('--my',(e.clientY-r.top).toFixed(0)+'px')},{passive:true})}}
window.f44IsOpen=()=>open;window.f44Close=closeF44;window.f44Open=openF44;

let lt=0,seen=false;
window.f44Tick=function(t){
  const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;const c=typeof cur==='string'?cur:'';
  if(c==='direction'&&!open&&!(window.lcIsOpen&&lcIsOpen())&&!(window.ctIsOpen&&ctIsOpen())){orbTick(t,dt);if(!seen){seen=true;setTimeout(fonts,1500)}}
  else if(c!=='direction')O.init=false;
  if(!open)return;
  coverDraw&&coverDraw.tick();
  for(const b of boards){const r=b.sec.offsetTop-fxs.scrollTop;if(r<fxs.clientHeight*1.2&&r>-b.sec.offsetHeight)boardTick(b,dt,t)}
};
window.__f44={boards,O,get open(){return open}};
})();
