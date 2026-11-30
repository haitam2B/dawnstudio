/* ===== Tarifs & paiement : l'étoile de Direction artistique ===== */
(function(){
'use strict';
const tf=document.getElementById('tf');if(!tf)return;
const $=s=>tf.querySelector(s),star=document.getElementById('tfStar'),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* [nom, catégorie, prix, inclus, type du formulaire, choix pré-rempli] */
const PR=[
  ['Affiche de match ou de performance','Sport',119,['1 visuel 4:5 + version story 9:16','2 tours de retouches','Fichiers HD pour le web'],'affiche',{natureAff:'Événement sportif'}],
  ['Affiche d’événement, de tournoi ou de film','Affiche',139,['1 affiche + 1 déclinaison','2 tours de retouches','PDF prêt à imprimer'],'affiche',null],
  ['Pack jour de match','Réseaux',209,['3 visuels coordonnés : annonce, story, résultat','2 tours de retouches'],'reseaux',{count:'3'}],
  ['Pochette de single','Musique',79,['1 pochette 3000 × 3000 px','Prête pour les plateformes','2 tours de retouches'],'pochette',{formatPoch:'Single'}],
  ['Pochette d’album ou d’EP','Musique',169,['Pochette + dos','Visuel promo carré et story','2 tours de retouches'],'pochette',null],
  ['Couverture de livre (1re seule)','Édition',139,['1re de couverture pour l’ebook','2 tours de retouches'],'livre',{formatLivre:'1re seule (ebook)'}],
  ['Couverture complète','Édition',249,['1re, dos et 4e prêts pour l’imprimeur','Mise en page du texte de 4e','2 tours de retouches'],'livre',{formatLivre:'Couverture complète (impression)'}],
  ['Logo','Identité',269,['3 pistes, 2 tours de retouches','Versions couleur et noir et blanc','Formats web et impression'],'logo',null],
  ['Identité visuelle ou refonte de DA','Identité',690,['Logo, palette, typographies','Mini charte en PDF','3 déclinaisons (maillot, affiche, réseaux…)'],'da',null]
];
const OPT=[['Tour de retouches supplémentaire','20 €'],['Format ou déclinaison en plus','25 €'],['Fichiers sources (PSD, AI)','40 €'],['Livraison express, moins de 72 h','+30 %'],['Rendu 3D d’un maillot ou d’un objet','sur devis']];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
$('#tfGrid').innerHTML=PR.map((p,i)=>'<button type="button" class="tf-card wg" data-i="'+i+'" aria-label="'+esc(p[0])+', à partir de '+p[2]+' € : décrire mon projet"><span class="wc-glare"></span><span class="tf-cat">'+esc(p[1])+'</span><span class="tf-h4">'+esc(p[0])+'</span><span class="tf-price"><small>à partir de</small> <b>'+p[2]+' €</b></span><span class="tf-ul">'+p[3].map(x=>'<span class="tf-li">'+esc(x)+'</span>').join('')+'</span><span class="tf-pick">Choisir cette prestation <em>→</em></span></button>').join('');
$('#tfOpts').innerHTML=OPT.map(o=>'<li><span>'+esc(o[0])+'</span><b>'+esc(o[1])+'</b></li>').join('');

/* reflet du verre qui suit le pointeur */
tf.addEventListener('pointermove',e=>{const c=e.target.closest('.tf-card');if(!c||e.pointerType!=='mouse')return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  c.style.setProperty('--mx',(x*100).toFixed(1)+'%');c.style.setProperty('--my',(y*100).toFixed(1)+'%');c.style.setProperty('--sh',(120-x*170).toFixed(0)+'%');
  if(!RM){c.style.setProperty('--ry',((x-.5)*7).toFixed(2)+'deg');c.style.setProperty('--rx',((.5-y)*6).toFixed(2)+'deg')}},{passive:true});
tf.addEventListener('pointerout',e=>{const c=e.target.closest('.tf-card');if(c&&!c.contains(e.relatedTarget)){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
$('#tfGrid').addEventListener('click',e=>{const c=e.target.closest('.tf-card');if(!c)return;const p=PR[+c.dataset.i];
  c.classList.add('pick');hide(true);
  setTimeout(()=>{c.classList.remove('pick');if(window.vvOpenService)window.vvOpenService(p[4],{svc:p[0],price:'à partir de '+p[2]+' €',preset:p[5]});else window.vvOpen&&window.vvOpen()},RM?0:520)});

/* ouverture : l'étoile s'embrase, puis on bascule dans une autre galaxie */
let open=false,last=null,from=null,tm=0;
const main=document.querySelector('main'),nav=document.querySelector('nav');
function geom(el){const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;return{cx,cy,r0:Math.max(6,Math.min(r.width,r.height)*.18),R:Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))+30}}
function show(el){
  if(open)return;open=true;last=document.activeElement;from=(el&&el.nodeType===1&&el.getBoundingClientRect().width)?el:null;
  tf.hidden=false;main.inert=true;nav.inert=true;$('#tfS').scrollTop=0;clearTimeout(tm);
  if(from&&!RM){const g=geom(from);tf.style.setProperty('--cx',g.cx+'px');tf.style.setProperty('--cy',g.cy+'px');
    if(from===star)star.classList.add('go');
    tf.classList.add('warp');
    tf.style.transition='none';tf.style.clipPath='circle('+g.r0+'px at '+g.cx+'px '+g.cy+'px)';tf.getBoundingClientRect();
    tf.style.transition='clip-path 1.05s cubic-bezier(.7,0,.2,1) .18s,opacity .3s';tf.style.clipPath='circle('+g.R+'px at '+g.cx+'px '+g.cy+'px)';
    tm=setTimeout(()=>{if(open){tf.style.transition='';tf.style.clipPath='none';tf.classList.remove('warp')}},1500)}
  else{tf.style.setProperty('--cx','50%');tf.style.setProperty('--cy','50%')}
  requestAnimationFrame(()=>requestAnimationFrame(()=>tf.classList.add('in')));
  setTimeout(()=>{try{$('#tfX').focus({preventScroll:true})}catch(e){}},80);
}
function hide(quick){
  if(!open)return;open=false;clearTimeout(tm);main.inert=false;nav.inert=false;
  if(location.hash==='#tarifs'){try{history.replaceState(null,'',location.pathname+location.search+'#'+(typeof cur!=='undefined'?cur:'accueil'))}catch(e){}}
  const fin=()=>{tf.hidden=true;tf.classList.remove('in','warp','out');tf.style.transition='';tf.style.clipPath='';star&&star.classList.remove('go');if(!quick){try{(from||last)&&(from||last).focus({preventScroll:true})}catch(e){}}};
  const vis=from&&from.getBoundingClientRect().width&&from.closest('.scene.on');
  if(RM){fin();return}
  if(vis&&!quick){const g=geom(from);star&&star.classList.remove('go');
    tf.style.transition='none';tf.style.clipPath='circle('+g.R+'px at '+g.cx+'px '+g.cy+'px)';tf.getBoundingClientRect();
    tf.style.transition='clip-path .8s cubic-bezier(.6,0,.2,1)';tf.style.clipPath='circle('+g.r0+'px at '+g.cx+'px '+g.cy+'px)';
    tm=setTimeout(fin,820)}
  else{tf.classList.add('out');tf.classList.remove('in');tm=setTimeout(fin,500)}
}
window.tfOpen=show;window.tfClose=()=>hide();window.tfIsOpen=()=>open;
$('#tfX').onclick=()=>hide();
$('#tfGo').onclick=()=>{hide(true);setTimeout(()=>window.vvOpen&&window.vvOpen(),RM?0:450)};
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#tarifs"]');if(!a)return;e.preventDefault();e.stopPropagation();show(a)});
document.addEventListener('keydown',e=>{if(open&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();hide()}},true);
addEventListener('hashchange',()=>{if(location.hash==='#tarifs')show()});
if(location.hash==='#tarifs')show();

/* l'étoile : attirée par le pointeur, s'illumine quand on s'approche */
if(star){
  const sc=document.getElementById('s-direction');let near=0,nt=0,px=-1e4,py=-1e4,raf=0;
  star.addEventListener('click',()=>show(star));
  addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
  function loop(){raf=0;if(!sc||!sc.classList.contains('on')||open)return;
    const r=star.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,d=Math.hypot(px-cx,py-cy),R=Math.max(160,r.width*1.6);
    nt=Math.max(0,1-d/R);near+=(nt-near)*.25;star.style.setProperty('--near',near.toFixed(3));
    const k=RM?0:near*.12;star.style.setProperty('--dx',((px-cx)*k).toFixed(1)+'px');star.style.setProperty('--dy',((py-cy)*k).toFixed(1)+'px');
    star.classList.toggle('hov',nt>.55);if(Math.abs(nt-near)>.01)raf=requestAnimationFrame(loop)}
  star.addEventListener('pointerleave',()=>{star.classList.remove('hov')});
}
})();
