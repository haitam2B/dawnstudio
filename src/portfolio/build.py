import base64, json, sys, os, hashlib
SRC='/home/claude/lcsb_src/'; A='/home/claude/lcsb_work/assets/'
THREE='/home/claude/lcsb_work/three_pkg/package/build/three.min.js'
OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/lcsb_out/portfolio_lcsb.html'
os.makedirs(os.path.dirname(OUT),exist_ok=True)
rd=lambda p:open(p,encoding='utf-8').read()
base=rd(SRC+'base_portfolio.html')
def uri(name,mime): return 'data:%s;base64,%s'%(mime,base64.b64encode(open(A+name,'rb').read()).decode())
LCA={}
for kit in ('black','red'):
    LCA[f'kit_{kit}_front']=uri(f'kit_{kit}_front.webp','image/webp')
    LCA[f'kit_{kit}_back']=uri(f'kit_{kit}_back.webp','image/webp')
    LCA[f'kit_{kit}_depth']=uri(f'kit_{kit}_depth.png','image/png')
LCA['logo_old']=uri('logo_old.webp','image/webp'); LCA['logo_new']=uri('logo_new.webp','image/webp')
LCA['fabric']=uri('fabric.webp','image/webp'); LCA['facade']=uri('facade.jpg','image/jpeg'); LCA['salle']=uri('salle.jpg','image/jpeg')

def once(s,old,new):
    assert s.count(old)==1,(s.count(old),old[:80])
    return s.replace(old,new)

# 1. CSS
s=once(base,'</style>',rd(SRC+'lc.css')+rd(SRC+'ap.css')+rd(SRC+'hm.css')+rd(SRC+'vv.css')+rd(SRC+'f44.css')+rd(SRC+'ct.css')+rd(SRC+'win.css')+rd(SRC+'tf.css')+'\n</style>')

# 2. scène Direction artistique : phrase d'indice + bulle
old_sub='<p class="sub">Choisir l’image, le ton et la forme d’un projet, du logo à l’affiche, pour que tout se reconnaisse au premier regard.</p>'
new_sub='<p class="sub">Choisir l’image, le ton et la forme d’un projet, du logo à l’affiche. Trois planètes de cristal et une étoile flottent dans ce ciel : approchez-vous, puis cliquez. L’étoile mène aux tarifs.</p>\n    '+rd(SRC+'tf_star.html')+'\n    '+rd(SRC+'lc_orb.html')+'\n    '+rd(SRC+'f44_orb.html')+'\n    '+rd(SRC+'ct_orb.html')
s=once(s,old_sub,new_sub)

# 2b. section Nouveauté : carte du dernier projet + nouvel e-mail de contact
old_new='<h2 class="t m">NOUVEAUTÉ</h2>\n    <p class="sub">Les derniers projets et les prochaines sorties apparaîtront ici. Un projet ? <a href="mailto:contact@ton-site.fr">contact@ton-site.fr</a></p>'
s=once(s,old_new,rd(SRC+'lc_news.html').rstrip('\n'))
assert 'contact@ton-site.fr' not in s

# 2c. section À propos : chemin astral
old_ap='<h2 class="t m">À PROPOS</h2>\n    <p class="sub">Je conçois des visuels simples, nets et mémorables : affiches, publicités produit, identités. Je me forme au design graphique et je prends mes premiers projets.</p>'
s=once(s,old_ap,rd(SRC+'ap.html').rstrip('\n'))

# 2d. accueil : horizon + arche d'étoiles + DAWN STUDIO
s=once(s,'<h1 class="t"><a href="#win" aria-label="STUDIO, voir les travaux">STUDIO</a></h1>','<h1 class="t"><a href="#win" aria-label="Dawn Studio, voir les travaux">DAWN STUDIO</a></h1>')
s=once(s,'Cliquez sur STUDIO pour voir les travaux.','Cliquez sur Dawn Studio pour voir les travaux.')
s=once(s,'function draw(t){','function draw(t){if(window.hmTick)return;')

# 2e. fond étoilé commun
s=once(s,'<canvas aria-hidden="true"></canvas>','<canvas aria-hidden="true"></canvas>\n<canvas id="skyCv" aria-hidden="true"></canvas>')

# 2f. contact pro + Votre vision
s=once(s,'<a class="home" href="#accueil">Studio</a>','<a class="pro" href="mailto:studiodawn.design@proton.me">Contact pro · <b>studiodawn.design@proton.me</b></a>\n  <a class="home" href="#accueil">Studio</a>')
s=once(s,'aria-label="Dawn Studio, voir les travaux"','aria-label="Dawn Studio : entrer dans l’arche et créer votre projet"')
s=once(s,'Cliquez sur Dawn Studio pour voir les travaux.','Cliquez sur Dawn Studio pour donner forme à votre vision.')

# 2g. fluidité : DPR du canvas d'accueil plafonné
s=once(s,'devicePixelRatio||1,2),m={x:-1e3,y:-1e3}','devicePixelRatio||1,1.5),m={x:-1e3,y:-1e3}')

# 2h. référencement et aperçus de lien
s=once(s,'<title>Studio — Portfolio</title>','''<title>Dawn Studio — Direction artistique & design graphique</title>
<meta name="description" content="Dawn Studio, le portfolio de Haïtam Bensassi : direction artistique, identités visuelles, affiches, couvertures de livres et design sportif. Projets ASPTT La Ciotat, LCSB et Ferrari F44.">
<meta name="theme-color" content="#000000">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23000'/%3E%3Cpath d='M12 42a20 20 0 0 1 40 0' fill='none' stroke='%239d6bff' stroke-width='4'/%3E%3Cpath d='M7 43h50' stroke='%23c9f4f8' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Dawn Studio">
<meta property="og:title" content="Dawn Studio — Direction artistique & design graphique">
<meta property="og:description" content="Le portfolio de Haïtam Bensassi : identités visuelles, affiches, design sportif et projets de direction artistique.">
<meta property="og:url" content="https://studiodawn.netlify.app/">
<meta property="og:image" content="https://studiodawn.netlify.app/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">''')

# 2i. Win Project : catalogue
_wi=s.index('<h2 class="cap">Win Project</h2>');_wj=s.index('<p class="sub">Faites glisser pour tourner. Cliquez sur une affiche pour l’agrandir.</p>',_wi)
_wj=_wj+len('<p class="sub">Faites glisser pour tourner. Cliquez sur une affiche pour l’agrandir.</p>')
s=s[:_wi]+rd(SRC+'win.html').rstrip('\n')+s[_wj:]

# 3. fenêtre du projet + three.js embarqué (évalué à la première ouverture)
three=rd(THREE)
assert '</script' not in three.lower()
marker='<script>const IMG='
s=once(s,marker,rd(SRC+'f44.html')+rd(SRC+'vv.html')+rd(SRC+'tf.html')+rd(SRC+'ct.html')+rd(SRC+'lc_overlay.html')+'\n<script type="text/plain" id="three-src">'+three+'</script>\n'+marker)

# 4. accroches dans le script existant
s=once(s,'blur();spin();','blur();if(window.lcTick)lcTick(t);if(window.apTick)apTick(t);if(window.hmTick)hmTick(t);if(window.skyTick)skyTick(t);if(window.vvTick)vvTick(t);if(window.f44Tick)f44Tick(t);if(window.ctTick)ctTick(t);')
s=once(s,"if(e.key==='Escape'){if(!lb.hidden)hide();else go('accueil')}","if(e.key==='Escape'){if(window.nwVidBig&&nwVidBig())nwVidSmall();else if(window.vvIsOpen&&vvIsOpen())vvClose();else if(window.f44IsOpen&&f44IsOpen())f44Close();else if(window.ctIsOpen&&ctIsOpen())ctClose();else if(window.lcIsOpen&&lcIsOpen())lcClose();else if(!lb.hidden)hide();else go('accueil')}")

# 5. scripts du projet
tail='<script>const LCA='+json.dumps(LCA,separators=(',',':'))+';</script>\n<script>\n'+rd(SRC+'lcsb3d.js')+'\n</script>\n<script>\n'+rd(SRC+'lc.js')+'\n</script>\n<script>\n'+rd(SRC+'ap.js')+'\n</script>\n<script>\n'+rd(SRC+'hm.js')+'\n</script>\n<script>\n'+rd(SRC+'sky.js')+'\n</script>\n<script>\n'+rd(SRC+'vv.js')+'\n</script>\n<script>\n'+rd(SRC+'f44.js').replace('/*F44META*/null',rd('/home/claude/f44/out/meta.json'))+'\n</script>\n<script>\n'+rd(SRC+'ct.js')+'\n</script>\n<script>\n'+rd(SRC+'win.js')+'\n</script>\n<script>\n'+rd(SRC+'tf.js')+'\n</script>\n</body>'
s=once(s,'</body>',tail)
open(OUT,'w',encoding='utf-8').write(s)
b=open(OUT,'rb').read()
print(OUT,len(b),'octets',round(len(b)/1048576,2),'MiB','sha',hashlib.sha256(b).hexdigest()[:16])
