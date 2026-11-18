/* ===== LCSB · rendu 3D : maillot reconstitué (face + dos) et logos en volume ===== */
(function(root){
const loadImg=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};

/* ---------- Maillot ---------- */
async function createKit(o){
  const T=o.THREE;
  const [di,fi,bi]=await Promise.all([loadImg(o.depth),loadImg(o.front),loadImg(o.back)]);
  const dw=di.width,dh=di.height,c2=document.createElement('canvas');c2.width=dw;c2.height=dh;
  const x2=c2.getContext('2d',{willReadFrequently:true});x2.drawImage(di,0,0);
  const px=x2.getImageData(0,0,dw,dh).data,D=new Float32Array(dw*dh),IN=new Uint8Array(dw*dh);
  /* profondeur signée sur 16 bits (R,G) ; B = cellule conservée. Le zéro tombe sur le bord : face et dos se referment sans fente */
  for(let i=0;i<dw*dh;i++){IN[i]=px[i*4+2]>127?1:0;D[i]=IN[i]?((px[i*4]*256+px[i*4+1])/65535)*1.25-.25:0}
  const H=2.5,Wd=H*o.w/o.h,Tw=Wd*(o.thick||.27);
  const renderer=new T.WebGLRenderer({canvas:o.canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(root.devicePixelRatio||1,1.75));renderer.outputEncoding=T.sRGBEncoding;renderer.setClearColor(0,0);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(o.fov||26,1,.1,60);
  const Lg=Object.assign({sky:0xffffff,ground:0x40282a,key:0xfff0dc,rim:0xff9a7a},o.light||{});   // teintes de lumière réglables (LCSB : chaudes, ASPTT : marines)
  scene.add(new T.HemisphereLight(Lg.sky,Lg.ground,.75));
  const key=new T.DirectionalLight(Lg.key,.9);key.position.set(2.2,3,4.5);scene.add(key);
  const rim=new T.DirectionalLight(Lg.rim,.55);rim.position.set(-3,1.2,-3.5);scene.add(rim);
  const mkTex=im=>{const t=new T.Texture(im);t.encoding=T.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();t.needsUpdate=true;return t};
  const tf=mkTex(fi),tb=mkTex(bi);
  const mat=(t,side,col,em)=>new T.MeshStandardMaterial({map:t,side,alphaTest:.5,roughness:.92,metalness:0,color:col,emissive:0xffffff,emissiveMap:t,emissiveIntensity:em});
  function shell(s){
    const pos=new Float32Array(dw*dh*3),uv=new Float32Array(dw*dh*2),idx=[];
    for(let j=0;j<dh;j++)for(let i=0;i<dw;i++){const k=j*dw+i,u=i/(dw-1),v=j/(dh-1);
      pos[k*3]=(u-.5)*Wd;pos[k*3+1]=(.5-v)*H;pos[k*3+2]=s*D[k]*Tw;uv[k*2]=u;uv[k*2+1]=1-v}
    for(let j=0;j<dh-1;j++)for(let i=0;i<dw-1;i++){const a=j*dw+i,b=a+1,c=a+dw,d=c+1;
      if(!(IN[a]|IN[b]|IN[c]|IN[d]))continue;if(s>0)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
  const gF=shell(1),gB=shell(-1),group=new T.Group();
  group.add(new T.Mesh(gF,mat(tf,T.FrontSide,0xffffff,.42)),new T.Mesh(gF,mat(tf,T.BackSide,o.backTint||0x2a2a2a,0)),
            new T.Mesh(gB,mat(tb,T.FrontSide,0xffffff,.42)),new T.Mesh(gB,mat(tb,T.BackSide,o.backTint||0x2a2a2a,0)));
  scene.add(group);

  /* points d'ancrage : (x,y) en pixels du cadre commun -> position 3D + normale */
  const dots=(o.dots||[]).map(d=>{
    const u=clamp(d.x/o.w,0,1),v=clamp(d.y/o.h,0,1),i=clamp(Math.round(u*(dw-1)),1,dw-2),j=clamp(Math.round(v*(dh-1)),1,dh-2),k=j*dw+i,s=d.side==='back'?-1:1;
    const fx=Tw*(D[k+1]-D[k-1])/(2*Wd/(dw-1)),fy=Tw*(D[k+dw]-D[k-dw])/(2*H/(dh-1));   // pente de la surface (v vers le bas)
    const n=new T.Vector3(-fx,fy,s).normalize();
    return {id:d.id,p:new T.Vector3((u-.5)*Wd,(.5-v)*H,s*(D[k]*Tw+.012)),n};
  });

  const st={yaw:0,vel:0,pitch:0,drag:false,lx:0,target:null,idle:99,w:1,h:1,auto:o.auto!==false,px:.5,py:.5};
  function size(){const r=o.canvas.parentElement.getBoundingClientRect(),w=Math.max(10,r.width),h=Math.max(10,r.height);st.w=w;st.h=h;
    renderer.setSize(w,h,false);cam.aspect=w/h;
    const t=Math.tan(cam.fov*Math.PI/360),dist=Math.max(H*.5*1.1/t,(Wd*.5+Tw)*1.22/(t*cam.aspect));cam.position.set(0,0,dist);cam.lookAt(0,0,0);cam.updateProjectionMatrix()}
  const el=o.drag||o.canvas;
  el.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('[data-dot]'))return;st.drag=true;st.lx=e.clientX;st.vel=0;st.target=null;st.idle=0;try{el.setPointerCapture(e.pointerId)}catch(_){}});
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();st.px=(e.clientX-r.left)/r.width;st.py=(e.clientY-r.top)/r.height;
    if(!st.drag)return;const dx=e.clientX-st.lx;st.lx=e.clientX;st.yaw+=dx*.011;st.vel=dx*.011;st.idle=0});
  const up=()=>{st.drag=false};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  const v3=new T.Vector3(),n3=new T.Vector3(),q=new T.Quaternion();
  const api={
    state:st,size,dots,
    focus(i){const d=dots[i];if(!d)return;const s=d.p.z>=0?0:Math.PI,base=Math.round((st.yaw-s)/(2*Math.PI))*2*Math.PI+s;st.target=base-Math.atan2(d.p.x,1.6)*.35;st.vel=0;st.idle=0},
    turnTo(a){const base=Math.round((st.yaw-a)/(2*Math.PI))*2*Math.PI+a;st.target=base;st.vel=0;st.idle=0},
    nudge(d){st.target=(st.target===null?st.yaw:st.target)+d*.7;st.vel=0;st.idle=0},
    tick(dt){
      if(!st.drag){
        if(st.target!==null){const d=st.target-st.yaw;st.yaw+=d*clamp(dt*7,0,1);if(Math.abs(d)<.002){st.yaw=st.target;st.target=null}}
        else{st.yaw+=st.vel;st.vel*=Math.pow(.05,dt);st.idle+=dt;if(Math.abs(st.vel)<.0006&&st.auto&&st.idle>2.4&&!o.reduced)st.yaw+=dt*.4}
      }
      st.pitch+=((clamp(st.py-.5,-.5,.5)*-.22)-st.pitch)*clamp(dt*4,0,1);
      group.rotation.set(st.pitch,st.yaw,0);group.position.y=Math.sin(performance.now()*.0012)*.018;
      group.updateMatrixWorld(true);renderer.render(scene,cam);
    },
    project(i){const d=dots[i];if(!d)return{x:0,y:0,vis:0};
      v3.copy(d.p).applyMatrix4(group.matrixWorld);const wp=v3.clone();
      group.getWorldQuaternion(q);n3.copy(d.n).applyQuaternion(q);
      const toCam=cam.position.clone().sub(wp).normalize(),f=n3.dot(toCam);
      v3.project(cam);return{x:(v3.x*.5+.5)*st.w,y:(-v3.y*.5+.5)*st.h,vis:sstep(.06,.4,f)}},
    dispose(){renderer.dispose();[gF,gB].forEach(g=>g.dispose());tf.dispose();tb.dispose()}
  };
  size();return api;
}

/* ---------- Logos : pile de calques en volume + dissolution ancien -> nouveau ---------- */
async function createLogos(o){
  const T=o.THREE,N=o.layers||30;
  const [io,inw]=await Promise.all([loadImg(o.oldSrc),loadImg(o.newSrc)]);
  const renderer=new T.WebGLRenderer({canvas:o.canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(root.devicePixelRatio||1,1.75));renderer.setClearColor(0,0);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,60);
  const mk=im=>{const t=new T.Texture(im);t.anisotropy=renderer.capabilities.getMaxAnisotropy();t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
  const U={uOld:{value:mk(io)},uNew:{value:mk(inw)},uP:{value:0},uPx:{value:new T.Vector2(.5,.5)},uEdge:{value:new T.Vector3(...(o.edge||[1,.74,.38]))}};
  const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const fs=`precision highp float;uniform sampler2D uOld,uNew;uniform vec3 uEdge;uniform float uP,uShade,uDelay,uSoft;varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){
      vec4 a=texture2D(uOld,vUv),b=texture2D(uNew,vUv);
      float t=vUv.x*.5+(1.-vUv.y)*.18+n(vUv*8.)*.32+uDelay;
      float m=smoothstep(t-.09,t+.09,uP*1.45-.22);
      vec4 c=mix(a,b,m);
      float edge=smoothstep(.0,.12,m)*(1.-smoothstep(.12,.4,m));
      vec3 col=c.rgb*(1.-.62*uShade)+edge*uEdge*.45;
      if(uSoft>.5){if(c.a<.01)discard;gl_FragColor=vec4(col,c.a);}
      else{if(c.a<.5)discard;gl_FragColor=vec4(col,1.);}}`;
  const group=new T.Group(),S=2.5,layers=[];
  for(let i=0;i<N;i++){
    const k=i/(N-1),soft=(i===0||i===N-1),m=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,
      uniforms:{uOld:U.uOld,uNew:U.uNew,uEdge:U.uEdge,uP:U.uP,uShade:{value:1-k},uDelay:{value:(k-.5)*.14},uSoft:{value:soft?1:0}},side:T.DoubleSide,transparent:soft,depthWrite:!soft});
    const mesh=new T.Mesh(new T.PlaneGeometry(S,S),m);group.add(mesh);layers.push(mesh)}
  scene.add(group);
  const st={p:0,sp:0,w:1,h:1,tx:0,ty:0,cx:0,cy:0};
  function size(){const r=o.canvas.parentElement.getBoundingClientRect(),w=Math.max(10,r.width),h=Math.max(10,r.height);st.w=w;st.h=h;
    renderer.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(cam.fov*Math.PI/360);
    cam.position.set(0,0,Math.max(S*.58/t,S*.58/(t*cam.aspect)));cam.lookAt(0,0,0);cam.updateProjectionMatrix()}
  const api={state:st,size,
    setPointer(nx,ny){st.tx=nx;st.ty=ny},
    setProgress(p){st.p=clamp(p,0,1)},
    tick(dt){
      st.sp+=(st.p-st.sp)*clamp(dt*6,0,1);const p=st.sp;
      st.cx+=(st.tx-st.cx)*clamp(dt*5,0,1);st.cy+=(st.ty-st.cy)*clamp(dt*5,0,1);
      U.uP.value=p;
      const ex=Math.sin(Math.PI*sstep(.1,.9,p)),thick=.09+.95*ex;
      layers.forEach((m,i)=>{m.position.z=(i/(N-1)-.5)*thick});
      group.rotation.y=st.cx*.5+Math.sin(p*Math.PI*2)*.5*ex;group.rotation.x=-st.cy*.28;group.rotation.z=Math.sin(p*Math.PI)*.04;
      renderer.render(scene,cam)},
    dispose(){renderer.dispose();layers.forEach(m=>{m.geometry.dispose();m.material.dispose()});U.uOld.value.dispose();U.uNew.value.dispose()}
  };
  size();return api;
}
root.LCSB3D={createKit,createLogos};
})(window);
