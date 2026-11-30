/* ===== À propos · voyage vers l'horizon Dawn Studio (trou noir), formations astrales géantes ===== */
(function(){
'use strict';
const q=s=>document.querySelector(s);
const root=q('#ap'),cv=q('#apCv');if(!root||!cv)return;
const ctx=cv.getContext('2d');
const RMq=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cards=[...root.querySelectorAll('.ap-card')],rail=[...root.querySelectorAll('.ap-rail button')];
const intro=root.querySelector('.ap-intro'),hint=root.querySelector('.ap-hint'),end=root.querySelector('.ap-end');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const lerp=(a,b,t)=>a+(b-a)*t;
let seed=20261117;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
const gauss=()=>{let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)};

/* 0 violet · 1 violet clair · 2 lavande · 3 glace · 4 blanc · 5 cyan · 6 violet profond */
const COL=['#8b5cf6','#a98bff','#c9b8ff','#c9f4f8','#ffffff','#7fe9f2','#6d3fe0'];
const B=COL.map(()=>[]);
const dot=(x,y,s,a,c)=>{if(a>.012)B[c].push(x,y,s,a)};
function flush(){
  for(let c=0;c<B.length;c++){const b=B[c];if(!b.length)continue;ctx.fillStyle=COL[c];
    for(let i=0;i<b.length;i+=4){const s=b[i+2];ctx.globalAlpha=b[i+3]>1?1:b[i+3];ctx.fillRect(b[i]-s/2,b[i+1]-s/2,s,s)}b.length=0}
  ctx.globalAlpha=1;
}

/* ---------- voyage ---------- */
const TRAVEL=115,DF=14,Z=[30,55,80,105],SIDE=[-1,1,-1,1];
const STEP=[0,(Z[0]-DF)/TRAVEL,(Z[1]-DF)/TRAVEL,(Z[2]-DF)/TRAVEL,(Z[3]-DF)/TRAVEL,1];
const PL=TRAVEL+40;
const cxPath=z=>Math.sin(z*.07+.6)*1.1*Math.pow(1-clamp(z/PL,0,1),1.2);
const PATH=[];for(let i=0;i<2600;i++){const z=rnd()*PL,g=gauss();PATH.push({z,u:g*.42,tw:rnd()*6.283,c:Math.abs(g)<.5?(rnd()<.5?4:3):(rnd()<.6?3:(rnd()<.5?1:5)),s:.6+rnd()*.9})}
const GROUND=[];for(let i=0;i<500;i++)GROUND.push({x:(rnd()*2-1)*42,z:rnd()*PL,tw:rnd()*6.283,c:rnd()<.55?0:(rnd()<.5?1:3),a:.12+rnd()*.3});
const SKY=[];for(let i=0;i<420;i++)SKY.push({x:rnd(),y:Math.pow(rnd(),1.2),s:.6+rnd()*1.3,tw:rnd()*6.283,sp:.6+rnd()*2,c:rnd()<.7?4:(rnd()<.5?3:2),a:.25+rnd()*.6});

/* ---------- logo-trou noir : arche (anneau de photons) + disque d'accrétion (horizon) ---------- */
const ARC=[];for(let i=0;i<2600;i++){const stray=rnd()<.09;ARC.push({ph:rnd()*Math.PI,u:stray?-Math.abs(gauss())*.9:Math.pow(rnd(),1.35),stray,sp:(.00004+rnd()*.00006)*(rnd()<.5?1:-1),c:stray?(rnd()<.5?1:2):(rnd()<.55?0:(rnd()<.6?1:(rnd()<.5?2:4))),a:stray?.15+rnd()*.3:.45+rnd()*.55,s:.8+rnd()*1.1})}
const DISK=[];for(let i=0;i<3000;i++){const rf=1.02+Math.pow(rnd(),1.7)*1.7;DISK.push({th:rnd()*6.2832,rf,jy:gauss()*.5,c:rf<1.35?(rnd()<.5?4:3):(rf<2?(rnd()<.6?3:5):(rnd()<.4?5:(rnd()<.5?1:0))),a:(rf<1.35?.85:rf<2?.55:.3)*(.6+rnd()*.4),s:.7+rnd()*1.1})}
const HZ=[];for(let i=0;i<420;i++)HZ.push({x:(rnd()<.5?-1:1)*Math.pow(rnd(),.7),jy:gauss()*.7,a:.1+rnd()*.35,c:rnd()<.6?3:5,tw:rnd()*6.283});
const LOW=[];for(let i=0;i<520;i++)LOW.push({u:rnd()*2-1,jy:gauss()*.5,c:rnd()<.6?0:1,a:.25+rnd()*.4,tw:rnd()*6.283});

/* ---------- formations ---------- */
function Form(kind){return{kind,P:[],LN:[],PU:[],yaw:0,pitch:0,vyaw:0,auto:.12}}
function add(o,x,y,z,c,s,a,d){o.P.push([x,y,z,c,s,a,d||0]);return o.P.length-1}
function finalize(o,cx,cy){
  let m=0;for(const p of o.P){p[0]-=cx;p[1]-=cy;m=Math.max(m,Math.hypot(p[0],p[1],p[2]))}
  const n=o.P.length,k=1/m;
  o.n=n;o.L=new Float32Array(n*3);o.SC=new Float32Array(n*3);o.C=new Uint8Array(n);o.Sz=new Float32Array(n);o.A=new Float32Array(n);o.D=new Float32Array(n);
  o.WX=new Float32Array(n);o.WY=new Float32Array(n);o.WA=new Float32Array(n);
  o.P.forEach((p,i)=>{const x=p[0]*k,y=p[1]*k,z=p[2]*k;o.L[i*3]=x;o.L[i*3+1]=y;o.L[i*3+2]=z;
    const r=1.2+rnd()*2.6,u=rnd()*2-1,t=rnd()*6.283,s=Math.sqrt(1-u*u);o.SC[i*3]=x*1.4+s*Math.cos(t)*r;o.SC[i*3+1]=y*1.4+u*r;o.SC[i*3+2]=z*1.4+s*Math.sin(t)*r;
    o.C[i]=p[3];o.Sz[i]=p[4];o.A[i]=p[5];o.D[i]=p[6]});
  o.P=null;return o;
}
/* 1 · cerveau + processeur */
function makeBrain(){
  const o=Form('brain');o.yaw0=-.25;o.auto=.1;
  const brain=[];
  for(let i=0;i<2700;i++){
    const u=rnd()*2-1,th=rnd()*6.2832,s=Math.sqrt(1-u*u);
    const dx=s*Math.cos(th),dy=u,dz=s*Math.sin(th);
    const fold=Math.sin(dx*11+Math.sin(dy*6)*1.6)*Math.cos(dy*9+dz*5)+.6*Math.sin((dx+dy)*17+dz*4);
    const r=1+.04*fold;
    let x=dx*.8*r,y=dy*.64*r,z=dz*.6*r;
    if(y<-.24)y=-.24+(y+.24)*.45;
    if(Math.abs(z)<.045)z=(z<0?-1:1)*(.045+Math.abs(z)*.5);
    x-=.12*Math.max(0,-y)*(dx>0?1:0);
    const al=.28+.72*Math.pow(clamp(.5+.5*fold/1.6,0,1),1.6);
    brain.push(add(o,x-.62,y+.14,z,rnd()<.58?0:(rnd()<.6?1:2),.8+rnd()*.7,al));
  }
  for(let i=0;i<420;i++){const u=rnd()*2-1,th=rnd()*6.2832,s=Math.sqrt(1-u*u);const y=u*.15;add(o,-1.08+s*Math.cos(th)*.27,-.36+y,s*Math.sin(th)*.4,rnd()<.6?6:0,.8,.3+.5*(.5+.5*Math.sin(y*90)))}
  for(let i=0;i<160;i++){const t=rnd(),a=rnd()*6.2832;add(o,-.9+t*.1+Math.cos(a)*.06,-.36-t*.45,Math.sin(a)*.06,6,.8,.45)}
  // processeur
  const X0=.82,Y0=0,h=.34;
  for(let i=0;i<520;i++){const t=rnd()*4,e=t|0,f=t-e,a=-h+f*2*h;const p=[[a,-h],[h,a],[-a,h],[-h,-a]][e];add(o,X0+p[0],Y0+p[1],(rnd()-.5)*.03,3,1,.75)}
  for(let gx=0;gx<15;gx++)for(let gy=0;gy<15;gy++){const x=-h*.88+gx*h*1.76/14,y=-h*.88+gy*h*1.76/14;if(Math.abs(x)<h*.5&&Math.abs(y)<h*.5)continue;add(o,X0+x,Y0+y,0,5,.7,.28)}
  for(let gx=0;gx<14;gx++)for(let gy=0;gy<14;gy++){const x=-h*.42+gx*h*.84/13,y=-h*.42+gy*h*.84/13;add(o,X0+x,Y0+y,.015,(gx+gy)%3?4:3,1,(gx%4===0||gy%4===0)?.9:.45)}
  for(let i=0;i<200;i++){const t=rnd()*4,e=t|0,f=t-e,a=-h*.5+f*h;const p=[[a,-h*.5],[h*.5,a],[-a,h*.5],[-h*.5,-a]][e];add(o,X0+p[0],Y0+p[1],.02,4,1.1,.9)}
  const pins=[];
  for(let sd=0;sd<4;sd++)for(let k=0;k<9;k++){const a=-h*.8+k*h*1.6/8;for(let j=1;j<=5;j++){const l=h+j*.02;const p=[[a,-l],[l,a],[a,l],[-l,a]][sd];const id=add(o,X0+p[0],Y0+p[1],0,3,1,.7);if(j===5&&sd===3)pins.push(id)}}
  // pistes : processeur -> cerveau
  const right=brain.filter(i=>o.P[i][0]>-.25&&Math.abs(o.P[i][1]-.1)<.32);
  pins.forEach((pid,k)=>{
    const p=o.P[pid],tg=o.P[right[(rnd()*right.length)|0]],xb=.3-rnd()*.22;
    const pts=[[p[0],p[1],0],[xb,p[1],0],[tg[0],tg[1],tg[2]]],seq=[];
    for(let s=0;s<2;s++){const A=pts[s],Bp=pts[s+1],n=Math.max(4,Math.round(Math.hypot(Bp[0]-A[0],Bp[1]-A[1],Bp[2]-A[2])/.018));for(let j=0;j<n;j++){const t=j/n;seq.push(add(o,lerp(A[0],Bp[0],t),lerp(A[1],Bp[1],t),lerp(A[2],Bp[2],t),k%3?5:1,.8,.55))}}
    o.PU.push({seq,o:rnd(),sp:.18+rnd()*.25});
  });
  for(let k=0;k<70;k++){const a=brain[(rnd()*brain.length)|0];let best=-1,bd=.2;for(let j=0;j<40;j++){const b=brain[(rnd()*brain.length)|0];const P=o.P[a],Q=o.P[b];const d=Math.hypot(P[0]-Q[0],P[1]-Q[1],P[2]-Q[2]);if(d>.07&&d<bd){bd=d;best=b}}if(best>=0)o.LN.push([a,best])}
  return finalize(o,.05,0);
}
/* 2 · Yggdrasil */
function makeTree(){
  const o=Form('tree');o.yaw0=.4;o.auto=.09;
  function tube(x0,y0,z0,x1,y1,z1,r0,r1,n,c,al,d0,d1,s){
    let ax=x1-x0,ay=y1-y0,az=z1-z0;const L=Math.hypot(ax,ay,az)||1;ax/=L;ay/=L;az/=L;
    let ux=-az,uy=0,uz=ax;let ul=Math.hypot(ux,uy,uz);if(ul<.15){ux=1;uy=0;uz=0;ul=1}
    ux/=ul;uy/=ul;uz/=ul;
    const vx=ay*uz-az*uy,vy=az*ux-ax*uz,vz=ax*uy-ay*ux;
    for(let k=0;k<n;k++){const t=rnd(),r=lerp(r0,r1,t)*(.8+.2*rnd()),a=rnd()*6.2832,ca=Math.cos(a)*r,sa=Math.sin(a)*r;
      add(o,lerp(x0,x1,t)+ux*ca+vx*sa,lerp(y0,y1,t)+uy*ca+vy*sa,lerp(z0,z1,t)+uz*ca+vz*sa,c,s,al*(.6+.4*rnd()),lerp(d0,d1,t))}
  }
  function br(x,y,z,dx,dy,dz,len,rad,depth,d0,maxD,root){
    const bend=.25;let mx=x+dx*len*.5+gauss()*len*bend*.3,my=y+dy*len*.5+gauss()*len*bend*.2,mz=z+dz*len*.5+gauss()*len*bend*.3;
    const ex=x+dx*len+(mx-x-dx*len*.5),ey=y+dy*len+(my-y-dy*len*.5)*.5,ez=z+dz*len+(mz-z-dz*len*.5);
    const n=Math.round(len*(rad*2600+22)),dd=.13,c=root?(depth<1?6:0):(depth<1?0:depth<2?1:2);
    tube(x,y,z,mx,my,mz,rad,rad*.85,n>>1,c,root?.55:.7,d0,d0+dd/2,1);
    tube(mx,my,mz,ex,ey,ez,rad*.85,rad*.62,n>>1,c,root?.55:.7,d0+dd/2,d0+dd,1);
    if(depth<maxD){
      const kids=depth===0?3:(rnd()<.35?3:2);
      for(let j=0;j<kids;j++){
        const sp=.45+rnd()*.4,a=rnd()*6.2832;
        let nx=dx+Math.cos(a)*sp,ny=dy+Math.sin(a)*sp*.5+(root?-.12:.1),nz=dz+Math.sin(a+1.3)*sp;
        const m=Math.hypot(nx,ny,nz);br(ex,ey,ez,nx/m,ny/m,nz/m,len*(.66+rnd()*.12),rad*.6,depth+1,d0+dd,maxD,root);
      }
    }else if(!root){
      for(let j=0;j<15;j++)add(o,ex+gauss()*.06,ey+gauss()*.045,ez+gauss()*.06,rnd()<.45?3:(rnd()<.5?5:4),.7+rnd()*.9,.32+rnd()*.3,d0+dd+rnd()*.06);
    }
  }
  tube(0,-.55,0,0,.2,0,.13,.08,900,0,.75,0,.28,1.1);
  for(let k=0;k<6;k++){const a=k*1.047+rnd()*.4,t=rnd();tube(Math.cos(a)*.11,-.55+t*.1,Math.sin(a)*.11,Math.cos(a+.6)*.07,.2,Math.sin(a+.6)*.07,.015,.012,90,6,.6,0,.28,1)}
  for(let k=0;k<7;k++){const a=k*.898+rnd()*.35,el=.32+rnd()*.4;br(0,.08+rnd()*.12,0,Math.cos(el)*Math.cos(a),Math.sin(el),Math.cos(el)*Math.sin(a),.58,.06,0,.28,3,false)}
  for(let k=0;k<7;k++){const a=k*.898+.45+rnd()*.3,el=-.35-rnd()*.35;br(0,-.5,0,Math.cos(el)*Math.cos(a),Math.sin(el),Math.cos(el)*Math.sin(a),.48,.055,0,.12,2,true)}
  // les neuf mondes
  const W9=[[0,1.02,0],[-.75,.82,.3],[.78,.8,-.25],[-.62,-.05,-.4],[.66,-.02,.42],[0,-.12,.7],[-.6,-1.0,.25],[.62,-1.02,-.2],[0,-1.12,-.5]];
  W9.forEach((w,i)=>{for(let j=0;j<90;j++){const u=rnd()*2-1,t=rnd()*6.283,s=Math.sqrt(1-u*u),r=.055*Math.cbrt(rnd());add(o,w[0]+s*Math.cos(t)*r,w[1]+u*r,w[2]+s*Math.sin(t)*r,j<20?4:(i<3?5:i<6?3:1),1.1,.7,.55+i*.04)}});
  return finalize(o,0,0);
}
/* 3 · une main ouverte et une pièce frappée de l'arche Dawn Studio */
function makeCoin(){
  const o=Form('coin');o.yaw0=0;o.auto=0;o.sway=.42;
  // silhouette de la main, de face, paume vers nous (distance signée)
  const sdSeg=(px,py,ax,ay,bx,by,r)=>{const pax=px-ax,pay=py-ay,bax=bx-ax,bay=by-ay,h=clamp((pax*bax+pay*bay)/(bax*bax+bay*bay),0,1);return Math.hypot(pax-bax*h,pay-bay*h)-r};
  const sdRB=(px,py,cx,cy,hx,hy,r)=>{const qx=Math.abs(px-cx)-hx+r,qy=Math.abs(py-cy)-hy+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r};
  const FG=[[-.235,-.12,-.13,.44,.072],[-.08,-.1,-.04,.52,.078],[.075,-.1,.05,.49,.075],[.215,-.12,.15,.38,.064]].map(([x,y,a,l,r])=>[x,y,x+Math.sin(a)*l,y+Math.cos(a)*l,r]);
  const TH=[[.24,-.5,.43,-.3,.088],[.43,-.3,.55,-.08,.074]];
  function sd(x,y){let d=sdRB(x,y,0,-.36,.31,.31,.13);
    for(const f of FG)d=Math.min(d,sdSeg(x,y,f[0],f[1],f[2],f[3],f[4]));
    for(const t of TH)d=Math.min(d,sdSeg(x,y,t[0],t[1],t[2],t[3],t[4]));
    d=Math.min(d,sdSeg(x,y,0,-.62,0,-.88,.235));return d}
  const tilt=.36,ct=Math.cos(tilt),st=Math.sin(tilt);
  const put=(x,y,z,c,s,a)=>add(o,x,y*ct-z*st,y*st+z*ct,c,s,a);
  const fade=y=>y<-.62?Math.max(0,1-(-.62-y)/.28):1;
  let nOut=0,nIn=0,tries=0;
  while((nOut<2600||nIn<1700)&&tries<400000){tries++;
    const x=-.62+rnd()*1.3,y=-.9+rnd()*1.4,d=sd(x,y);
    if(Math.abs(d)<.007&&nOut<2600){nOut++;const fz=(rnd()<.5?-1:1)*.035;put(x,y,fz,rnd()<.45?2:(rnd()<.6?1:4),.9+rnd()*.5,.95*fade(y))}
    else if(d<-.01&&nIn<1700){nIn++;put(x,y,(rnd()-.5)*.05,rnd()<.6?0:6,.7+rnd()*.5,(.22+.3*Math.min(1,-d/.06))*fade(y))}}
  // plis des doigts et lignes de la main
  for(const f of FG)for(const t of[.38,.68])for(let k=0;k<26;k++){const u=(rnd()*2-1)*f[4]*.8,mx=lerp(f[0],f[2],t),my=lerp(f[1],f[3],t),l=Math.hypot(f[2]-f[0],f[3]-f[1]),nx=(f[3]-f[1])/l,ny=-(f[2]-f[0])/l;put(mx+nx*u,my+ny*u,-.03,2,.8,.5)}
  const curve=(pts,n,c,a)=>{for(let k=0;k<n;k++){const t=rnd()*(pts.length-1),i=Math.min(pts.length-2,t|0),f=t-i;put(lerp(pts[i][0],pts[i+1][0],f),lerp(pts[i][1],pts[i+1][1],f),-.04,c,.9,a)}};
  curve([[-.26,-.2],[-.08,-.24],[.12,-.21],[.27,-.15]],150,3,.6);
  curve([[-.25,-.3],[-.05,-.33],[.14,-.36]],110,3,.5);
  curve([[.18,-.22],[.1,-.38],[.06,-.52],[.07,-.62]],140,3,.55);
  // la pièce, qui flotte devant la paume
  const CX=.02,CY=.7,CZ=-.1,R=.25,T=.04;o.cc=[CX,CY];
  const c0=o.P.length;
  const cp=(x,y,z,c,s,a)=>add(o,CX+x,CY+y,CZ+z,c,s,a);
  for(let i=0;i<1000;i++){const a=rnd()*6.2832;cp(Math.cos(a)*R,Math.sin(a)*R,(rnd()*2-1)*T,rnd()<.55?4:3,.95,.9)}
  for(const sg of[-1,1]){
    for(let i=0;i<320;i++){const a=rnd()*6.2832;cp(Math.cos(a)*R*.87,Math.sin(a)*R*.87,sg*T,5,.8,.7)}
    for(let i=0;i<650;i++){const a=rnd()*6.2832,r=R*.83*Math.sqrt(rnd());cp(Math.cos(a)*r,Math.sin(a)*r,sg*T,rnd()<.7?2:1,.7,.2)}
    for(let i=0;i<460;i++){const a=Math.PI*rnd(),r=R*.5+(rnd()-.5)*.03;cp(Math.cos(a)*r,-.045+Math.sin(a)*r,sg*(T+.012),rnd()<.6?0:1,1.05,.95)}
    for(let i=0;i<200;i++){const x=(rnd()*2-1)*R*.72;cp(x,-.065+(rnd()-.5)*.012,sg*(T+.012),rnd()<.6?5:3,1,(.5+.5*(1-Math.abs(x)/(R*.72)))*.95)}
    for(let i=0;i<80;i++){const a=rnd()*6.2832;cp(Math.cos(a)*R*.95,Math.sin(a)*R*.95,sg*T,4,1.2,.9)}
  }
  o.coin=[c0,o.P.length];
  // poussière d'étoiles qui tombe de la pièce dans la paume
  for(let k=0;k<6;k++){const x0=(rnd()-.5)*.32,seq=[];for(let j=0;j<24;j++){const t=j/23;seq.push(add(o,x0*(1-t*.5),CY-R-.03-t*.9,CZ*(1-t)-.12*t,5,.6,.1))}o.PU.push({seq,o:rnd(),sp:.2+rnd()*.2})}
  const r=finalize(o,0,-.02);let sx=0,sz=0;for(let j=o.coin[0];j<o.coin[1];j++){sx+=r.L[j*3];sz+=r.L[j*3+2]}const nC=o.coin[1]-o.coin[0];r.ccx=sx/nC;r.ccz=sz/nC;return r;
}
/* 4 · galaxie */
function makeGalaxy(){
  const o=Form('galaxy');o.yaw0=0;o.auto=.05;o.tilt=1.12;
  for(let i=0;i<4400;i++){
    const arm=i%4,r=Math.pow(rnd(),.58),a=arm*1.5708+r*4.6+gauss()*.2*(1-r*.35);
    const lane=Math.abs(Math.sin((a-r*4.6-arm*1.5708)*2+1.2));
    const c=r<.2?(rnd()<.5?4:2):(r<.5?(rnd()<.55?1:(rnd()<.5?2:0)):(rnd()<.5?3:(rnd()<.5?5:0)));
    add(o,Math.cos(a)*r,gauss()*.035*(1-r*.7),Math.sin(a)*r,c,r<.2?1.2:.6+rnd()*.9,(r<.2?.85:.4+rnd()*.5)*(.55+.45*lane));
  }
  for(let i=0;i<800;i++){const u=rnd()*2-1,t=rnd()*6.283,s=Math.sqrt(1-u*u),r=.2*Math.pow(rnd(),.7);add(o,s*Math.cos(t)*r,u*r*.55,s*Math.sin(t)*r,rnd()<.6?4:2,1.1+rnd()*.6,.75)}
  for(let k=0;k<26;k++){const r=.35+rnd()*.6,a=(k%4)*1.5708+r*4.6;for(let j=0;j<14;j++)add(o,Math.cos(a)*r+gauss()*.018,gauss()*.012,Math.sin(a)*r+gauss()*.018,5,1.2,.8)}
  for(let i=0;i<500;i++){const r=1+rnd()*.35,a=rnd()*6.283;add(o,Math.cos(a)*r,gauss()*.08,Math.sin(a)*r,rnd()<.5?0:3,.6,.18)}
  return finalize(o,0,0);
}
const F=[makeBrain(),makeTree(),makeCoin(),makeGalaxy()];
F.forEach((o,i)=>{o.z=Z[i];o.side=SIDE[i]});

/* ---------- mise à l'échelle ---------- */
let W=0,H=0,DPR=1,f=1,hy=0,camY=1,MN=1,portrait=false,r0=1,r1=1,kf=1,stride=1;
const FX=[0,0,0,0],FY=[0,0,0,0],FS=[1,1,1,1],HS=[1,1,1,1];
function size(){
  W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,1.5);
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  portrait=W/H<.85;MN=Math.min(W,H);stride=W<760?2:1;
  hy=H*(portrait?.55:.63);f=H*.95;kf=f/DF;camY=.12*H*14/f;
  r0=MN*(portrait?.36:.27);r1=MN*(portrait?.47:.42);
  for(let i=0;i<F.length;i++){
    const sx=portrait?W/2:W/2+SIDE[i]*W*.2,sy=portrait?H*.29:H*.44;
    let hs=portrait?W*.48:Math.min(H*.35,W*.22);if(F[i].kind==='galaxy')hs*=1.18;
    FX[i]=(sx-W/2)/kf;FY[i]=camY-(sy-hy)/kf;FS[i]=hs/kf;HS[i]=hs;
  }
  root.style.setProperty('--hy',hy.toFixed(1)+'px');
  root.style.setProperty('--ib',(H-(hy-r0*1.1-12)).toFixed(1)+'px');
}

/* ---------- entrées : molette, glisser (avancer / tourner), clavier, rail ---------- */
let p=0,tp=0,enterT=0,prev='',lt=0,focus=-1;
const active=()=>typeof cur==='string'&&cur==='apropos';
addEventListener('wheel',e=>{if(!active())return;e.preventDefault();let d=e.deltaY||e.deltaX;if(e.deltaMode===1)d*=32;else if(e.deltaMode===2)d*=H;tp=clamp(tp+d/3800,0,1)},{passive:false});
let g=null;
root.addEventListener('pointerdown',e=>{
  if(e.target.closest('a,button'))return;
  if(e.pointerType==='mouse'&&e.target.closest('.ap-card'))return;
  g={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp,id:e.pointerId,type:e.pointerType,mode:null,v:0,vr:0,fi:focus};
  try{root.setPointerCapture(e.pointerId)}catch(_){}
});
root.addEventListener('pointermove',e=>{
  if(!g||e.pointerId!==g.id)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y,dt=Math.max(1,e.timeStamp-g.t);
  if(!g.mode){const tx=e.clientX-g.x0,ty=e.clientY-g.y0;if(Math.hypot(tx,ty)<6)return;
    g.mode=g.fi>=0&&(g.type==='mouse'||Math.abs(tx)>Math.abs(ty))?'rot':(g.type==='mouse'?'none':'travel');root.classList.add('dr')}
  if(g.mode==='rot'){const o=F[g.fi];o.yaw+=dx*.0085;o.pitch=clamp(o.pitch+dy*.006,-1,1);g.vr=g.vr*.5+(dx*.0085)*.5;o.vyaw=0}
  else if(g.mode==='travel'){tp=clamp(tp+(-dy)/(H*2.8),0,1);g.v=g.v*.6+(-dy/dt)*.4}
  g.x=e.clientX;g.y=e.clientY;g.t=e.timeStamp;
});
const up=e=>{if(!g)return;const late=e.timeStamp-g.t>90;
  if(g.mode==='rot'&&!late)F[g.fi].vyaw=g.vr;
  if(g.mode==='travel'&&!late)tp=clamp(tp+g.v*260/(H*2.8),0,1);
  g=null;root.classList.remove('dr')};
root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{
  if(!active())return;const k=e.key;let d=0;
  if(k==='ArrowDown')d=.05;else if(k==='ArrowUp')d=-.05;else if(k==='PageDown'||(k===' '&&!e.shiftKey))d=.16;else if(k==='PageUp'||(k===' '&&e.shiftKey))d=-.16;
  else if((k==='ArrowLeft'||k==='ArrowRight')&&focus>=0){F[focus].vyaw+=(k==='ArrowLeft'?-1:1)*.06;e.preventDefault();return}
  else if(k==='Home'){tp=0;e.preventDefault();return}else if(k==='End'){tp=1;e.preventDefault();return}
  if(d){tp=clamp(tp+d,0,1);e.preventDefault()}
});
rail.forEach((b,i)=>b.onclick=()=>{tp=STEP[i]});
q('#apBack').onclick=()=>{tp=0};
addEventListener('resize',()=>{if(active())size()});

/* ---------- rendu ---------- */
function proj(x,y,z,cz){const dz=z-cz;if(dz<.25)return null;const k=f/dz;return[W/2+x*k,hy+(camY-y)*k,k]}
function drawHole(t,rise,rev,r,RM){
  const cx=W/2,cyA=hy+r*1.06*(1-eio(rise)),T=RM?0:t,sc=clamp(r/260,.75,1.5);
  // ombre (horizon des événements) : masque les étoiles
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,hy);ctx.clip();
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.beginPath();ctx.arc(cx,cyA,r*.985,Math.PI,2*Math.PI);ctx.fill();
  ctx.globalCompositeOperation='lighter';
  const gA=.26*rise,gr=ctx.createRadialGradient(cx,cyA,r*.9,cx,cyA,r*1.9);
  gr.addColorStop(0,'rgba(139,92,246,0)');gr.addColorStop(.08,'rgba(139,92,246,'+gA+')');gr.addColorStop(.35,'rgba(109,63,224,'+gA*.35+')');gr.addColorStop(1,'rgba(139,92,246,0)');
  ctx.fillStyle=gr;ctx.fillRect(cx-r*1.9,cyA-r*1.9,r*3.8,r*1.9+(hy-cyA));
  if(rise>0){
    ctx.lineWidth=Math.max(2,r*.02);ctx.strokeStyle='rgba(139,92,246,.32)';ctx.shadowColor='rgba(139,92,246,.9)';ctx.shadowBlur=r*.1;
    ctx.beginPath();for(let a=Math.PI;a<=2*Math.PI+.001;a+=.02){const rr=r*(1+.007*Math.sin(a*5+T*.0006)+.004*Math.sin(a*13-T*.0011))-r*.012*(-Math.sin(a));const x=cx+Math.cos(a)*rr,y=cyA+Math.sin(a)*rr;a===Math.PI?ctx.moveTo(x,y):ctx.lineTo(x,y)}
    ctx.stroke();ctx.shadowBlur=0;
    for(const s of ARC){
      const a=Math.PI+(((s.ph+T*s.sp)%Math.PI)+Math.PI)%Math.PI,tf=-Math.sin(a);
      const rr=r*(1+.007*Math.sin(a*5+T*.0006)+.004*Math.sin(a*13-T*.0011)),th=r*(.011+.034*Math.pow(tf,1.4));
      const R=rr-s.u*th;
      dot(cx+Math.cos(a)*R,cyA+Math.sin(a)*R,s.s*sc,s.a*rise*(RM?1:.75+.25*Math.sin(T*.003+s.ph*40)),s.c);
    }
    flush();
  }
  ctx.restore();ctx.globalCompositeOperation='lighter';
  if(rev<=0)return;
  // horizon étendu, fin et pointillé
  const hw=W*.5*eio(rev);
  const hg=ctx.createLinearGradient(cx-hw,0,cx+hw,0);hg.addColorStop(0,'rgba(201,244,248,0)');hg.addColorStop(.5,'rgba(201,244,248,.22)');hg.addColorStop(1,'rgba(201,244,248,0)');
  ctx.fillStyle=hg;ctx.fillRect(cx-hw,hy-.5,hw*2,1);
  for(const h of HZ){const x=cx+h.x*W*.5;if(Math.abs(x-cx)>hw)continue;dot(x,hy+h.jy,1,h.a*(RM?1:.6+.4*Math.sin(T*.002+h.tw)),h.c)}
  // disque d'accrétion : la ligne d'horizon du logo, faite d'étoiles en orbite
  const lw=Math.min(hw,r*1.2);
  ctx.save();ctx.shadowColor='rgba(150,250,255,.9)';ctx.shadowBlur=r*.05;ctx.globalAlpha=.55;ctx.fillStyle='#e9fdff';
  ctx.beginPath();ctx.ellipse(cx,hy,lw,Math.max(.8,r*.006),0,0,6.283);ctx.fill();ctx.restore();
  for(const d of DISK){
    const th=d.th+(RM?0:T*.00035/Math.pow(d.rf,1.5)),R=d.rf*r*.7,x=cx+Math.cos(th)*R;
    if(Math.abs(x-cx)>hw)continue;const st=Math.sin(th);
    const y=hy+st*R*.016+d.jy;
    const dop=.55+.45*(-Math.cos(th));
    dot(x,y,d.s*sc,d.a*dop*(.35+.65*Math.abs(st))*sst(2.75,2.3,d.rf),d.c);
  }
  // reflet violet sous l'horizon
  for(const l of LOW){const x=cx+l.u*r*.95;if(Math.abs(x-cx)>hw)continue;dot(x,hy+r*(.032+.014*(1-l.u*l.u))+l.jy,1.1*sc,l.a*(1-Math.pow(Math.abs(l.u),4))*(RM?1:.7+.3*Math.sin(T*.002+l.tw))*rev,l.c)}
  flush();
}
function drawForm(i,t,cz,RM,dt){
  const QS=Math.max(stride,QA);
  const o=F[i],dz=o.z-cz;
  if(!(g&&g.mode==='rot'&&g.fi===i)){o.yaw+=o.vyaw+(RM?0:o.auto*dt);o.vyaw*=.95;if(!g)o.pitch*=.996}
  if(dz<DF*.3||dz>DF*3.6)return;
  const a=RM?1:sst(3.4*DF,1.45*DF,dz),A=a*sst(.32*DF,.7*DF,dz);if(A<.01)return;
  const e=eio(a),grow=a*1.12,yw=o.yaw0+o.yaw+(o.sway&&!RM?Math.sin(t*.00045)*o.sway:0),cy=Math.cos(yw),sy=Math.sin(yw),cp=Math.cos(o.pitch),sp=Math.sin(o.pitch);
  let ca=1,sa=0,ct=1,st=0,ccs=1,csn=0,cbob=0;if(o.kind==='coin'){const sp2=RM?.5:t*.0011;ccs=Math.cos(sp2);csn=Math.sin(sp2);cbob=RM?0:Math.sin(t*.0016)*.025}if(o.kind==='galaxy'){const gg=RM?0:t*.00008;ca=Math.cos(gg);sa=Math.sin(gg);ct=Math.cos(o.tilt);st=Math.sin(o.tilt)}
  const wx=FX[i],wy=FY[i],S=FS[i],n=o.n,L=o.L,SC=o.SC,sc=clamp(Math.sqrt(HS[i]/260),.75,1.15),T=t*.0018;
  // halo
  const c0=proj(wx,wy,o.z,cz);
  if(c0){const rr=S*c0[2]*1.25,gr=ctx.createRadialGradient(c0[0],c0[1],0,c0[0],c0[1],rr);gr.addColorStop(0,'rgba(139,92,246,'+(.16*A)+')');gr.addColorStop(1,'rgba(139,92,246,0)');ctx.fillStyle=gr;ctx.fillRect(c0[0]-rr,c0[1]-rr,rr*2,rr*2)}
  const WA=o.WA;
  for(let j=0;j<n;j++){
    WA[j]=0;if(QS>1&&j%QS&&!o.keep)continue;
    let x,y,z;const j3=j*3;
    if(o.kind==='tree'){if(o.D[j]>grow)continue;x=L[j3];y=L[j3+1];z=L[j3+2]}
    else{x=SC[j3]+(L[j3]-SC[j3])*e;y=SC[j3+1]+(L[j3+1]-SC[j3+1])*e;z=SC[j3+2]+(L[j3+2]-SC[j3+2])*e}
    if(o.kind==='galaxy'){const x1=x*ca-z*sa,z1=x*sa+z*ca;const y2=y*ct-z1*st,z2=y*st+z1*ct;x=x1;y=y2;z=z2}
    else if(o.kind==='coin'&&j>=o.coin[0]&&j<o.coin[1]){const dx0=x-o.ccx,dz0=z-o.ccz;x=o.ccx+dx0*ccs-dz0*csn;z=o.ccz+dx0*csn+dz0*ccs;y+=cbob}
    const x1=x*cy-z*sy,z1=x*sy+z*cy,y2=y*cp-z1*sp,z2=y*sp+z1*cp;
    const dzp=o.z+z2*S*.8-cz;if(dzp<.3)continue;const k=f/dzp;
    const X=W/2+(wx+x1*S)*k,Y=hy+(camY-(wy+y2*S))*k;
    if(X<-10||X>W+10||Y<-10||Y>H+10)continue;
    let al=A*o.A[j]*(.7+.3*(1-z2)*.5);if(o.kind==='tree')al*=clamp((grow-o.D[j])/.05,0,1);
    if(!RM)al*=.8+.2*Math.sin(T+j);
    dot(X,Y,Math.min(3.4,Math.max(.7,o.Sz[j]*1.3*(k/kf)*sc)),al,o.C[j]);
    o.WX[j]=X;o.WY[j]=Y;WA[j]=al;
  }
  flush();
  if(o.LN.length){const k2=sst(.6,1,e);if(k2>0){ctx.lineWidth=.6;ctx.strokeStyle='#a98bff';ctx.beginPath();let any=false;
    for(const [a1,b1] of o.LN){if(WA[a1]&&WA[b1]){ctx.moveTo(o.WX[a1],o.WY[a1]);ctx.lineTo(o.WX[b1],o.WY[b1]);any=true}}
    if(any){ctx.globalAlpha=.22*A*k2;ctx.stroke();ctx.globalAlpha=1}}}
  if(!RM)for(const pu of o.PU){const u=(t*.001*pu.sp+pu.o)%1,id=pu.seq[Math.floor(u*pu.seq.length)];if(WA[id]){dot(o.WX[id],o.WY[id],3,A*sst(.6,1,e),4);dot(o.WX[id],o.WY[id],7,.25*A*sst(.6,1,e),5)}}
  flush();
  return dz;
}

function render(t,dt){
  const RM=RMq,it=RM?99:(t-enterT)/1000,cz=p*TRAVEL;
  const rev=clamp(it/1.3,0,1),rise=clamp((it-.7)/1.6,0,1),wave=RM?1e9:cz+Math.max(0,(it-1.5)/2.3)*(PL+10);
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';
  const par=p*10;
  for(const s of SKY){const y=s.y*hy*.98+par*s.y;if(y>hy-2)continue;dot(s.x*W,y,s.s,s.a*(RM?1:.6+.4*Math.sin(t*.001*s.sp+s.tw))*clamp(it/1.2,0,1),s.c)}
  flush();
  const r=lerp(r0,r1,eio(p));
  drawHole(t,rise,rev,r,RM);
  for(const gp of GROUND){const pr=proj(gp.x,0,gp.z,cz);if(!pr||pr[1]>H||pr[0]<-4||pr[0]>W+4)continue;dot(pr[0],pr[1],Math.max(.6,Math.min(2,pr[2]*.02)),gp.a*sst(PL,PL-30,gp.z)*(RM?1:.7+.3*Math.sin(t*.0015+gp.tw))*rev,gp.c)}
  for(let pi=0;pi<PATH.length;pi+=QA){const pt=PATH[pi];
    if(pt.z>wave)continue;const dz=pt.z-cz;if(dz<.5)continue;
    const x=cxPath(pt.z)+pt.u*(.95-.35*pt.z/PL),pr=proj(x,0,pt.z,cz);if(!pr||pr[1]>H+4)continue;
    const lit=RM?1:clamp((wave-pt.z)/7,0,1);
    dot(pr[0],pr[1],Math.max(.7,Math.min(2.4,pt.s*pr[2]*.016)),lit*(.2+.8*Math.exp(-dz/26))*(RM?1:.7+.3*Math.sin(t*.003+pt.tw))*(.55+.45*sst(.5,4,dz))*sst(PL,PL-25,pt.z),pt.c);
  }
  flush();
  let fd=1e9;focus=-1;
  for(let i=F.length-1;i>=0;i--){const dz=drawForm(i,t,cz,RM,dt);if(dz!==undefined&&dz>DF*.55&&dz<DF*2.2&&Math.abs(dz-DF)<fd){fd=Math.abs(dz-DF);focus=i}}
  ctx.globalCompositeOperation='source-over';
  root.classList.toggle('gr',focus>=0);
  let near=0,best=9;STEP.forEach((s,i)=>{const d=Math.abs(s-p);if(d<best){best=d;near=i}});
  for(let i=0;i<F.length;i++){
    const dz=F[i].z-cz,v=sst(1.62*DF,1.42*DF,dz)*sst(.68*DF,.8*DF,dz)*(RM?1:clamp(it-2,0,1)),on=v>.5,c=cards[i];
    if(c.classList.contains('on')!==on){c.classList.toggle('on',on);c.setAttribute('aria-hidden',on?'false':'true')}
  }
  intro.classList.toggle('off',p>.05);hint.classList.toggle('off',p>.03);
  const eo=p>.965;if(end.classList.contains('on')!==eo){end.classList.toggle('on',eo);end.setAttribute('aria-hidden',eo?'false':'true')}
  rail.forEach((b,i)=>i===near?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
}

let msA=0,QA=1;
window.apTick=function(t){
  const c=typeof cur==='string'?cur:'';
  if(c!==prev){prev=c;if(c==='apropos'){size();if(tp<.02){tp=p=0;enterT=t}}}
  if(c!=='apropos')return;
  const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;
  if(RMq)p=tp;else{p+=(tp-p)*(1-Math.pow(.9,dt*60));if(Math.abs(tp-p)<1e-5)p=tp}
  const t0=performance.now();render(t,dt);msA=msA*.94+(performance.now()-t0)*.06;if(msA>8)QA=2;else if(msA<4)QA=1;
};
window.__ap={get p(){return p},set tp(v){tp=v},get focus(){return focus},get ms(){return msA},F,STEP};
})();
