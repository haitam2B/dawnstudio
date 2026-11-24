/* ===== Win Project : catalogue scénarisé en liquid glass ===== */
(function(){
'use strict';
const root=document.getElementById('wn'),rows=document.getElementById('wnRows'),sec=document.getElementById('s-win');
if(!root||typeof WK==='undefined'||typeof IMG==='undefined')return;
const RMq=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* nouvelles affiches */
IMG.f='win/hakimi.webp';IMG.fp='win/fauxpli_spread.webp';IMG.dl='win/pnl_dll10.webp';IMG.pr='win/psg_roma.webp';IMG.sb='win/starboy10.webp';IMG.pe='win/peau_spread.webp';
const TH={fp:'win/fauxpli_c1.webp',pe:'win/peau_c1.webp'};
IMG.g='win/wemby.webp';IMG.h='win/curry.webp';
WK.f={t:'Hakimi',c:'Affiche de performance · Paris Saint-Germain',a:'Célébrer une soirée à 3 buts et 2 passes décisives par la joie plutôt que par la force : le sourire du joueur devient le sujet de l’affiche.',p:'Double exposition : le portrait en gros plan, à gauche, se dissout dans une brume bleu nuit et laisse place à la course de célébration sur la pelouse. Le nom descend lettre par lettre le long du bord gauche, les statistiques ferment le bas.',y:'Capitales sans empattements très espacées, blanc cassé. Le nom vertical rythme l’image comme une colonne, la ligne de stats se lit d’un seul coup d’œil.',k:['#06161b','#213826','#c8173a','#a89e91','#f1efe9']};
WK.g={t:'Wemby',c:'Affiche de performance · San Antonio Spurs',a:'52 points, 24 rebonds, 8 contres : un soir hors norme mérite une image presque mythologique. Le cri du joueur sous un faisceau de lumière, comme une apparition.',p:'Joueur de profil, tête renversée vers la source lumineuse. Des ondes de lumière s’échappent de son dos comme des ailes. Score et logos en haut à droite, nom vertical à gauche, statistiques alignées en bas.',y:'Capitales romaines à empattements, ciselées dans un métal argent-or, pour donner au nom le poids d’une inscription gravée. Stats en capitales fines très espacées.',k:['#0d0f11','#1e1f21','#464140','#bfb8bb','#c9b98f']};
WK.h={t:'Curry',c:'Affiche de performance · Golden State Warriors',a:'Prendre le contre-pied des affiches sombres : une version claire, aérienne, où le dribble de Curry suffit à raconter ses 44 points.',p:'Fond blanc, joueur en pied en plein dribble, légèrement décalé à droite. Une courbe du terrain et deux traits de vitesse donnent le mouvement, le reflet bleu et jaune au sol rappelle les couleurs des Warriors.',y:'Nom vertical en capitales géométriques très fines, bleu acier. Score et statistiques en sans-serif gras bleu marine pour rester lisibles sur le blanc.',k:['#fdfdfe','#1d428a','#ffc72c','#6b8fd6','#bbafac']};

/* couvertures de livres : la vignette montre la 1re de couverture, la vue agrandie montre la 1re et la 4e */
WK.fp={t:'Faux pli',c:'Couverture de livre · 1re et 4e de couverture · Cahiers de culture visuelle N° 01',a:'Un livre documentaire sur l’art digital, tiraillé entre la règle et l’accident. La couverture devait montrer cette tension en une seule image : une forme parfaitement calculée que quelque chose vient dérégler.',p:'Sur la 1re de couverture, un tube annelé noué sur lui-même occupe le haut de la page, tranché par de fines bandes décalées comme un bug d’affichage. Le titre s’installe dessous, très grand. En 4e, le même nœud remonte par le bas de la page et laisse le haut au texte de présentation, qui cite Bridget Riley, Vera Molnár et Rosa Menkman.',y:'Titre en serif classique, « Faux » en romain et « pli » en italique : la lettre penche comme le pli qu’elle nomme. Le sous-titre et les mentions de collection restent en sans-serif sobre, avec des filets fins pour cadrer la page.',k:['#e4dafc','#2a1530','#6a1f4f','#f26a2b','#fbb57e']};
WK.pe={t:'Peau d’écran',c:'Couverture de livre · 1re et 4e de couverture · Cahiers de culture visuelle N° 02',a:'Le portrait à l’âge du pixel : combien de signes faut-il pour qu’un visage reste un visage ? La couverture répond en montrant la disparition progressive des détails.',p:'En 1re de couverture, un profil en noir et blanc se défait de gauche à droite : la peau devient trame de points, puis caractères ASCII. En 4e, un gros plan sur l’œil reprend le même passage de la photo au texte, au-dessus d’une présentation qui relie la sérigraphie de Warhol aux portraits ASCII de Vuk Ćosić.',y:'Grotesque grasse et compacte pour le titre, posée en blanc cassé sur le portrait. Texte courant et mentions dans la même famille, en vert profond sur un aplat vert acide qui reprend la couleur de la trame.',k:['#07221d','#526e52','#ccf363','#bacd91','#f3ecdc']};

WK.dl={t:'Dans la légende',c:'Édition 10 ans · pochette d’album · PNL · concept non officiel',a:'Fêter les dix ans de « Dans la légende » sans refaire la pochette d’origine : garder le face-à-face des deux frères et faire entrer dans l’image le rêve d’ailleurs qui traverse l’album, un coucher de soleil sur la mer, avec une palmeraie au loin.',p:'Les deux visages, coupés par les bords, se regardent de part et d’autre d’un ciel nocturne qui ouvre un couloir au centre. L’horizon n’apparaît que dans les verres des lunettes, en orange et magenta, seule source chaude de l’image. Le logo de PNL flotte en haut de ce couloir, le titre le ferme en bas.',y:'Titre en capitales géométriques fines et très espacées, encadré de doubles filets, dans l’esprit des génériques des années 80. « Édition 10 ans » en capitales plus petites, dessous, pour ne pas concurrencer le titre.',k:['#111b46','#184774','#488da0','#c2318f','#ff7d3a']};

WK.pr={t:'PSG – AS Roma',c:'Affiche de match · Ligue des champions · concept non officiel',a:'Raconter le match du point de vue des visiteurs : les Romains arrivent à Paris, et la ville entière les attend. L’affiche joue le face-à-face avant le coup d’envoi, quand tout est encore possible.',p:'Trois joueurs parisiens dominent le haut de l’image comme des monuments, de part et d’autre de la tour Eiffel, au-dessus du Parc des Princes. Au premier plan, Dybala, Soulé et Mancini remontent de dos une avenue d’automne vers le stade, entre les supporters et les drapeaux giallorossi. Un drapeau romain flotte sur le bord droit et referme le cadre.',y:'Titre en linéale condensée très grasse, bleu nuit, calé en haut à gauche. Compétition et date en capitales espacées, en contrepoint à droite et en bas, sur un fond papier légèrement texturé qui donne un air d’affiche imprimée.',k:['#dfc9b8','#1f2a4d','#c0242f','#813b39','#e3a23b']};
WK.sb={t:'Starboy',c:'Édition 10 ans · pochette d’album · The Weeknd · concept non officiel',a:'Pour les dix ans de Starboy, reprendre la croix lumineuse de la pochette d’origine et la transformer en porte : l’artiste ne pose plus devant elle, il y entre, de dos, comme on referme une époque.',p:'Le X rouge et bleu cobalt occupe le centre et se reflète au sol en longs faisceaux. La silhouette, seule source sombre au milieu de la lumière, marche vers le point de croisement. Le titre écrase tout le haut de l’image, les mentions restent discrètes dans les deux coins du bas.',y:'Titre en capitales très grasses et serrées, jaune, à la texture usée d’une impression sérigraphiée, en clin d’œil au lettrage d’origine. Mentions en linéale grasse crème, « The Weeknd » et la date en plus grand, le reste en dessous.',k:['#060609','#e3102b','#2b3fd6','#f2cd2e','#efe6d2']};

const LC=typeof LCA!=='undefined'?LCA:{};
const CATS=[
  {k:'sport',t:'Designs sportifs',d:'Affiches de match et de performance',items:[['pr',1],['f',1],['g',1],['h',1],['d'],['c'],['a'],['b']]},
  {k:'film',t:'Affiches de films',d:'Redesigns et posters de cinéma',items:[['e']]},
  {k:'livre',t:'Couvertures de livres',d:'1re et 4e de couverture · édition',items:[['pe',1],['fp',1]]},
  {k:'album',t:'Covers d’album',d:'Pochettes et visuels musicaux',items:[['sb',1],['dl',1]]},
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
  const row=document.createElement('section');row.className='wn-row';row.dataset.k=c.k;row.setAttribute('aria-label',c.t);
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
function load(){if(loaded)return;loaded=true;root.querySelectorAll('img[data-src]').forEach(im=>{im.src=TH[im.dataset.src]||IMG[im.dataset.src]})}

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
