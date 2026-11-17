/* ===== Fond étoilé commun : Direction artistique, Win Project, Nouveauté ===== */
(function(){
'use strict';
const cv=document.getElementById('skyCv');if(!cv)return;
const ctx=cv.getContext('2d'),RMq=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCN={direction:0,win:.22,nouveaute:.44};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let seed=777;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
const gauss=()=>{let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)};
const COL=['#8b5cf6','#a98bff','#c9b8ff','#c9f4f8','#ffffff','#7fe9f2'];

function sprite(c){const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(.12,c);gr.addColorStop(.4,c+'55');gr.addColorStop(1,c+'00');g.fillStyle=gr;g.fillRect(0,0,64,64);return s}
const SPR=['#a98bff','#c9f4f8','#c9b8ff','#7fe9f2'].map(sprite);
function galaxy(arms,hue){
  const N=256,s=document.createElement('canvas');s.width=s.height=N;const g=s.getContext('2d');g.globalCompositeOperation='lighter';
  const core=g.createRadialGradient(N/2,N/2,0,N/2,N/2,N*.22);core.addColorStop(0,'rgba(255,255,255,.9)');core.addColorStop(.25,hue+'aa');core.addColorStop(1,hue+'00');g.fillStyle=core;g.fillRect(0,0,N,N);
  for(let i=0;i<2600;i++){const arm=i%arms,r=Math.pow(rnd(),.6),a=arm*6.2832/arms+r*4.4+gauss()*.22;const x=N/2+Math.cos(a)*r*N*.46,y=N/2+Math.sin(a)*r*N*.46;
    g.globalAlpha=(.25+rnd()*.6)*(1-r*.5);g.fillStyle=COL[r<.25?4:(rnd()<.5?(hue==='#7fe9f2'?3:1):(rnd()<.5?2:5))];const z=r<.2?1.6:1+rnd();g.fillRect(x,y,z,z)}
  return s;
}
const GSP=[galaxy(2,'#a98bff'),galaxy(3,'#7fe9f2'),galaxy(4,'#c9b8ff')];

const STARS=[];for(let i=0;i<820;i++)STARS.push({x:rnd(),y:rnd(),s:.5+Math.pow(rnd(),3)*1.9,c:rnd()<.62?4:(rnd()<.5?3:(rnd()<.5?2:1)),a:.2+rnd()*.7,tw:rnd()*6.283,sp:.5+rnd()*2.2,d:.15+rnd()*.85});
const BIG=[];for(let i=0;i<22;i++)BIG.push({x:rnd(),y:rnd(),s:6+rnd()*16,k:(rnd()*4)|0,a:.3+rnd()*.45,tw:rnd()*6.283,d:.5+rnd()*.8});
const GAL=[];for(let i=0;i<6;i++)GAL.push({x:rnd(),y:.08+rnd()*.84,s:60+rnd()*150,k:i%3,rot:rnd()*6.283,vr:(rnd()<.5?-1:1)*(.00002+rnd()*.00004),tilt:.35+rnd()*.5,a:.22+rnd()*.22,d:.6+rnd()*.6});
const NEB=[];for(let i=0;i<5;i++)NEB.push({x:rnd(),y:rnd(),r:.25+rnd()*.35,c:rnd()<.75?'139,92,246':'127,233,242',a:.018+rnd()*.025,d:.3+rnd()*.3});

let odd=false,W=0,H=0,D=1,ox=0,lastOn=-1e9,shoot=null,next=2500;
const M={x:.5,y:.5,sx:.5,sy:.5};
function size(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,1.25);cv.width=Math.round(W*D);cv.height=Math.round(H*D)}
size();addEventListener('resize',size);
addEventListener('pointermove',e=>{M.x=e.clientX/W;M.y=e.clientY/H},{passive:true});
const wrap=v=>((v%1)+1)%1;

window.skyTick=function(t){
  const c=typeof cur==='string'?cur:'',on=c in SCN;
  if(on)lastOn=t;else if(t-lastOn>1900)return;
  if((odd=!odd)&&!RMq)return;
  if(on){const tg=SCN[c];ox+=(tg-ox)*(RMq?1:.025)}
  M.sx+=(M.x-M.sx)*.04;M.sy+=(M.y-M.sy)*.04;
  const T=RMq?0:t,px=(M.sx-.5),py=(M.sy-.5),mn=Math.min(W,H);
  ctx.setTransform(D,0,0,D,0,0);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';
  for(const n of NEB){const x=wrap(n.x-ox*n.d)*W-px*40*n.d,y=n.y*H-py*20*n.d,r=n.r*Math.max(W,H),g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+n.c+','+n.a+')');g.addColorStop(1,'rgba('+n.c+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
  for(const g of GAL){const x=wrap(g.x-ox*g.d)*(W+300)-150-px*34*g.d,y=g.y*H-py*18*g.d,s=g.s*clamp(mn/800,.55,1.1);
    ctx.save();ctx.globalAlpha=g.a;ctx.translate(x,y);ctx.rotate(g.rot*.3);ctx.scale(1,g.tilt);ctx.rotate(g.rot+T*g.vr);ctx.drawImage(GSP[g.k],-s,-s,s*2,s*2);ctx.restore()}
  let cc=-1;
  for(const s of STARS){const x=wrap(s.x-ox*s.d)*W-px*22*s.d,y=s.y*H-py*12*s.d;if(s.c!==cc){ctx.fillStyle=COL[s.c];cc=s.c}
    ctx.globalAlpha=s.a*(RMq?1:.55+.45*Math.sin(T*.001*s.sp+s.tw));ctx.fillRect(x-s.s/2,y-s.s/2,s.s,s.s)}
  for(const b of BIG){const x=wrap(b.x-ox*b.d)*W-px*30*b.d,y=b.y*H-py*16*b.d,s=b.s*clamp(mn/800,.5,1)*(RMq?1:.85+.15*Math.sin(T*.0012+b.tw));ctx.globalAlpha=b.a;ctx.drawImage(SPR[b.k],x-s,y-s,s*2,s*2)}
  ctx.globalAlpha=1;
  if(!RMq){if(!shoot&&t>next){const l=rnd()<.5;shoot={x:l?W*(.05+rnd()*.4):W*(.55+rnd()*.4),y:H*(.03+rnd()*.35),vx:(l?1:-1)*(5+rnd()*4),vy:1.5+rnd()*1.8,life:0}}
    if(shoot){shoot.life+=.016;shoot.x+=shoot.vx*2;shoot.y+=shoot.vy*2;shoot.life+=.016;const al=Math.sin(Math.min(1,shoot.life/1.1)*Math.PI),g=ctx.createLinearGradient(shoot.x,shoot.y,shoot.x-shoot.vx*16,shoot.y-shoot.vy*16);
      g.addColorStop(0,'rgba(233,253,255,'+al+')');g.addColorStop(1,'rgba(201,244,248,0)');ctx.strokeStyle=g;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(shoot.x,shoot.y);ctx.lineTo(shoot.x-shoot.vx*16,shoot.y-shoot.vy*16);ctx.stroke();
      if(shoot.life>1.1){shoot=null;next=t+5000+rnd()*7000}}}
  ctx.globalCompositeOperation='source-over';
};
})();
