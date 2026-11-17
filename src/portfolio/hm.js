/* ===== Accueil · l'horizon fend l'écran, un amas d'étoiles forme l'arche, DAWN STUDIO apparaît ===== */
(function(){
'use strict';
const cv=document.querySelector('body>canvas'),sec=document.querySelector('#s-accueil');if(!cv||!sec)return;
const ctx=cv.getContext('2d');
const RMq=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
let seed=1302;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
const gauss=()=>{let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)};
const COL=['#8b5cf6','#a98bff','#c9b8ff','#c9f4f8','#ffffff','#7fe9f2','#6d3fe0'];
const B=COL.map(()=>[]);
const dot=(x,y,s,a,c)=>{if(a>.012)B[c].push(x,y,s,a)};
function flush(){for(let c=0;c<B.length;c++){const b=B[c];if(!b.length)continue;ctx.fillStyle=COL[c];for(let i=0;i<b.length;i+=4){const s=b[i+2];ctx.globalAlpha=b[i+3]>1?1:b[i+3];ctx.fillRect(b[i]-s/2,b[i+1]-s/2,s,s)}b.length=0}ctx.globalAlpha=1}

/* sprites lumineux pour les gros astres */
const SPR=['#a98bff','#c9f4f8','#c9b8ff','#7fe9f2'].map(c=>{const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(.12,c);gr.addColorStop(.4,c+'55');gr.addColorStop(1,c+'00');g.fillStyle=gr;g.fillRect(0,0,64,64);return s});

/* ---------- données ---------- */
const SKY=[];for(let i=0;i<950;i++){const below=rnd()<.16;SKY.push({x:rnd(),y:below?.5+rnd()*.5:Math.pow(rnd(),1.1)*.5,below,s:.5+Math.pow(rnd(),3)*1.8,tw:rnd()*6.283,sp:.5+rnd()*2.2,c:rnd()<.62?4:(rnd()<.5?3:(rnd()<.5?2:1)),a:.2+rnd()*.7,d:.2+rnd()*.8})}
const BIG=[];for(let i=0;i<24;i++)BIG.push({x:rnd(),y:Math.pow(rnd(),1.3)*.46,s:6+rnd()*16,k:(rnd()*4)|0,a:.35+rnd()*.5,tw:rnd()*6.283,d:.5+rnd()*.8});
const NN=160,NX=new Float32Array(NN),NY=new Float32Array(NN),VX=new Float32Array(NN),VY=new Float32Array(NN),TX=new Float32Array(NN),TY=new Float32Array(NN);
const ARC=[];for(let i=0;i<2600;i++){const stray=rnd()<.08;const g1=gauss(),g2=gauss();ARC.push({ph:rnd(),u:stray?-Math.abs(gauss())*.9:Math.pow(rnd(),1.35),stray,sp:(.000012+rnd()*.00002)*(rnd()<.5?1:-1),c:stray?(rnd()<.5?1:2):(rnd()<.55?0:(rnd()<.6?1:(rnd()<.5?2:4))),a:stray?.15+rnd()*.3:.45+rnd()*.55,s:.8+rnd()*1.1,gx:g1*.2,gy:g2*.16,dl:rnd()*.7,sw:(rnd()<.5?1:-1)*(.15+rnd()*.25)})}
const HZ=[];for(let i=0;i<1700;i++){const x=(rnd()<.5?-1:1)*Math.pow(rnd(),.85);HZ.push({x,jy:gauss()*(.4+1.1*(1-Math.abs(x))),a:(.25+rnd()*.6)*(1-.6*Math.abs(x)),c:rnd()<.45?3:(rnd()<.5?5:4),s:.6+rnd()*1.2,tw:rnd()*6.283})}
const DISK=[];for(let i=0;i<1600;i++){const rf=1.02+Math.pow(rnd(),1.7)*1.6;DISK.push({th:rnd()*6.2832,rf,jy:gauss()*.5,c:rf<1.35?(rnd()<.5?4:3):(rnd()<.6?3:5),a:(rf<1.35?.85:.45)*(.6+rnd()*.4),s:.7+rnd()*1})}

/* ---------- état ---------- */
let W=0,H=0,D=1,hy=0,r=0,cx=0,enterT=0,prev='',lt=0,QH=1,msH=3;
const M={x:-1e4,y:-1e4,sx:-1e4,sy:-1e4,vx:0,vy:0,pres:0,in:false,t:0};
let shoot=null,nextShoot=3000,warpT=0,warpCb=null,warpDone=false;
function size(){
  W=innerWidth;H=innerHeight;D=cv.width/W||1;cx=W/2;
  const portrait=W/H<.85;hy=H*.53;r=portrait?Math.min(W*.46,H*.3):Math.min(H*.36,W*.3);
  sec.style.setProperty('--hy',hy.toFixed(1)+'px');sec.style.setProperty('--r',r.toFixed(1)+'px');
}
addEventListener('pointermove',e=>{const n=performance.now(),dt=Math.max(8,n-M.t);M.vx=M.vx*.6+(e.clientX-M.x)/dt*16*.4;M.vy=M.vy*.6+(e.clientY-M.y)/dt*16*.4;if(M.x<-9e3){M.vx=M.vy=0;M.sx=e.clientX;M.sy=e.clientY}M.x=e.clientX;M.y=e.clientY;M.t=n;M.in=true},{passive:true});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')M.in=false});
document.addEventListener('pointerleave',()=>{M.in=false});
document.addEventListener('mouseleave',()=>{M.in=false});
addEventListener('resize',()=>{if(prev==='accueil')size()});

const ang=i=>Math.PI+i/(NN-1)*Math.PI;
function nodeDisp(f){const p=f*(NN-1),i=Math.min(NN-2,p|0),k=p-i;return[NX[i]+(NX[i+1]-NX[i])*k,NY[i]+(NY[i+1]-NY[i])*k]}
function physics(dt,on){
  const Ri=r*.42,f=Math.min(dt*60,2.5);
  for(let i=0;i<NN;i++){
    const a=ang(i),px=cx+Math.cos(a)*r+NX[i],py=hy+Math.sin(a)*r+NY[i];
    if(on){const dx=px-M.x,dy=py-M.y,d=Math.hypot(dx,dy);
      if(d<Ri&&d>.1){const k=Math.pow(1-d/Ri,2);VX[i]+=(dx/d*k*Ri*.05+M.vx*k*.1)*f;VY[i]+=(dy/d*k*Ri*.05+M.vy*k*.1)*f}}
    VX[i]-=NX[i]*.055*f;VY[i]-=NY[i]*.055*f;
  }
  const dm=Math.pow(.86,f);
  for(let i=0;i<NN;i++){VX[i]*=dm;VY[i]*=dm;TX[i]=NX[i]+VX[i]*f;TY[i]=NY[i]+VY[i]*f}
  for(let i=0;i<NN;i++){const a=i?i-1:0,b=i<NN-1?i+1:NN-1;let x=TX[i]+((TX[a]+TX[b])*.5-TX[i])*.3,y=TY[i]+((TY[a]+TY[b])*.5-TY[i])*.3;
    if(i===0||i===NN-1){y=Math.min(y,0)}
    const m=Math.hypot(x,y),mx=r*.45;if(m>mx){x*=mx/m;y*=mx/m}NX[i]=x;NY[i]=y}
}

function render(t,dt){
  const w=warpT?eio(clamp((t-warpT)/1700,0,1)):0,R0=r,H0=hy,WC=hy-r*.5;
  if(w>0){r=R0*(1+9*w*w*w);hy=H0+H*.9*w*w}
  renderIn(t,dt,w,WC);r=R0;hy=H0;
  if(w>.55){ctx.setTransform(D,0,0,D,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=sst(.55,1,w);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
  if(w>=1&&!warpDone){warpDone=true;const cb=warpCb;warpCb=null;cb&&cb()}
}
function renderIn(t,dt,w,WC){
  const RM=RMq,it=RM?99:(t-enterT)/1000,T=RM?0:t;
  const lineK=clamp(it/1.25,0,1),groundK=sst(.9,2,it),formK=sst(2.6,3.4,it);
  // pointeur lissé + présence
  const k=1-Math.pow(.82,dt*60);M.sx+=(M.x-M.sx)*k;M.sy+=(M.y-M.sy)*k;M.vx*=.9;M.vy*=.9;
  M.pres+=((M.in&&it>2?1:0)-M.pres)*(1-Math.pow(.93,dt*60));
  if(!RM&&it>2.4&&!w)physics(dt,M.in);
  ctx.setTransform(D,0,0,D,0,0);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';
  const parX=M.pres*((M.sx-cx)/W),parY=M.pres*((M.sy-hy)/H);
  // ciel
  const skyK=clamp(it/1.6,0,1);
  for(let si=0;si<SKY.length;si+=QH){const s=SKY[si];let x=s.x*W-parX*s.d*18,y=s.y*H-parY*s.d*10;if(w>0){const k=1+w*w*3*s.d;x=cx+(x-cx)*k;y=WC+(y-WC)*k}if(s.below&&y<hy+4)continue;if(!s.below&&y>hy-2)continue;
    dot(x,y,s.s,s.a*(s.below?.22:1)*(RM?1:.55+.45*Math.sin(T*.001*s.sp+s.tw))*skyK,s.c)}
  flush();
  for(const b of BIG){const x=b.x*W-parX*b.d*26,y=b.y*H-parY*b.d*14;if(y>hy-6)continue;const s=b.s*clamp(Math.min(W,H)/800,.5,1)*(RM?1:.85+.15*Math.sin(T*.0012+b.tw));ctx.globalAlpha=b.a*skyK;ctx.drawImage(SPR[b.k],x-s,y-s,s*2,s*2)}
  ctx.globalAlpha=1;
  // étoile filante
  if(!RM&&it>4){if(!shoot&&t>nextShoot){const l2r=rnd()<.5;shoot={x:l2r?W*(.05+rnd()*.4):W*(.55+rnd()*.4),y:H*(.05+rnd()*.25),vx:(l2r?1:-1)*(5+rnd()*4),vy:1.6+rnd()*1.6,life:0}}
    if(shoot){shoot.life+=dt;shoot.x+=shoot.vx*dt*60;shoot.y+=shoot.vy*dt*60;const al=Math.sin(Math.min(1,shoot.life/1.1)*Math.PI);
      const g=ctx.createLinearGradient(shoot.x,shoot.y,shoot.x-shoot.vx*16,shoot.y-shoot.vy*16);g.addColorStop(0,'rgba(233,253,255,'+al+')');g.addColorStop(1,'rgba(201,244,248,0)');
      ctx.strokeStyle=g;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(shoot.x,shoot.y);ctx.lineTo(shoot.x-shoot.vx*16,shoot.y-shoot.vy*16);ctx.stroke();
      if(shoot.life>1.1||shoot.y>hy-8){shoot=null;nextShoot=t+4000+rnd()*6000}}}
  // sol : lignes de fuite vers le centre de l'arche
  if(groundK>0){
    const gg=ctx.createLinearGradient(0,hy,0,H);gg.addColorStop(0,'rgba(201,244,248,0)');gg.addColorStop(1,'rgba(201,244,248,'+(.085*groundK)+')');
    ctx.strokeStyle=gg;ctx.lineWidth=1;ctx.beginPath();
    for(let i=-14;i<=14;i++){const bx=cx+i*W*.11;ctx.moveTo(cx,hy);ctx.lineTo(cx+(bx-cx)*1.0,H)}
    const ph=RM?0:(T*.00006)%1;
    for(let j=0;j<16;j++){const y=hy+(H-hy)*Math.pow((j+ph)/16,2.3);ctx.moveTo(0,y);ctx.lineTo(W,y)}
    ctx.stroke();
    // reflet de l'arche sur le sol
  }
  // lueur au sol sous le curseur
  const prox=1-sst(0,r*.9,Math.abs(Math.hypot(M.sx-cx,M.sy-hy)-r)),G=M.pres*(.35+.65*prox)*groundK;
  if(G>.01){
    const gx=M.sx,gy=M.sy>hy?M.sy:hy+4+(hy-M.sy)*.12,R=r*1.1;
    ctx.save();ctx.translate(gx,gy);ctx.scale(1,.24);
    const gr=ctx.createRadialGradient(0,0,0,0,0,R);gr.addColorStop(0,'rgba(201,244,248,'+(.26*G)+')');gr.addColorStop(.35,'rgba(139,92,246,'+(.16*G)+')');gr.addColorStop(1,'rgba(139,92,246,0)');
    ctx.fillStyle=gr;ctx.fillRect(-R,-R,R*2,R*2);ctx.restore();
    const hg=ctx.createRadialGradient(gx,hy,0,gx,hy,r*.5);hg.addColorStop(0,'rgba(233,253,255,'+(.35*G)+')');hg.addColorStop(1,'rgba(201,244,248,0)');
    ctx.save();ctx.translate(0,hy);ctx.scale(1,.12);ctx.translate(0,-hy);ctx.fillStyle=hg;ctx.fillRect(gx-r*.5,hy-r*.5,r,r);ctx.restore();
  }
  // ombre de l'arche (masque les étoiles) + halo
  const fK=sst(1.6,3.2,it);
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,hy);ctx.clip();
  if(fK>0){
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=fK*.92;ctx.fillStyle='#000';ctx.beginPath();
    for(let i=0;i<NN;i++){const a=ang(i),x=cx+Math.cos(a)*r*.985+NX[i],y=hy+Math.sin(a)*r*.985+NY[i];i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fill();ctx.globalAlpha=1;
    ctx.globalCompositeOperation='lighter';
    const gA=.24*fK,gr=ctx.createRadialGradient(cx,hy,r*.9,cx,hy,r*1.9);gr.addColorStop(0,'rgba(139,92,246,0)');gr.addColorStop(.08,'rgba(139,92,246,'+gA+')');gr.addColorStop(.35,'rgba(109,63,224,'+gA*.35+')');gr.addColorStop(1,'rgba(139,92,246,0)');
    ctx.fillStyle=gr;ctx.fillRect(cx-r*1.9,hy-r*1.9,r*3.8,r*1.9);
  }
  // amas d'étoiles -> arche
  const sc=clamp(r/260,.75,1.5),C0x=cx,C0y=hy-r*.5,cl=sst(.8,1.5,it),swirl=RM?0:it*.9;
  if(formK>0){
    ctx.lineWidth=Math.max(2,r*.02);ctx.strokeStyle='rgba(139,92,246,'+(.32*formK)+')';ctx.shadowColor='rgba(139,92,246,.9)';ctx.shadowBlur=r*.1;ctx.beginPath();
    for(let i=0;i<NN;i++){const a=ang(i),rr=r*(1+.007*Math.sin(a*5+T*.0006)+.004*Math.sin(a*13-T*.0011))-r*.012*(-Math.sin(a));const x=cx+Math.cos(a)*rr+NX[i],y=hy+Math.sin(a)*rr+NY[i];i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    ctx.stroke();ctx.shadowBlur=0;
  }
  for(const s of ARC){
    const fr=(((s.ph+T*s.sp)%1)+1)%1,a=Math.PI+fr*Math.PI,tf=-Math.sin(a);
    const rr=r*(1+.007*Math.sin(a*5+T*.0006)+.004*Math.sin(a*13-T*.0011)),th=r*(.011+.034*Math.pow(tf,1.4)),R=rr-s.u*th;
    const nd=nodeDisp(fr);let x=cx+Math.cos(a)*R+nd[0],y=hy+Math.sin(a)*R+nd[1];
    const e=RM?1:eio(clamp((it-1.5-s.dl)/1.35,0,1));
    if(e<1){const ca=Math.cos(swirl),sa=Math.sin(swirl),sx=C0x+(s.gx*ca-s.gy*sa)*r,sy=C0y+(s.gx*sa+s.gy*ca)*r;
      const bx=sx+(x-sx)*e,by=sy+(y-sy)*e,dx=x-sx,dy=y-sy,arc=Math.sin(Math.PI*e)*s.sw;x=bx-dy*arc;y=by+dx*arc}
    dot(x,y,s.s*sc*(e<1?1.15:1),s.a*(e<1?cl*(.7+.3*e):1),s.c);
  }
  flush();ctx.restore();ctx.globalCompositeOperation='lighter';
  // reflet de l'arche sur le sol
  if(fK>0){for(let i=0;i<ARC.length;i+=3*QH){const s=ARC[i],fr=(((s.ph+T*s.sp)%1)+1)%1,a=Math.PI+fr*Math.PI,nd=nodeDisp(fr),R=r*(1-s.u*.03);
    const y=hy+Math.sin(a)*R+nd[1];dot(cx+Math.cos(a)*R+nd[0],hy+(hy-y)*.3+3,s.s*sc*.9,s.a*.13*fK*(1+G*1.5),s.c)}flush()}
  // ligne d'horizon bleu glacé qui fend l'écran
  if(lineK>0){
    const hw=W*.5*eio(lineK);
    const hg=ctx.createLinearGradient(cx-hw,0,cx+hw,0);hg.addColorStop(0,'rgba(201,244,248,0)');hg.addColorStop(.5,'rgba(201,244,248,.5)');hg.addColorStop(1,'rgba(201,244,248,0)');
    ctx.fillStyle=hg;ctx.fillRect(cx-hw,hy-.6,hw*2,1.2);
    for(let hi=0;hi<HZ.length;hi+=QH){const h=HZ[hi];const x=cx+h.x*W*.5;if(Math.abs(x-cx)>hw)continue;dot(x,hy+h.jy,h.s,h.a*(RM?1:.65+.35*Math.sin(T*.0025+h.tw)),h.c)}
    const lw=Math.min(hw,r*1.2);
    ctx.save();ctx.shadowColor='rgba(150,250,255,.9)';ctx.shadowBlur=r*.05;ctx.globalAlpha=.6;ctx.fillStyle='#e9fdff';ctx.beginPath();ctx.ellipse(cx,hy,lw,Math.max(.8,r*.006),0,0,6.283);ctx.fill();ctx.restore();
    for(let di=0;di<DISK.length;di+=QH){const d=DISK[di];const th=d.th+(RM?0:T*.00035/Math.pow(d.rf,1.5)),R=d.rf*r*.7,x=cx+Math.cos(th)*R;if(Math.abs(x-cx)>hw)continue;const st=Math.sin(th);
      dot(x,hy+st*R*.016+d.jy,d.s*sc,d.a*(.55+.45*(-Math.cos(th)))*(.35+.65*Math.abs(st))*fK,d.c)}
    flush();
    if(lineK<1){for(const sd of[-1,1]){const x=cx+sd*hw;const g=ctx.createRadialGradient(x,hy,0,x,hy,26);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.3,'rgba(201,244,248,.45)');g.addColorStop(1,'rgba(201,244,248,0)');ctx.fillStyle=g;ctx.fillRect(x-26,hy-26,52,52)}}
    if(it<.5&&!RM){const k2=1-it/.5,g=ctx.createRadialGradient(cx,hy,0,cx,hy,90);g.addColorStop(0,'rgba(255,255,255,'+k2+')');g.addColorStop(1,'rgba(201,244,248,0)');ctx.fillStyle=g;ctx.fillRect(cx-90,hy-90,180,180)}
  }
  ctx.globalCompositeOperation='source-over';
}

window.hmTick=function(t){
  const c=typeof cur==='string'?cur:'';
  if(c!==prev){prev=c;if(c==='accueil'){size();enterT=t;for(let i=0;i<NN;i++){NX[i]=NY[i]=VX[i]=VY[i]=0}}}
  if(c!=='accueil')return;
  if(warpDone&&window.vvIsOpen&&vvIsOpen())return;
  const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;
  const t0=performance.now();render(t,dt);msH=msH*.94+(performance.now()-t0)*.06;if(msH>7.5)QH=2;else if(msH<3.5)QH=1;
};
window.hmWarp=function(cb){if(warpT)return;document.body.classList.add('warp');if(RMq){warpDone=true;cb&&cb();return}warpT=performance.now();warpCb=cb;warpDone=false};
window.hmReset=function(){warpT=0;warpDone=false;warpCb=null;document.body.classList.remove('warp');enterT=performance.now();for(let i=0;i<NN;i++){NX[i]=NY[i]=VX[i]=VY[i]=0}};
{const ta=sec.querySelector('.t a');if(ta)ta.addEventListener('click',e=>{if(!window.vvOpen)return;e.preventDefault();e.stopPropagation();window.hmWarp(()=>window.vvOpen())})}
window.__hm={M,get r(){return r},get hy(){return hy},NX,NY};
})();
