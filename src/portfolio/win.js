/* ===== Win Project : catalogue scénarisé en liquid glass ===== */
(function(){
'use strict';
const root=document.getElementById('wn'),rows=document.getElementById('wnRows'),sec=document.getElementById('s-win');
if(!root||typeof WK==='undefined'||typeof IMG==='undefined')return;
const RMq=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* nouvelles affiches */
IMG.f='win/hakimi.webp';IMG.g='win/wemby.webp';IMG.h='win/curry.webp';
WK.f={t:'Hakimi',c:'Affiche de performance · Paris Saint-Germain',a:'Célébrer une soirée à 3 buts et 2 passes décisives par la joie plutôt que par la force : le sourire du joueur devient le sujet de l’affiche.',p:'Double exposition : le portrait en gros plan, à gauche, se dissout dans une brume bleu nuit et laisse place à la course de célébration sur la pelouse. Le nom descend lettre par lettre le long du bord gauche, les statistiques ferment le bas.',y:'Capitales sans empattements très espacées, blanc cassé. Le nom vertical rythme l’image comme une colonne, la ligne de stats se lit d’un seul coup d’œil.',k:['#06161b','#213826','#c8173a','#a89e91','#f1efe9']};
WK.g={t:'Wemby',c:'Affiche de performance · San Antonio Spurs',a:'52 points, 24 rebonds, 8 contres : un soir hors norme mérite une image presque mythologique. Le cri du joueur sous un faisceau de lumière, comme une apparition.',p:'Joueur de profil, tête renversée vers la source lumineuse. Des ondes de lumière s’échappent de son dos comme des ailes. Score et logos en haut à droite, nom vertical à gauche, statistiques alignées en bas.',y:'Capitales romaines à empattements, ciselées dans un métal argent-or, pour donner au nom le poids d’une inscription gravée. Stats en capitales fines très espacées.',k:['#0d0f11','#1e1f21','#464140','#bfb8bb','#c9b98f']};
WK.h={t:'Curry',c:'Affiche de performance · Golden State Warriors',a:'Prendre le contre-pied des affiches sombres : une version claire, aérienne, où le dribble de Curry suffit à raconter ses 44 points.',p:'Fond blanc, joueur en pied en plein dribble, légèrement décalé à droite. Une courbe du terrain et deux traits de vitesse donnent le mouvement, le reflet bleu et jaune au sol rappelle les couleurs des Warriors.',y:'Nom vertical en capitales géométriques très fines, bleu acier. Score et statistiques en sans-serif gras bleu marine pour rester lisibles sur le blanc.',k:['#fdfdfe','#1d428a','#ffc72c','#6b8fd6','#bbafac']};

const LC=typeof LCA!=='undefined'?LCA:{};
const CATS=[
  {k:'sport',t:'Designs sportifs',d:'Affiches de match et de performance',items:[['f',1],['g',1],['h',1],['d'],['c'],['a'],['b']]},
  {k:'film',t:'Affiches de films',d:'Redesigns et posters de cinéma',items:[['e']]},
  {k:'album',t:'Covers d’album',d:'Pochettes et visuels musicaux',items:[],soon:'Les premières pochettes arrivent bientôt'},
  {k:'logo',t:'Logos',d:'Identités et emblèmes',items:[['asptt'],['lcsb']]},
  {k:'autres',t:'Autres',d:'Concepts et projets hors cadre',items:[['f44']]}
];
const PROJ={
  asptt:{t:'ASPTT La Ciotat',s:'Refonte fictive · écusson et maillot',img:'asptt/logo_new.webp',cls:'logo',open:el=>window.ctOpen&&window.ctOpen(el)},
  lcsb:{t:'LCSB',s:'Refonte d’identité · logo',img:LC.logo_new,cls:'logo',open:el=>window.lcOpenFrom&&window.lcOpenFrom(el)},
  f44:{t:'Ferrari F44',s:'Concept car · pour Lewis Hamilton',img:'f44/f44_render.webp',cls:'car',open:el=>window.f44Open&&window.f44Open(el)}
};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let nProj=0;
CATS.forEach((c,ci)=>{
  const row=document.createElement('section');row.className='wn-row';row.setAttribute('aria-label',c.t);
  let h='<div class="wn-rh"><h3><i>0'+(ci+1)+'</i>'+esc(c.t)+'</h3><p>'+esc(c.d)+(c.items.length?' · '+c.items.length+' projet'+(c.items.length>1?'s':''):'')+'</p>'+
    '<div class="wn-nav"><button type="button" class="pv" aria-label="Projets précédents">←</button><button type="button" class="nx" aria-label="Projets suivants">→</button></div></div><div class="wn-track" role="list">';
  c.items.forEach((it,i)=>{
    const k=it[0];nProj++;
    if(PROJ[k]){const p=PROJ[k];h+='<button type="button" role="listitem" class="wc wc-proj '+p.cls+'" data-p="'+k+'" style="--d:'+i+'" aria-label="'+esc(p.t+', ouvrir le projet')+'"><span class="wc-im"><img alt="" src="'+esc(p.img||'')+'" loading="lazy"></span><span class="wc-t">'+esc(p.t)+'</span><span class="wc-s">'+esc(p.s)+'</span><span class="wc-glare" aria-hidden="true"></span></button>'}
    else{const d=WK[k];h+='<button type="button" role="listitem" class="wc wc-open" data-k="'+k+'" style="--d:'+i+'" aria-label="'+esc(d.t+', voir la conception')+'">'+(it[1]?'<span class="wc-new">Nouveau</span>':'')+'<span class="wc-im"><img alt="" data-src="'+k+'" loading="lazy"></span><span class="wc-t">'+esc(d.t)+'</span><span class="wc-s">'+esc(d.c)+'</span><span class="wc-glare" aria-hidden="true"></span></button>'}
  });
  if(!c.items.length||c.soon)h+='<div class="wc soon" role="listitem" style="--d:'+c.items.length+'"><span class="wc-im"><span>'+esc(c.soon||'Bientôt')+'</span></span><span class="wc-t">Bientôt</span><span class="wc-s">En préparation</span></div>';
  h+='</div>';row.innerHTML=h;rows.append(row);
});
document.getElementById('wnC').dataset.v=CATS.length;document.getElementById('wnN').dataset.v=nProj;

/* chargement des images, une fois la scène ouverte */
let loaded=false;
function load(){if(loaded)return;loaded=true;root.querySelectorAll('img[data-src]').forEach(im=>{im.src=IMG[im.dataset.src]})}

/* ouverture : vue agrandie (affiches) ou projet complet */
root.addEventListener('click',e=>{
  const c=e.target.closest('.wc-open,.wc-proj');if(!c||c.dataset.drag)return;
  if(c.dataset.p){PROJ[c.dataset.p].open(c);return}
  const fake={dataset:{i:c.dataset.k},getBoundingClientRect:()=>(c.querySelector('.wc-im,.wn-heroimg')||c).getBoundingClientRect()};
  if(typeof show==='function')show(fake);
});
root.querySelector('.wn-cta').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(typeof go==='function')go('accueil');setTimeout(()=>{window.hmWarp&&window.vvOpen?window.hmWarp(()=>window.vvOpen()):0},RMq?0:1500)});

/* reflets et inclinaison du verre */
root.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;const c=e.target.closest('.wc:not(.soon),.wn-heroc');if(!c)return;
  const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  c.style.setProperty('--mx',(x*100).toFixed(1)+'%');c.style.setProperty('--my',(y*100).toFixed(1)+'%');c.style.setProperty('--sh',(130-x*160).toFixed(0)+'%');
  if(!RMq&&c.classList.contains('wc')){c.style.setProperty('--ry',((x-.5)*14).toFixed(2)+'deg');c.style.setProperty('--rx',((.5-y)*12).toFixed(2)+'deg')}
},{passive:true});
root.addEventListener('pointerout',e=>{const c=e.target.closest('.wc');if(c&&!c.contains(e.relatedTarget)){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});

/* défilement des rangées : flèches, glisser à la souris, molette horizontale */
rows.querySelectorAll('.wn-row').forEach(row=>{
  const tr=row.querySelector('.wn-track'),pv=row.querySelector('.pv'),nx=row.querySelector('.nx');
  const upd=()=>{pv.disabled=tr.scrollLeft<8;nx.disabled=tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-8};
  const by=d=>tr.scrollBy({left:d*tr.clientWidth*.8,behavior:RMq?'auto':'smooth'});
  pv.onclick=()=>by(-1);nx.onclick=()=>by(1);tr.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);setTimeout(upd,300);
  let dg=null;
  tr.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;dg={x:e.clientX,s:tr.scrollLeft,m:0,id:e.pointerId}});
  tr.addEventListener('pointermove',e=>{if(!dg)return;const d=e.clientX-dg.x;dg.m=Math.max(dg.m,Math.abs(d));if(dg.m>6){if(!tr.classList.contains('dr')){tr.classList.add('dr');try{tr.setPointerCapture(dg.id)}catch(_){}}tr.scrollLeft=dg.s-d}});
  const end=()=>{if(!dg)return;const moved=dg.m>6;dg=null;tr.classList.remove('dr');if(moved){tr.querySelectorAll('.wc').forEach(c=>c.dataset.drag=1);setTimeout(()=>tr.querySelectorAll('.wc').forEach(c=>delete c.dataset.drag),60)}};
  tr.addEventListener('pointerup',end);tr.addEventListener('pointercancel',end);tr.addEventListener('lostpointercapture',end);
  tr.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey){e.preventDefault();tr.scrollLeft+=e.shiftKey?e.deltaY:e.deltaX}},{passive:false});
});

/* mise en scène : compteurs + rangées qui entrent une à une */
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{root,threshold:.15});
rows.querySelectorAll('.wn-row').forEach(r=>io.observe(r));
function count(){root.querySelectorAll('.wn-count b').forEach(b=>{const v=+b.dataset.v;if(RMq){b.textContent=v;return}const t0=performance.now();const st=t=>{const k=Math.min(1,(t-t0)/1100);b.textContent=Math.round(v*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)})}
let was=false;
new MutationObserver(()=>{const on=sec.classList.contains('on');if(on&&!was){load();root.scrollTop=0;setTimeout(count,700)}was=on}).observe(sec,{attributes:true,attributeFilter:['class']});
if(sec.classList.contains('on')){load();count();was=true}
})();
