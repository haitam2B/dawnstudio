/* DAWN Studio — formes en verre liquide (WebGL, sans librairie, sans image).
   Chaque forme est un champ de distance vectoriel : nette à toute taille.
   0 soleil DAWN (le logo) · 1 vitrine · 2 sablier · 3 flèche · 4 point d'interrogation · 5 deux anneaux liés.
   Au défilement, une forme fond et se reforme en la suivante ; le pointeur appuie sur le verre et déplace la lumière. */
window.DawnScenes = function (canvas) {
  var gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs = [
    'precision highp float;',
    'uniform vec2 uRes,uM,uC;uniform float uT,uTime,uMF,uIn,uR;uniform int uA,uB;',
    'float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}',
    /* primitives (Inigo Quilez) */
    'float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}',
    'float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}',
    'float trap(vec2 p,float r1,float r2,float he){vec2 k1=vec2(r2,he),k2=vec2(r2-r1,2.*he);p.x=abs(p.x);',
    ' vec2 ca=vec2(p.x-min(p.x,(p.y<0.)?r1:r2),abs(p.y)-he);vec2 cb=p-k1+k2*clamp(dot(k1-p,k2)/dot(k2,k2),0.,1.);',
    ' float s=(cb.x<0.&&ca.y<0.)?-1.:1.;return s*sqrt(min(dot(ca,ca),dot(cb,cb)));}',
    'float tri(vec2 p,vec2 a,vec2 b,vec2 c){vec2 e0=b-a,e1=c-b,e2=a-c,v0=p-a,v1=p-b,v2=p-c;',
    ' vec2 q0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.,1.),q1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.,1.),q2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.,1.);',
    ' float s=sign(e0.x*e2.y-e0.y*e2.x);vec2 d=min(min(vec2(dot(q0,q0),s*(v0.x*e0.y-v0.y*e0.x)),vec2(dot(q1,q1),s*(v1.x*e1.y-v1.y*e1.x))),vec2(dot(q2,q2),s*(v2.x*e2.y-v2.y*e2.x)));',
    ' return -sqrt(d.x)*sign(d.y);}',
    'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
    /* formes */
    'float band(vec2 p,float lo,float hi){return max(length(p)-1.,max(lo-p.y,p.y-hi));}',
    'float logo(vec2 p){p=p*1.25;p.y-=.22;',
    ' float d=band(p,.43,1.);d=min(d,band(p,.27,.39));d=min(d,band(p,.13,.23));d=min(d,band(p,.03,.095));',
    ' d=min(d,box(p-vec2(0.,-.17),vec2(.72,.04),.04));d=min(d,box(p-vec2(0.,-.29),vec2(.5,.035),.035));d=min(d,box(p-vec2(0.,-.4),vec2(.32,.03),.03));',
    ' return d/1.25;}',
    'float vitrine(vec2 p){float d=abs(box(p-vec2(0.,-.08),vec2(1.,.66),.16))-.085;',
    ' d=min(d,box(p-vec2(0.,.78),vec2(1.12,.09),.09));',
    ' d=min(d,box(p-vec2(0.,-.08),vec2(.04,.6),.04));return d;}',
    'float sablier(vec2 p){float d=trap(p-vec2(0.,.42),.1,.62,.42);d=min(d,trap(vec2(p.x,-p.y)-vec2(0.,.42),.1,.62,.42));',
    ' d=smin(d,box(p,vec2(.1,.12),.05),.08);',
    ' d=min(d,box(p-vec2(0.,.95),vec2(.78,.07),.07));d=min(d,box(p+vec2(0.,.95),vec2(.78,.07),.07));return d;}',
    'float fleche(vec2 p){float d=seg(p,vec2(-1.,-.78),vec2(-.28,.0))-.11;d=min(d,seg(p,vec2(-.28,0.),vec2(.12,-.36))-.11);',
    ' d=min(d,seg(p,vec2(.12,-.36),vec2(.66,.3))-.11);',
    ' d=min(d,tri(p,vec2(1.,.72),vec2(.42,.52),vec2(.86,.12))-.04);return d;}',
    'float question(vec2 p){vec2 q=p-vec2(0.,.42);float r=.44,a=atan(q.y,q.x);',
    ' float ring=abs(length(q)-r)-.12;vec2 e1=r*vec2(cos(-1.35),sin(-1.35)),e2=r*vec2(cos(3.55),sin(3.55));',
    ' float arc=(a>-1.35||a<-2.73)?ring:min(length(q-e1),length(q-e2))-.12;',
    ' float d=min(arc,seg(p,vec2(e1.x,e1.y+.42),vec2(0.,-.3))-.12);',
    ' d=min(d,length(p-vec2(0.,-.74))-.15);return d;}',
    'float anneaux(vec2 p){float a=abs(length(p-vec2(-.42,0.))-.6)-.12,b=abs(length(p-vec2(.42,0.))-.6)-.12;return min(a,b);}',
    'float forme(int i,vec2 p){if(i==0)return logo(p);if(i==1)return vitrine(p);if(i==2)return sablier(p);if(i==3)return fleche(p);if(i==4)return question(p);return anneaux(p);}',
    'vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}',
    /* le champ complet : deux formes fondues, respiration liquide, pression du pointeur */
    'float champ(vec2 p,float e,vec2 mp){',
    ' float sw=sin(3.14159*e);',
    ' vec2 pa=rot(p,-e*.9),pb=rot(p,(1.-e)*.9);',
    ' float d=mix(forme(uA,pa),forme(uB,pb),e);',
    ' d-=sw*.18*(n2(p*2.2+uTime*.4)-.35);',
    ' d+=.012*sin(p.x*5.+uTime*1.1)*sin(p.y*4.-uTime*.9);',
    ' d+=uMF*.09*exp(-dot(p-mp,p-mp)*9.);',
    ' return d;}',
    /* le fond : blanc chaud et halos dorés qui dérivent (les « photons ») */
    'vec3 fond(vec2 s){vec3 c=mix(vec3(.985,.978,.965),vec3(.97,.955,.93),s.y);',
    ' for(int i=0;i<4;i++){float fi=float(i);vec2 o=vec2(.5+.36*sin(uTime*.07+fi*2.1),.5+.3*cos(uTime*.06+fi*1.7));',
    '  vec3 g=i==0?vec3(1.,.72,.3):i==1?vec3(1.,.84,.58):i==2?vec3(.98,.6,.28):vec3(1.,.9,.7);',
    '  c=mix(c,g,.22*exp(-dot((s-o)*vec2(uRes.x/uRes.y,1.),(s-o)*vec2(uRes.x/uRes.y,1.))*4.));}',
    ' return c;}',
    'void main(){',
    ' vec2 s=gl_FragCoord.xy/uRes;',
    ' float t=uT,e=t*t*(3.-2.*t);',
    ' float R=uR*(.92+.08*uIn);',
    ' vec2 p=(gl_FragCoord.xy-uC)/R;p.y-=.04*sin(uTime*.6);',
    ' vec2 mp=(uM*uRes-uC)/R;',
    ' float px=1.5/R;',
    ' float d=champ(p,e,mp);',
    ' vec3 bg=fond(s);',
    /* ombre portée et flaque de lumière dorée sous la forme */
    ' float sh=champ(p+vec2(-.06,.16),e,mp);',
    ' bg*=1.-.10*exp(-max(sh,0.)*7.);',
    ' bg+=vec3(1.,.62,.2)*.16*exp(-max(champ(p+vec2(0.,.28),e,mp),0.)*5.)*(1.-smoothstep(-.1,.2,d));',
    ' vec3 col=bg;',
    ' if(d<.02){',
    '  float W=.26;vec2 k=vec2(.004,0.);',
    '  float dx=champ(p+k.xy,e,mp)-champ(p-k.xy,e,mp),dy=champ(p+k.yx,e,mp)-champ(p-k.yx,e,mp);',
    '  vec2 gd=vec2(dx,dy)/(2.*k.x);',
    '  float tt=clamp(-d/W,0.,1.),hd=1.-tt;',
    '  vec3 n=normalize(vec3(gd*hd*2.2,1.));',
    /* réfraction avec dispersion */
    '  vec2 off=n.xy*.075*vec2(uRes.y/uRes.x,1.);',
    '  vec3 rf=vec3(fond(s-off*1.08).r,fond(s-off).g,fond(s-off*.92).b);',
    '  vec3 tint=mix(vec3(1.),vec3(1.,.8,.5),.30+.25*tt);',
    '  vec3 g=rf*tint;',
    /* lumière : en haut à gauche, attirée par le pointeur */
    '  vec3 L=normalize(vec3(-.5+(uM.x-.5)*.8,.7+(uM.y-.5)*.6,.8));',
    '  float sp=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),60.);',
    '  float fr=pow(1.-n.z,2.2);',
    /* reflet d\'environnement : clair en haut, ambre en bas — c\'est lui qui dessine le volume */
    '  vec3 env=mix(vec3(.72,.46,.2),vec3(1.,.99,.96),clamp(n.y*.8+.5,0.,1.));',
    '  g=mix(g,env,fr*.42);',
    '  g=mix(g,vec3(.9,.6,.26),pow(hd,6.)*.22);',
    '  g+=vec3(1.)*sp*1.1;',
    '  g+=vec3(1.,.98,.92)*smoothstep(.55,1.,hd)*max(n.y,0.)*.55;',
    '  g+=vec3(1.,.72,.3)*smoothstep(.6,1.,hd)*max(-n.y,0.)*.35;',
    '  g=mix(g,vec3(1.,.78,.4),.12*smoothstep(.0,1.,tt));',
    '  float a=smoothstep(px,-px,d);',
    '  col=mix(bg,g,a);',
    /* liseré fin */
    '  col=mix(col,vec3(1.),.35*(smoothstep(px*2.,0.,abs(d+px*1.5))));',
    ' }',
    ' col+=(h1(gl_FragCoord.xy+fract(uTime)*71.)-.5)*.012;',
    ' col=mix(vec3(.985,.978,.965),col,uIn);',
    ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; }
  var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return null;
  var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {};
  ['uRes', 'uM', 'uC', 'uT', 'uTime', 'uMF', 'uIn', 'uR', 'uA', 'uB'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

  var st = { scene: 0, target: 0, intro: 0, mx: .5, my: .5, f: 0, run: true, N: 6 };
  var lx = 0, ly = 0;
  function pm(x, y) {
    var dx = x - lx, dy = y - ly; lx = x; ly = y;
    st.mx = x / innerWidth; st.my = 1 - y / innerHeight;
    st.f = Math.min(1, st.f + Math.hypot(dx, dy) / 220);
  }
  addEventListener('pointermove', function (e) { pm(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) pm(t.clientX, t.clientY); }, { passive: true });

  var DPR = Math.min(devicePixelRatio || 1, 1.75), W = 1, H = 1;
  function size() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  size(); addEventListener('resize', size);

  var t0 = performance.now(), mx = .5, my = .5;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!st.run || document.hidden) return;
    st.scene += (st.target - st.scene) * .085;
    if (Math.abs(st.target - st.scene) < .0005) st.scene = st.target;
    st.f *= .95; mx += (st.mx - mx) * .08; my += (st.my - my) * .08;
    var a = Math.max(0, Math.min(st.N - 1, Math.floor(st.scene))), bI = Math.min(st.N - 1, a + 1), tt = st.scene - a;
    var cw = canvas.width, ch = canvas.height, port = W < 760;
    /* place de la forme : à droite sur grand écran, en haut au centre sur téléphone */
    var cx = port ? cw * .5 : cw * .73, cy = port ? ch * .72 : ch * .5;
    var R = port ? Math.min(cw * .3, ch * .16) : Math.min(ch * .25, cw * .17);
    gl.uniform2f(U.uRes, cw, ch); gl.uniform2f(U.uC, cx, cy); gl.uniform1f(U.uR, R);
    gl.uniform2f(U.uM, mx, my);
    gl.uniform1i(U.uA, a); gl.uniform1i(U.uB, bI);
    gl.uniform1f(U.uT, tt); gl.uniform1f(U.uTime, (now - t0) / 1000);
    gl.uniform1f(U.uMF, st.f); gl.uniform1f(U.uIn, st.intro);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!st.ready) { st.ready = true; canvas.classList.add('pret'); }
  }
  requestAnimationFrame(frame);
  return st;
};
