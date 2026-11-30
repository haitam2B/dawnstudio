/* ===== Votre vision : la lueur qui devient une arche ===== */
(function(){
'use strict';
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const vv=q('#vv');if(!vv)return;
const cv=q('#vvCv'),ctx=cv.getContext('2d'),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,lerp=(a,b,t)=>a+(b-a)*t;
let seed=4242;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
const gauss=()=>{let u=0,v=0;while(!u)u=rnd();while(!v)v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v)};
const MAIL='studiodawn.design@proton.me';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const hex2rgb=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]};

/* ---------- configuration des parcours ---------- */
const PAL=[['#111111','Noir'],['#ffffff','Blanc'],['#a80f24','Rouge'],['#e4572e','Orange'],['#f2c14e','Jaune'],['#2e7d32','Vert'],['#1e88e5','Bleu'],['#0b1f4b','Marine'],['#8b5cf6','Violet'],['#e91e63','Rose'],['#c4a15a','Or'],['#7fe9f2','Cyan']];
const F={
  name:{l:'Nom du projet',t:'text',req:1,ph:'Ex. : La Ciotat Basket'},
  activity:{l:'Type d’activité',t:'text',req:1,ph:'Club, marque, restaurant, artiste…'},
  vision:{l:'Décrivez votre vision',t:'area',req:1,ph:'Ce que vous incarnez, ce qui doit changer, l’émotion à transmettre…'},
  idea:{l:'Votre idée',t:'area',req:1,ph:'Le sujet, l’ambiance, les références qui vous parlent…'},
  colorsOpt:{l:'Couleurs souhaitées',t:'colors',req:0},
  colors:{l:'Couleurs primaires',t:'colors',req:1},
  natureAff:{l:'Nature du projet',t:'chips',req:1,o:['Événement sportif','Concert / soirée','Promotion produit','Culture / film','Autre']},
  natureLogo:{l:'Nature du projet',t:'text',req:1,ph:'Activité, valeurs, public visé…'},
  natureSport:{l:'Nature du projet',t:'chips',req:1,o:['Club amateur','Club pro','Tournoi / événement','École / université','Entreprise']},
  format:{l:'Format',t:'chips',req:1,o:['A4','A3','A2','40 × 60 cm','50 × 70 cm','Story 9:16','Carré 1:1','Autre']},
  support:{l:'Impression ou numérique',t:'chips',req:1,o:['Impression','Numérique','Les deux']},
  sport:{l:'Sport',t:'chips',req:1,o:['Football','Basketball','Rugby'],def:'Football'},
  formatPoch:{l:'Format',t:'chips',req:1,o:['Single','EP','Album']},
  formatLivre:{l:'Couverture',t:'chips',req:1,o:['1re seule (ebook)','Couverture complète (impression)']},
  title:{l:'Titre',t:'text',req:1,ph:'Titre du livre, de l’album ou du single'},
  qty:{l:'Nombre de maillots (facultatif)',t:'number',req:0,ph:'Ex. : 25'},
  platforms:{l:'Plateformes',t:'multi',req:1,o:['Instagram','TikTok','Facebook','LinkedIn','X','YouTube','Snapchat','Pinterest']},
  count:{l:'Nombre de posts',t:'chips',req:1,o:['1','3','5','10','20 et +']},
  postkind:{l:'Nature des posts',t:'multi',req:1,o:['Promotion / pub','Post informatif','Annonce d’événement','Story','Carrousel','Autre']},
  files:{l:'Fichiers (logo, photos, références)',t:'files',req:0},
  comment:{l:'Commentaire',t:'area',req:0,ph:'Délais, budget, contraintes…'},
  email:{l:'Votre e-mail',t:'email',req:1,ph:'vous@exemple.fr'}
};
const PRICE={da:'à partir de 690 €',affiche:'à partir de 119 €',logo:'à partir de 269 €',reseaux:'à partir de 209 € les 3 visuels',sport:'sur devis',art:'à partir de 139 €',pochette:'à partir de 79 €',livre:'à partir de 139 €'};
const TYPES={
  da:{t:'Refonte de direction artistique',k:'da',intro:'Racontez qui vous êtes : nous construirons l’univers ensemble.',prev:'da',f:['name','activity','vision','colorsOpt','files','email']},
  affiche:{t:'Affiche · poster',k:'gfx',intro:'Une feuille blanche, vos couleurs, votre message.',prev:'sheet',f:['colors','name','natureAff','format','support','files','comment','email']},
  logo:{t:'Logo',k:'gfx',intro:'Une étoile blanche à habiller de vos trois couleurs.',prev:'star',f:['colors','name','natureLogo','files','comment','email']},
  reseaux:{t:'Réseaux sociaux',k:'gfx',intro:'Choisissez vos plateformes et le rythme de publication.',prev:'soc',f:['platforms','count','postkind','colorsOpt','name','files','comment','email']},
  sport:{t:'Design sportif',k:'gfx',intro:'Faites tourner le maillot, il prend vos couleurs en direct.',prev:'jersey',f:['sport','colors','name','natureSport','qty','files','comment','email']},
  pochette:{t:'Pochette d’album ou de single',k:'gfx',intro:'Un carré blanc pour donner un visage à votre musique.',prev:'sheet',f:['formatPoch','title','idea','colorsOpt','files','comment','email']},
  livre:{t:'Couverture de livre',k:'gfx',intro:'Une couverture qui donne envie d’ouvrir le livre.',prev:'sheet',f:['formatLivre','title','idea','colorsOpt','files','comment','email']},
  art:{t:'Visuel artistique',k:'gfx',intro:'Une toile blanche pour votre idée.',prev:'sheet',f:['colors','name','idea','format','support','files','comment','email']}
};

/* ---------- état ---------- */
const S={step:'spark',hist:[],kind:'',type:'',val:{},colors:[],files:[],prog:0,L:0,Lt:.06,hover:0,fin:0,finT:0,open:false};
const els={top:q('.vv-top'),back:q('#vvBack'),crumb:q('#vvCrumb'),form:q('#vvForm'),prev:q('#vvPrev'),past:q('.vv-past')};

/* ---------- étapes ---------- */
function show(step,push=true){
  if(push&&S.step!==step)S.hist.push(S.step);
  S.step=step;
  qa('.vv-step').forEach(s=>s.classList.toggle('on',s.dataset.step===step));
  els.back.disabled=step==='spark'||step==='done';
  els.crumb.textContent=S.type?' · '+TYPES[S.type].t:(S.kind==='gfx'?' · Visuels graphiques':'');
  S.Lt=step==='spark'?.06:step==='kind'?.14:step==='gfx'?.22:step==='form'?.26+.62*S.prog:1;
  const f=q('.vv-step[data-step="'+step+'"] button, .vv-step[data-step="'+step+'"] input');
  setTimeout(()=>{try{(step==='form'?els.form.querySelector('input,button,textarea'):f)?.focus({preventScroll:true})}catch(e){}},700);
  els.past.classList.toggle('on',!!S.kind&&step!=='spark');
  if(step!=='form')jerseyShow(false);
}
els.back.onclick=()=>{const p=S.hist.pop();if(!p)return;if(p==='kind'){S.kind='';S.type=''}if(p==='gfx'){S.type=''}show(p,false);setPast()};
q('#vvSpark').onclick=()=>{S.burst=1;show('kind')};
q('#vvSpark').onpointerenter=()=>S.hover=1;q('#vvSpark').onpointerleave=()=>S.hover=0;
qa('.vv-opt[data-kind]').forEach(b=>b.onclick=()=>{S.kind=b.dataset.kind;setPast();if(S.kind==='da')openForm('da');else show('gfx')});
qa('.vv-opt[data-g]').forEach(b=>b.onclick=()=>openForm(b.dataset.g));

/* ---------- formulaire ---------- */
function openForm(type){
  S.type=type;S.val={};S.colors=[];S.files=[];const T=TYPES[type];
  let h='<h2>'+esc(T.t)+'</h2><p class="vv-intro">'+esc(T.intro)+'</p><p class="vv-price">Tarif indicatif : <b>'+esc(S.svcPrice||PRICE[type]||'sur devis')+'</b> · devis gratuit sous 24 h (jours ouvrés)</p>'+(S.svc?'<p class="vv-svc">Prestation choisie : <b>'+esc(S.svc)+'</b></p>':'')+'<input class="vv-hp" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">';
  for(const k of T.f){const d=F[k],id='vvf_'+k,lab=esc(d.l)+(d.req?' <em>*</em>':'');
    if(d.t==='text'||d.t==='email'||d.t==='number')h+='<div class="vv-f"><label for="'+id+'">'+lab+'</label><input id="'+id+'" data-k="'+k+'" type="'+d.t+'"'+(d.t==='email'?' autocomplete="email" inputmode="email"':'')+(d.t==='number'?' min="1" inputmode="numeric"':'')+' placeholder="'+esc(d.ph||'')+'"'+(d.req?' required':'')+'><p class="vv-err" data-e="'+k+'"></p></div>';
    else if(d.t==='area')h+='<div class="vv-f"><label for="'+id+'">'+lab+'</label><textarea id="'+id+'" data-k="'+k+'" placeholder="'+esc(d.ph||'')+'"'+(d.req?' required':'')+'></textarea></div>';
    else if(d.t==='chips'||d.t==='multi')h+='<fieldset class="vv-f"><legend>'+lab+(d.t==='multi'?' <small style="color:var(--dim)">(plusieurs choix)</small>':'')+'</legend><div class="vv-chips" data-k="'+k+'" data-m="'+(d.t==='multi'?1:0)+'">'+d.o.map(o=>'<button type="button" class="vv-chip" aria-pressed="false" data-v="'+esc(o)+'">'+esc(o)+'</button>').join('')+'</div></fieldset>';
    else if(d.t==='colors')h+='<fieldset class="vv-f"><legend>'+lab+' <small style="color:var(--dim)">(jusqu’à 3)</small></legend><div class="vv-slots">'+['Primaire','Secondaire','Accent'].map((n,i)=>'<button type="button" class="vv-slot" data-i="'+i+'" aria-label="'+n+' : vide"><u></u>'+n+'</button>').join('')+'</div><div class="vv-sw">'+PAL.map(p=>'<button type="button" style="background:'+p[0]+'" data-c="'+p[0]+'" aria-label="'+p[1]+'" title="'+p[1]+'"></button>').join('')+'<label>autre <input type="color" value="#8b5cf6" aria-label="Couleur personnalisée"></label></div></fieldset>';
    else if(d.t==='files')h+='<div class="vv-f"><span style="display:block;margin:0 0 .4rem;font:italic 400 .95rem var(--serif);color:#cfcfd8">'+lab+'</span><div class="vv-file"><input id="'+id+'" type="file" multiple accept="image/*,.pdf,.ai,.psd,.svg,.zip"><label for="'+id+'">Joindre des fichiers</label><small>10 Mo max au total</small></div><ul class="vv-files"></ul></div>';
  }
  h+='<div class="vv-send"><div class="vv-bar"><i></i></div><button type="submit" class="vv-btn wide" id="vvSubmit" disabled>Envoyer ma vision à Dawn Studio</button><p class="vv-err" id="vvSubErr"></p></div>';
  els.form.innerHTML=h;els.form.scrollTop=0;
  els.form.querySelectorAll('[data-k]').forEach(el=>{if(el.tagName==='INPUT'||el.tagName==='TEXTAREA')el.addEventListener('input',()=>{S.val[el.dataset.k]=el.value.trim();el.classList.remove('bad');update()})});
  els.form.querySelectorAll('.vv-chips').forEach(g=>{const k=g.dataset.k,m=g.dataset.m==='1';
    g.addEventListener('click',e=>{const b=e.target.closest('.vv-chip');if(!b)return;
      if(m){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);S.val[k]=[...g.querySelectorAll('[aria-pressed=true]')].map(x=>x.dataset.v)}
      else{g.querySelectorAll('.vv-chip').forEach(x=>x.setAttribute('aria-pressed',x===b));S.val[k]=b.dataset.v}
      update()});
    const d=F[k];if(d.def){const b=[...g.children].find(x=>x.dataset.v===d.def);if(b){b.setAttribute('aria-pressed','true');S.val[k]=d.def}}});
  const sw=els.form.querySelector('.vv-sw');
  if(sw){sw.addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(b)addColor(b.dataset.c)});
    const ci=sw.querySelector('input[type=color]');ci.addEventListener('change',()=>addColor(ci.value));
    els.form.querySelectorAll('.vv-slot').forEach(s=>s.onclick=()=>{const i=+s.dataset.i;if(S.colors[i]){S.colors.splice(i,1);paintSlots();update()}})}
  const fi=els.form.querySelector('input[type=file]');
  if(fi)fi.addEventListener('change',()=>{const ok=[];let tot=0;for(const f of fi.files){if(tot+f.size>10*1048576)continue;tot+=f.size;ok.push(f)}S.files=ok;
    els.form.querySelector('.vv-files').innerHTML=ok.map(f=>'<li>'+esc(f.name)+' · '+Math.max(1,Math.round(f.size/1024))+' Ko</li>').join('')+(ok.length<fi.files.length?'<li style="color:#ff8a98">Certains fichiers dépassent 10 Mo au total et n’ont pas été ajoutés.</li>':'');update()});
  buildPrev();show('form');update();
}
function addColor(c){if(S.colors.length>=3)S.colors[2]=c;else S.colors.push(c);paintSlots();update()}
function paintSlots(){els.form.querySelectorAll('.vv-slot').forEach((s,i)=>{const c=S.colors[i];s.classList.toggle('full',!!c);s.querySelector('u').style.background=c||'';s.style.setProperty('--sw',c||'transparent');s.setAttribute('aria-label',s.textContent+(c?' : '+c+' (cliquer pour retirer)':' : vide'))})}
const okMail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v||'');
function filled(k){const d=F[k],v=S.val[k];if(d.t==='colors')return S.colors.length>0;if(d.t==='email')return okMail(v);if(d.t==='multi')return!!(v&&v.length);if(d.t==='files')return S.files.length>0;return!!(v&&String(v).length)}
function update(){
  if(!S.type)return;const T=TYPES[S.type],req=T.f.filter(k=>F[k].req),opt=T.f.filter(k=>!F[k].req);
  const r=req.filter(filled).length/req.length,o=opt.length?opt.filter(filled).length/opt.length:0;
  S.prog=clamp(r*.85+o*.15,0,1);S.Lt=.26+.62*S.prog;
  els.form.style.setProperty('--p',S.prog.toFixed(3));
  const all=req.every(filled);q('#vvSubmit').disabled=!all;
  const c=cols();vv.style.setProperty('--c1',c[0]);vv.style.setProperty('--c2',c[1]);vv.style.setProperty('--c3',c[2]);
  updPrev();
}
function cols(){const d=['#8b5cf6','#c9f4f8','#a98bff'],c=S.colors;return[c[0]||d[0],c[1]||(c[0]?mixHex(c[0],'#ffffff',.55):d[1]),c[2]||(c[1]||(c[0]?mixHex(c[0],'#000000',.3):d[2]))]}
function mixHex(a,b,t){const A=hex2rgb(a),B=hex2rgb(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')}

/* ---------- aperçus ---------- */
const AR={'A4':.707,'A3':.707,'A2':.707,'40 × 60 cm':.667,'50 × 70 cm':.714,'Story 9:16':.5625,'Carré 1:1':1,'Autre':.75};
function buildPrev(){
  const p=TYPES[S.type].prev;let h='';
  if(p==='sheet')h='<div class="vv-sheet"><div class="b2"></div><div class="b1"></div><div class="b3"></div><div class="nm"></div><div class="na"></div><div class="fm"></div><div class="blank">Feuille blanche</div></div>';
  else if(p==='star')h='<div class="vv-star"><svg viewBox="-100 -100 200 200" aria-hidden="true"><defs><radialGradient id="vvSg"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="var(--c2)"/></radialGradient></defs><circle r="92" fill="none" stroke="var(--c3)" stroke-width="1.2" opacity=".55"/><circle r="80" fill="none" stroke="var(--c2)" stroke-width="2" opacity=".8" stroke-dasharray="3 7"/><path class="st" d="M0,-78 C6,-18 18,-6 78,0 C18,6 6,18 0,78 C-6,18 -18,6 -78,0 C-18,-6 -6,-18 0,-78Z" fill="url(#vvSg)" stroke="var(--c1)" stroke-width="3.5"/><circle r="10" fill="var(--c1)"/></svg><div class="nm"></div></div>';
  else if(p==='soc')h='<div class="vv-soc"><div class="ct"></div><div class="tg"></div></div>';
  else if(p==='da')h='<div class="vv-da"><b></b><span></span></div>';
  else if(p==='jersey')h='<div class="js-3d"></div><p class="vv-hint3d">Faites glisser pour tourner le maillot</p>';
  els.prev.innerHTML=h;
  if(p==='jersey')jerseyShow(true);
  const sh=els.prev.querySelector('.vv-sheet');
  if(sh)els.prev.parentElement.onpointermove=e=>{const r=sh.getBoundingClientRect();sh.style.setProperty('--ry',clamp((e.clientX-(r.left+r.width/2))/r.width*14,-12,12)+'deg');sh.style.setProperty('--rx',clamp(-(e.clientY-(r.top+r.height/2))/r.height*10,-9,9)+'deg')};
  else els.prev.parentElement.onpointermove=null;
}
function updPrev(){
  const p=TYPES[S.type].prev,v=S.val,c=S.colors;
  if(p==='sheet'){const sh=els.prev.querySelector('.vv-sheet');if(!sh)return;
    sh.style.setProperty('--ar',AR[v.format]||.707);
    ['--s1','--s2','--s3'].forEach((n,i)=>sh.style.setProperty(n,c[i]||'#eeeeee'));
    sh.querySelector('.nm').textContent=v.name||'';sh.querySelector('.na').textContent=v.natureAff||(v.idea?'Visuel artistique':'');
    sh.querySelector('.fm').textContent=[v.format,v.support].filter(Boolean).join(' · ');
    sh.querySelector('.blank').style.opacity=(c.length||v.name)?0:1;sh.querySelector('.blank').style.transition='opacity .5s'}
  else if(p==='star'){const n=els.prev.querySelector('.vv-star .nm');if(n)n.textContent=v.name||''}
  else if(p==='da'){const b=els.prev.querySelector('.vv-da b'),s=els.prev.querySelector('.vv-da span');if(b){b.textContent=v.name||'';s.textContent=v.activity||''}}
  else if(p==='soc'){const box=els.prev.querySelector('.vv-soc');if(!box)return;const pl=v.platforms||[];
    box.querySelectorAll('.p').forEach(e=>{if(!pl.includes(e.dataset.v)){e.style.opacity=0;setTimeout(()=>e.remove(),600)}});
    pl.forEach((name,i)=>{let e=box.querySelector('.p[data-v="'+name+'"]');if(!e){e=document.createElement('div');e.className='p';e.dataset.v=name;e.innerHTML='<i></i>'+esc(name);e.style.left='50%';e.style.top='50%';box.append(e)}
      const a=-Math.PI/2+i*6.2832/pl.length;requestAnimationFrame(()=>{e.style.left=(50+Math.cos(a)*40)+'%';e.style.top=(50+Math.sin(a)*40)+'%';e.style.opacity=1})});
    box.querySelector('.ct').innerHTML=v.count?esc(v.count)+'<small>post'+(v.count==='1'?'':'s')+'</small>':'';
    box.querySelector('.tg').textContent=(v.postkind||[]).join(' · ')}
  else if(p==='jersey')jerseySet((v.sport||'Football').toLowerCase(),cols());
}

/* ---------- maillots 3D (football, basketball, rugby) ---------- */
let J=null;
async function jerseyShow(on){
  if(!on){if(J)J.on=false;return}
  const host=els.prev.querySelector('.js-3d');if(!host)return;
  if(!J){const ok=window.lcThree?await window.lcThree():!!window.THREE;
    if(!ok){host.innerHTML='<p class="vv-hint3d" style="top:45%">Aperçu 3D indisponible sur cet appareil.</p>';return}
    const T=THREE,r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));
    const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.set(0,0,4);
    sc.add(new T.AmbientLight(0xffffff,.32));const l1=new T.DirectionalLight(0xffffff,.75);l1.position.set(2,3,4);sc.add(l1);
    const l2=new T.DirectionalLight(0x8b5cf6,.8);l2.position.set(-3,1,-3);sc.add(l2);const l3=new T.DirectionalLight(0xc9f4f8,.55);l3.position.set(3,-1,-3);sc.add(l3);const l4=new T.DirectionalLight(0xffffff,.3);l4.position.set(-2,1,3);sc.add(l4);
    const grp=new T.Group();sc.add(grp);
    const tc=document.createElement('canvas');tc.width=tc.height=512;const tex=new T.CanvasTexture(tc);tex.repeat.set(1/1.14,1/1.3);tex.offset.set(.07/1.14,0);tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
    J={T,r,sc,cam,grp,tc,tex,cap:new T.MeshStandardMaterial({map:tex,roughness:.6,metalness:.04}),side:new T.MeshStandardMaterial({color:0x333333,roughness:.7}),trim:new T.MeshStandardMaterial({color:0xffffff,roughness:.6}),mesh:null,sport:'',key:'',yaw:-.6,vy:0,drag:null,on:true,host:null};
    const el=r.domElement;
    el.addEventListener('pointerdown',e=>{J.drag={x:e.clientX,t:e.timeStamp,v:0};try{el.setPointerCapture(e.pointerId)}catch(_){}});
    el.addEventListener('pointermove',e=>{if(!J.drag)return;const dx=e.clientX-J.drag.x;J.yaw+=dx*.011;J.drag.v=dx*.011;J.drag.x=e.clientX;J.drag.t=e.timeStamp});
    const up=e=>{if(!J.drag)return;if(e.timeStamp-J.drag.t<90)J.vy=J.drag.v;J.drag=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  }
  J.on=true;if(J.host!==host){host.append(J.r.domElement);J.host=host}jSize();J.key='';updPrev();
}
function jSize(){if(!J||!J.host)return;const w=J.host.clientWidth||300,h=J.host.clientHeight||300;J.r.setSize(w,h,false);J.cam.aspect=w/h;J.cam.position.z=w/h<.85?4.9*(.85/(w/h))**.6:4.1;J.cam.updateProjectionMatrix()}
addEventListener('resize',jSize);
function shape(sport){
  const s=new J.T.Shape();
  if(sport==='basketball'){s.moveTo(.14,0);s.lineTo(.86,0);s.lineTo(.87,.74);s.quadraticCurveTo(.72,.84,.70,1.2);s.lineTo(.60,1.24);s.quadraticCurveTo(.5,.9,.40,1.24);s.lineTo(.30,1.2);s.quadraticCurveTo(.28,.84,.13,.74)}
  else if(sport==='rugby'){s.moveTo(.15,0);s.lineTo(.85,0);s.lineTo(.84,.74);s.lineTo(1.0,.80);s.lineTo(1.06,.95);s.lineTo(.64,1.18);s.quadraticCurveTo(.5,1.12,.36,1.18);s.lineTo(-.06,.95);s.lineTo(0,.80);s.lineTo(.16,.74)}
  else{s.moveTo(.18,0);s.lineTo(.82,0);s.lineTo(.81,.76);s.lineTo(.99,.82);s.lineTo(1.07,.98);s.lineTo(.66,1.2);s.quadraticCurveTo(.5,1.08,.34,1.2);s.lineTo(-.07,.98);s.lineTo(.01,.82);s.lineTo(.19,.76)}
  s.closePath();return s;
}
function paint(sport,c){
  const g=J.tc.getContext('2d'),X=x=>(x+.07)/1.14*512,Y=y=>(1-y/1.3)*512;
  g.fillStyle=c[0];g.fillRect(0,0,512,512);
  if(sport==='basketball'){g.fillStyle=c[1];g.fillRect(X(-.1),0,X(.25)-X(-.1),512);g.fillRect(X(.75),0,512,512);
    g.fillStyle=c[2];g.fillRect(0,Y(.07),512,Y(0)-Y(.07));g.strokeStyle=c[2];g.lineWidth=12;
    g.beginPath();g.moveTo(X(.40),Y(1.24));g.quadraticCurveTo(X(.5),Y(.9),X(.60),Y(1.24));g.stroke();
    g.beginPath();g.moveTo(X(.13),Y(.74));g.quadraticCurveTo(X(.28),Y(.84),X(.30),Y(1.2));g.moveTo(X(.87),Y(.74));g.quadraticCurveTo(X(.72),Y(.84),X(.70),Y(1.2));g.stroke()}
  else if(sport==='rugby'){for(let i=0;i<7;i++){if(i%2){g.fillStyle=c[1];g.fillRect(0,Y(.12+i*.13+.13),512,Y(.12+i*.13)-Y(.12+i*.13+.13))}}
    g.fillStyle=c[2];g.fillRect(0,Y(.05),512,Y(0)-Y(.05));g.fillRect(0,Y(.86),X(.06),Y(.80)-Y(.86));g.fillRect(X(.94),Y(.86),512,Y(.80)-Y(.86))}
  else{g.fillStyle=c[1];g.fillRect(0,0,X(.19),Y(.74));g.fillRect(X(.81),0,512,Y(.74));
    g.globalAlpha=.18;for(let x=.22;x<.8;x+=.07)g.fillRect(X(x),0,6,512);g.globalAlpha=1;
    g.fillStyle=c[2];g.beginPath();g.moveTo(X(.19),Y(.96));g.lineTo(X(.5),Y(.82));g.lineTo(X(.81),Y(.96));g.lineTo(X(.81),Y(.89));g.lineTo(X(.5),Y(.75));g.lineTo(X(.19),Y(.89));g.fill();
    g.strokeStyle=c[2];g.lineWidth=10;g.beginPath();g.moveTo(X(.34),Y(1.2));g.quadraticCurveTo(X(.5),Y(1.08),X(.66),Y(1.2));g.stroke()}
  g.fillStyle=c[2];g.beginPath();g.arc(X(.36),Y(.98),14,0,6.283);g.fill();g.strokeStyle=c[1];g.lineWidth=3;g.stroke();
  g.globalAlpha=.07;g.fillStyle='#000';for(let y=0;y<512;y+=6)for(let x=(y/6%2)*3;x<512;x+=6)g.fillRect(x,y,2,2);g.globalAlpha=1;
  J.tex.needsUpdate=true;J.side.color.set(c[1]);J.trim.color.set(c[2]);
}
function jerseySet(sport,c){
  if(!J||!J.on)return;const key=sport+c.join('');if(key===J.key)return;J.key=key;
  if(sport!==J.sport){J.sport=sport;while(J.grp.children.length){const o=J.grp.children.pop();o.geometry&&o.geometry.dispose()}
    const geo=new J.T.ExtrudeGeometry(shape(sport),{depth:.16,bevelEnabled:true,bevelThickness:.09,bevelSize:.045,bevelSegments:5,curveSegments:30,steps:1});
    geo.translate(-.5,-.62,-.08);J.mesh=new J.T.Mesh(geo,[J.cap,J.side]);J.grp.add(J.mesh);
    if(sport==='rugby'){for(const sd of[-1,1]){const b=new J.T.Mesh(new J.T.BoxGeometry(.17,.07,.05),J.trim);b.position.set(sd*.1,.5,.2);b.rotation.z=sd*-.42;J.grp.add(b);const b2=b.clone();b2.position.z=-.2;J.grp.add(b2)}}}
  paint(sport,c);
}
function jerseyTick(dt,t){if(!J||!J.on||S.step!=='form'||TYPES[S.type]?.prev!=='jersey')return;if(!J.drag){J.yaw+=J.vy+(RM?0:dt*.35);J.vy*=.94}J.grp.rotation.y=J.yaw;J.grp.rotation.x=RM?0:Math.sin(t*.0007)*.05;J.r.render(J.sc,J.cam)}

/* ---------- envoi ---------- */
function summary(){
  const T=TYPES[S.type],L=['Nouveau projet · Dawn Studio','Parcours : '+(S.kind==='da'?'Refonte de direction artistique':'Visuels graphiques'),'Type : '+T.t].concat(S.svc?['Prestation choisie : '+S.svc+' ('+(S.svcPrice||'')+')']:[]).concat(['']);
  for(const k of T.f){const d=F[k];let v;if(d.t==='colors')v=S.colors.join(', ');else if(d.t==='files')v=S.files.map(f=>f.name).join(', ');else{v=S.val[k];if(Array.isArray(v))v=v.join(', ')}
    if(v)L.push(d.l.replace(' (facultatif)','')+' : '+v)}
  return L.join('\n');
}
async function send(){
  const T=TYPES[S.type],fd=new FormData();
  fd.append('_subject','Votre vision · '+T.t+' · '+(S.val.name||S.val.title||''));fd.append('_template','table');fd.append('_captcha','false');fd.append('_replyto',S.val.email||'');
  fd.append('Parcours',S.kind==='da'?'Refonte de direction artistique':'Visuels graphiques');fd.append('Type',T.t);if(S.svc)fd.append('Prestation choisie',S.svc+' ('+(S.svcPrice||'')+')');
  for(const k of T.f){const d=F[k];if(d.t==='files')continue;let v=d.t==='colors'?S.colors.join(', '):S.val[k];if(Array.isArray(v))v=v.join(', ');if(v)fd.append(d.l,v)}
  S.files.forEach((f,i)=>fd.append('attachment'+(i?i:''),f,f.name));
  try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),15000);
    const r=await fetch('https://formsubmit.co/ajax/'+MAIL,{method:'POST',body:fd,headers:{Accept:'application/json'},signal:ac.signal});clearTimeout(tm);
    const j=await r.json().catch(()=>({}));return r.ok&&(j.success===true||j.success==='true')}catch(e){return false}
}
els.form.addEventListener('submit',async e=>{
  e.preventDefault();const T=TYPES[S.type];let bad=null;
  for(const k of T.f){if(F[k].req&&!filled(k)){const el=els.form.querySelector('[data-k="'+k+'"]');if(el){el.classList&&el.classList.add('bad');bad=bad||el}}}
  if(els.form.querySelector('.vv-hp').value)return;
  if(bad){q('#vvSubErr').textContent='Complétez les champs marqués d’une étoile.';bad.focus&&bad.focus();return}
  if(!okMail(S.val.email)){q('#vvSubErr').textContent='Vérifiez votre adresse e-mail.';return}
  const rec=summary();q('#vvRec').textContent=rec;q('#vvStatus').textContent='Envoi en cours…';q('#vvFb').hidden=true;
  S.fin=0;S.finT=performance.now();show('done');
  const ok=await send();
  if(ok)q('#vvStatus').textContent='C’est envoyé. Dawn Studio vous répondra à '+S.val.email+'.';
  else{q('#vvStatus').textContent='L’envoi automatique n’a pas abouti. Finalisez en un clic : votre messagerie s’ouvre avec le récapitulatif'+(S.files.length?' (pensez à y joindre vos fichiers).':'.');
    q('#vvMail').href='mailto:'+MAIL+'?subject='+encodeURIComponent('Votre vision · '+T.t+' · '+(S.val.name||''))+'&body='+encodeURIComponent(rec.slice(0,1800));q('#vvFb').hidden=false}
});
q('#vvCopy').onclick=async()=>{const t=q('#vvRec').textContent;try{await navigator.clipboard.writeText(t);q('#vvCopy').textContent='Copié ✓'}catch(e){const d=q('.vv-rec');d.open=true;const rg=document.createRange();rg.selectNodeContents(q('#vvRec'));const s=getSelection();s.removeAllRanges();s.addRange(rg);q('#vvCopy').textContent='Texte sélectionné : copiez-le'}};
q('#vvAgain').onclick=()=>{reset();show('kind',false)};
q('#vvHome').onclick=()=>vvClose();
q('#vvX').onclick=()=>vvClose();

/* ---------- fond : galaxie + anciens projets ---------- */
const STAR=[];for(let i=0;i<700;i++)STAR.push({x:rnd(),y:rnd(),s:.5+Math.pow(rnd(),3)*1.8,a:.2+rnd()*.7,tw:rnd()*6.283,c:rnd()<.6?'#ffffff':(rnd()<.5?'#c9f4f8':'#a98bff')});
const GX=[];for(let i=0;i<1400;i++){const arm=i%3,r=Math.pow(rnd(),.6),a=arm*2.094+r*4.6+gauss()*.2;GX.push({r,a,c:r<.2?'#ffffff':(rnd()<.5?'#a98bff':(rnd()<.5?'#7fe9f2':'#8b5cf6')),al:(.15+rnd()*.35)*(1-r*.5),s:.6+rnd()*1.1})}
const CL=[];for(let i=0;i<1100;i++)CL.push({r:Math.pow(rnd(),.7),a:rnd()*6.283,sp:(.2+rnd()*.8)*(rnd()<.5?1:-1),k:rnd(),c:(rnd()*3)|0,s:.6+rnd()*1.3,u:rnd(),tw:rnd()*6.283,stray:rnd()<.08});
let past=[];
function setPast(){
  els.past.innerHTML='';past=[];if(!S.kind)return;
  const L=typeof LCA!=='undefined'?LCA:{},I=typeof IMG!=='undefined'?IMG:{};
  const src=S.kind==='da'?[L.kit_black_front,L.logo_new,L.kit_red_front,L.facade,L.logo_old,L.kit_black_back].filter(Boolean):['a','b','c','d','e'].map(k=>I[k]).filter(Boolean);
  for(let i=0;i<7;i++){const im=new Image();im.alt='';im.src=src[i%src.length];els.past.append(im);const a=rnd()*6.283;past.push({el:im,x:Math.cos(a)*(.55+rnd()*.5),y:Math.sin(a)*(.45+rnd()*.4),z:(i+1)/7,sp:.035+rnd()*.02})}
}
let W=0,H=0,D=1,lt=0,rot=0;
function size(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(W*D);cv.height=Math.round(H*D)}
addEventListener('resize',()=>{if(S.open)size()});
const C={c1:[139,92,246],c2:[201,244,248],c3:[169,139,255]};
function anchor(){
  if(S.step==='form'){const r=els.prev.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}
  if(S.step==='done')return[W/2,H*.86];
  return[W/2,H*(S.step==='spark'?.5:.52)];
}
let ax=0,ay=0;
function render(t,dt){
  const T=RM?0:t,mn=Math.min(W,H);
  S.L+=(S.Lt-S.L)*(RM?1:1-Math.pow(.95,dt*60));
  const cc=cols();for(const[k,i]of[['c1',0],['c2',1],['c3',2]]){const tg=hex2rgb(cc[i]);C[k]=C[k].map((v,j)=>v+(tg[j]-v)*.05)}
  const rgb=(c,a)=>'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a+')';
  const an=anchor();if(!ax){ax=an[0];ay=an[1]}ax+=(an[0]-ax)*.06;ay+=(an[1]-ay)*.06;
  if(S.step==='done'&&!S.finT)S.finT=t;const fin=S.step==='done'?eio(clamp((t-S.finT)/2600,0,1)):0;
  ctx.setTransform(D,0,0,D,0,0);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
  for(const s of STAR){ctx.globalAlpha=s.a*(RM?1:.55+.45*Math.sin(T*.0011+s.tw));ctx.fillStyle=s.c;ctx.fillRect(s.x*W,s.y*H,s.s,s.s)}
  // galaxie qui défile lentement
  rot+=RM?0:dt*.025;const gx=W*.5,gy=H*.5,gr=Math.max(W,H)*.62,gk=S.kind?1:.45;
  for(const g of GX){const a=g.a+rot,x=gx+Math.cos(a)*g.r*gr,y=gy+Math.sin(a)*g.r*gr*.42;ctx.globalAlpha=g.al*gk;ctx.fillStyle=g.c;ctx.fillRect(x,y,g.s,g.s)}
  ctx.globalAlpha=1;
  // anciens projets qui traversent la galaxie
  for(const p of past){if(!RM)p.z-=dt*p.sp;if(p.z<.08){p.z=1;const a=rnd()*6.283;p.x=Math.cos(a)*(.55+rnd()*.5);p.y=Math.sin(a)*(.45+rnd()*.4)}
    const k=.32/p.z,x=W/2+p.x*W*.32*k,y=H/2+p.y*H*.32*k,sc=Math.min(2.2,.45*k),al=sst(1,.75,p.z)*sst(.08,.28,p.z)*(S.step==='form'?.3:S.step==='done'?.12:.2)*(W<760?.7:1);
    p.el.style.transform='translate('+(x-90).toFixed(1)+'px,'+(y-110).toFixed(1)+'px) scale('+sc.toFixed(3)+')';p.el.style.opacity=al.toFixed(3);p.el.style.filter='blur('+(p.z>.6?(p.z-.6)*6:0).toFixed(1)+'px)'}
  // la lueur : amas d'étoiles qui grandit et se colore
  const L=S.L,pul=1+(S.hover?.18:0)*(RM?1:.6+.4*Math.sin(T*.008))+(RM?0:.04*Math.sin(T*.003)),G=(14+L*mn*.2)*pul*(1-fin*.6);
  const halo=ctx.createRadialGradient(ax,ay,0,ax,ay,G*2.6);halo.addColorStop(0,rgb(C.c2,.55*(1-fin)));halo.addColorStop(.25,rgb(C.c1,.28*(1-fin*.7)));halo.addColorStop(1,rgb(C.c1,0));
  ctx.fillStyle=halo;ctx.fillRect(ax-G*2.6,ay-G*2.6,G*5.2,G*5.2);
  // arche finale
  const R=mn*.36,hx=W/2,hy=H*.62;
  const vis=Math.round(CL.length*clamp(.12+L*.88,0,1));
  for(let i=0;i<vis;i++){const p=CL[i];
    const a=p.a+(RM?0:T*.0004*p.sp/(.3+p.r)),rr=p.r*G*1.35;let x=ax+Math.cos(a)*rr,y=ay+Math.sin(a)*rr*.86;
    if(fin>0){const fr=(p.k+(RM?0:T*.00002*p.sp))%1,aa=Math.PI+fr*Math.PI,tf=-Math.sin(aa),th=R*(.011+.034*Math.pow(tf,1.4)),Ra=R*(1+.006*Math.sin(aa*5+T*.0006))-(p.stray?-Math.abs(gauss())*.02*R:p.u*th);
      const tx=hx+Math.cos(aa)*Ra,ty=hy+Math.sin(aa)*Ra,e=eio(clamp(fin*1.25-p.k*.25,0,1));x=lerp(x,tx,e);y=lerp(y,ty,e)}
    const col=p.c===0?C.c1:p.c===1?C.c2:C.c3;ctx.globalAlpha=(.45+.55*(RM?1:.6+.4*Math.sin(T*.003+p.tw)))*(p.stray?.4:1);ctx.fillStyle=rgb(col,1);ctx.fillRect(x,y,p.s*(1+L*.4),p.s*(1+L*.4))}
  ctx.globalAlpha=1;
  // cœur + éclats
  const core=(3+L*9)*pul*(1-fin);
  if(core>.3){const cg=ctx.createRadialGradient(ax,ay,0,ax,ay,core*3);cg.addColorStop(0,'rgba(255,255,255,1)');cg.addColorStop(.35,rgb(C.c2,.8));cg.addColorStop(1,rgb(C.c2,0));ctx.fillStyle=cg;ctx.fillRect(ax-core*3,ay-core*3,core*6,core*6);
    ctx.save();ctx.translate(ax,ay);ctx.rotate(RM?0:T*.0002);for(let k=0;k<4;k++){ctx.rotate(Math.PI/2);const fl=ctx.createLinearGradient(0,0,G*1.5,0);fl.addColorStop(0,'rgba(255,255,255,.85)');fl.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=fl;ctx.fillRect(0,-.8,G*1.5,1.6)}ctx.restore()}
  if(fin>0){
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,hy);ctx.clip();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=fin*.85;ctx.fillStyle='#000';ctx.beginPath();ctx.arc(hx,hy,R*.98,Math.PI,2*Math.PI);ctx.fill();ctx.restore();ctx.globalCompositeOperation='lighter';
    const gA=.28*fin,hg=ctx.createRadialGradient(hx,hy,R*.9,hx,hy,R*1.9);hg.addColorStop(0,rgb(C.c3,0));hg.addColorStop(.08,rgb(C.c3,gA));hg.addColorStop(1,rgb(C.c3,0));ctx.save();ctx.beginPath();ctx.rect(0,0,W,hy);ctx.clip();ctx.fillStyle=hg;ctx.fillRect(hx-R*1.9,hy-R*1.9,R*3.8,R*1.9);ctx.restore();
    ctx.lineWidth=Math.max(2,R*.02);ctx.strokeStyle=rgb(C.c1,.35*fin);ctx.shadowColor=rgb(C.c1,.9);ctx.shadowBlur=R*.1;ctx.beginPath();ctx.arc(hx,hy,R*.99,Math.PI,2*Math.PI);ctx.stroke();ctx.shadowBlur=0;
    const hw=W*.5*fin,lg=ctx.createLinearGradient(hx-hw,0,hx+hw,0);lg.addColorStop(0,rgb(C.c2,0));lg.addColorStop(.5,rgb(C.c2,.6));lg.addColorStop(1,rgb(C.c2,0));ctx.fillStyle=lg;ctx.fillRect(hx-hw,hy-.7,hw*2,1.4);
    ctx.save();ctx.shadowColor=rgb(C.c2,.9);ctx.shadowBlur=R*.05;ctx.globalAlpha=.7*fin;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(hx,hy,Math.min(hw,R*1.2),Math.max(.8,R*.006),0,0,6.283);ctx.fill();ctx.restore();
  }
  ctx.globalCompositeOperation='source-over';
}

function reset(){S.svc='';S.svcPrice='';S.kind='';S.type='';S.val={};S.colors=[];S.files=[];S.prog=0;S.hist=[];S.finT=0;els.form.innerHTML='';els.prev.innerHTML='';setPast();vv.style.removeProperty('--c1');vv.style.removeProperty('--c2');vv.style.removeProperty('--c3')}
window.vvOpen=function(){
  if(S.open)return;S.open=true;reset();size();vv.hidden=false;q('main').inert=true;q('nav').inert=true;
  S.L=0;S.Lt=.06;ax=0;show('spark',false);requestAnimationFrame(()=>vv.classList.add('in'));
};
window.vvClose=function(){
  if(!S.open)return;S.open=false;vv.classList.remove('in');q('main').inert=false;q('nav').inert=false;jerseyShow(false);
  window.hmReset&&window.hmReset();
  setTimeout(()=>{if(!S.open){vv.hidden=true;try{q('#s-accueil .t a').focus({preventScroll:true})}catch(e){}}},RM?0:1200);
};
window.vvIsOpen=()=>S.open;
/* ouverture directe d'une prestation depuis les tarifs */
window.vvOpenService=function(type,o){
  if(!TYPES[type])return window.vvOpen();o=o||{};
  if(!S.open){S.open=true;reset();size();vv.hidden=false;q('main').inert=true;q('nav').inert=true;ax=0;requestAnimationFrame(()=>vv.classList.add('in'))}
  S.svc=o.svc||'';S.svcPrice=o.price||'';S.L=.2;S.step='spark';S.hist=[];
  S.kind=TYPES[type].k;show('kind');if(S.kind==='gfx')show('gfx');setPast();
  openForm(type);
  if(o.preset)for(const k in o.preset){const g=els.form.querySelector('.vv-chips[data-k="'+k+'"]');const b=g&&[...g.querySelectorAll('.vv-chip')].find(x=>x.dataset.v===o.preset[k]);if(b)b.click()}
};
window.vvTick=function(t){if(!S.open&&vv.hidden)return;const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;render(t,dt);jerseyTick(dt,t)};
window.__vv=S;
})();
