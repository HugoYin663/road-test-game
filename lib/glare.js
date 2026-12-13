// ============================================================
// glare.js — 傍晚低太阳的炫光（北美夏天傍晚：太阳很低、还很亮，几乎平射进司机眼睛）
//   GLARE.on(dir)：dir＝从场景指向太阳的方向（世界坐标，单位向量）；GLARE.off()：恢复白天
//   · 阳光：低角度、暖色、更亮，影子拉长；环境光偏暖、弱一些；远处的雾带一点暖色
//   · 天上：太阳本体（会被 A 柱、车顶挡住），太阳周围一大片暖光，地平线一圈暖色
//   · 挡风玻璃散射：画面上一层眩光，越朝太阳方向看越亮，把那一片的东西冲淡；还有几个淡淡的光斑
// ============================================================
const GLARE=(()=>{let ON=false,DIR=new T.Vector3(),save=null,objs=[],veil=null,smudge=null,ghosts=[],raf=0,VIS=null;
 // 司机这边的遮阳板：从车顶翻下来（太阳太低，下沿还在太阳上面，挡不住多少）
 const visor=()=>{if(VIS||typeof cockpit==='undefined')return VIS;      // 照真车：浅灰米色（和车顶内衬一样）、圆角长条、有厚度；左端圆形转轴座，右端卡扣；下半部偏左一个化妆镜盖板。从 A 柱到后视镜旁边，翻下来几乎垂直
  const W=.5,H=.17,r=.04,g=new T.Group();g.position.set(.42,.26,.4);g.rotation.x=-.85;      /* 顺着挡风玻璃的倾斜贴住玻璃（下沿往前） */
  const sh=new T.Shape();sh.moveTo(-W/2+r,0);sh.lineTo(W/2-r,0);sh.quadraticCurveTo(W/2,0,W/2,-r);sh.lineTo(W/2,-H+r);sh.quadraticCurveTo(W/2,-H,W/2-r,-H);sh.lineTo(-W/2+r,-H);sh.quadraticCurveTo(-W/2,-H,-W/2,-H+r);sh.lineTo(-W/2,-r);sh.quadraticCurveTo(-W/2,0,-W/2+r,0);
  const fm=new T.MeshLambertMaterial({color:0x6f6a63,emissive:0x1c1a18}),dm=new T.MeshLambertMaterial({color:0x5c5852,emissive:0x171513}),pn=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.01,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:6}),fm);pn.position.z=-.005;g.add(pn);
  const mo=new T.Mesh(new T.BoxGeometry(.21,.075,.006),dm);mo.position.set(.05,-.105,-.01);g.add(mo);const mi=new T.Mesh(new T.BoxGeometry(.185,.056,.006),fm);mi.position.set(.05,-.105,-.013);g.add(mi);      // 化妆镜盖板（凹进去的一圈）
  const rod=new T.Mesh(new T.CylinderGeometry(.009,.009,.1,8),dm);rod.rotation.z=Math.PI/2;rod.position.set(W/2-.02,.012,0);g.add(rod);
  const mt=new T.Mesh(new T.CylinderGeometry(.045,.05,.014,16),fm);mt.position.set(W/2+.02,.03,.02);g.add(mt);      // 左端转轴座（贴在车顶）
  const cp=new T.Mesh(new T.BoxGeometry(.05,.03,.03),dm);cp.position.set(-W/2+.06,.02,0);g.add(cp);      // 右端卡扣
  g.traverse(o=>{if(o.isMesh)o.renderOrder=2});g.visible=false;cockpit.add(g);VIS=g;return g};
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
 const follow=m=>{m.frustumCulled=false;m.onBeforeRender=(r,s,c)=>{c.getWorldPosition(m.userData.cp||(m.userData.cp=new T.Vector3()));m.position.copy(m.userData.cp).add(m.userData.off);m.updateMatrixWorld();m.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse,m.matrixWorld)}};
 const hemi=()=>scene.children.find(o=>o.isHemisphereLight);
 function on(dir){if(ON)off();ON=true;DIR.copy(dir).normalize();const h=hemi();
  save={sc:sun.color.getHex(),si:sun.intensity,sp:sun.position.clone(),far:sun.shadow.camera.far,hc:h&&h.color.getHex(),hg:h&&h.groundColor.getHex(),hi:h&&h.intensity,fog:scene.fog&&scene.fog.color.getHex(),fn:scene.fog&&scene.fog.near,ff:scene.fog&&scene.fog.far,bg:scene.background&&scene.background.getHex&&scene.background.getHex()};
  {const v=visor();if(v)v.visible=true}
  sun.color.set(0xffd49a);sun.intensity=1.3;sun.position.copy(sun.target.position).addScaledVector(DIR,240);sun.shadow.camera.far=520;sun.shadow.camera.updateProjectionMatrix();
  if(h){h.color.set(0xffe4c4);h.groundColor.set(0x6c6247);h.intensity=.6}
  if(scene.fog){scene.fog.color.set(0xeed8bc);scene.fog.near=110;scene.fog.far=380}if(scene.background&&scene.background.set)scene.background.set(0xeed8bc);
  // 云：傍晚晴天积云大多已经消散，只留几片小碎云，底部偏暗、偏暖；太阳那一带是干净的晴空
  {const sky=scene.children.find(o=>o.isMesh&&o.renderOrder===-10);save.cl=[];if(sky)sky.children.forEach((c,i)=>{const p=c.position.clone().normalize(),near=p.dot(new T.Vector3(DIR.x,0,DIR.z).normalize())>.6;save.cl.push([c,c.visible,c.material.color.getHex(),c.material.opacity,c.scale.clone()]);
    if(near||i%3!==0)c.visible=false;else{c.material.color.set(0xd9c3b4);c.material.opacity=.62;c.scale.multiplyScalar(.6)}})}
  // 地平线一圈暖色（越往上越淡）
  {const t=new T.CanvasTexture(cv(8,256,(x,w,hh)=>{const g=x.createLinearGradient(0,0,0,hh);g.addColorStop(0,'rgba(255,214,160,0)');g.addColorStop(.55,'rgba(255,206,150,.28)');g.addColorStop(.86,'rgba(255,196,140,.55)');g.addColorStop(1,'rgba(250,200,150,.6)');x.fillStyle=g;x.fillRect(0,0,w,hh)}));
   const m=new T.Mesh(new T.CylinderGeometry(236,236,110,48,1,true),new T.MeshBasicMaterial({map:t,transparent:true,side:T.BackSide,fog:false,depthWrite:false}));m.renderOrder=-9.5;m.userData.off=new T.Vector3(0,40,0);follow(m);scene.add(m);objs.push(m)}
  // 太阳周围一大片暖光（天上）
  {const t=new T.CanvasTexture(cv(256,256,(x,w,hh)=>{const g=x.createRadialGradient(w/2,hh/2,0,w/2,hh/2,w/2);g.addColorStop(0,'rgba(255,250,230,.95)');g.addColorStop(.12,'rgba(255,236,190,.7)');g.addColorStop(.35,'rgba(255,214,150,.32)');g.addColorStop(.7,'rgba(255,200,140,.08)');g.addColorStop(1,'rgba(255,200,140,0)');x.fillStyle=g;x.fillRect(0,0,w,hh)}));
   const m=new T.Mesh(new T.PlaneGeometry(300,300),new T.MeshBasicMaterial({map:t,transparent:true,fog:false,depthWrite:false,blending:T.AdditiveBlending}));m.renderOrder=-8.5;m.userData.off=DIR.clone().multiplyScalar(228);m.lookAt(DIR.clone().negate());follow(m);
   m.onBeforeRender=(r,s,c)=>{c.getWorldPosition(m.userData.cp||(m.userData.cp=new T.Vector3()));m.position.copy(m.userData.cp).add(m.userData.off);m.lookAt(m.userData.cp);m.updateMatrixWorld();m.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse,m.matrixWorld)};scene.add(m);objs.push(m)}
  // 太阳本体：白亮的圆盘（参与深度测试：被 A 柱、车顶挡住就看不到）
  {const t=new T.CanvasTexture(cv(128,128,(x,w,hh)=>{const g=x.createRadialGradient(w/2,hh/2,0,w/2,hh/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.28,'rgba(255,255,245,1)');g.addColorStop(.42,'rgba(255,246,214,.75)');g.addColorStop(.7,'rgba(255,226,170,.2)');g.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=g;x.fillRect(0,0,w,hh)}));
   const m=new T.Sprite(new T.SpriteMaterial({map:t,fog:false,depthWrite:false,transparent:true}));m.scale.set(42,42,1);m.renderOrder=-8;m.userData.off=DIR.clone().multiplyScalar(220);follow(m);scene.add(m);objs.push(m)}
  // 挡风玻璃散射：画面上的一层眩光 + 几个淡淡的光斑（不挡按钮，点不到）
  const cvs=ren.domElement,par=cvs.parentNode;
  veil=document.createElement('div');Object.assign(veil.style,{position:'fixed',left:'0',top:'0',width:'100%',height:'100%',pointerEvents:'none',mixBlendMode:'screen',zIndex:'1'});par.insertBefore(veil,cvs.nextSibling);
  // 挡风玻璃上的雨刷划痕和污渍：平时看不出来，朝着太阳时被照亮
  smudge=document.createElement('div');{const c=cv(512,256,(x,w,hh)=>{x.lineCap='round';[[.3,1],[.72,1]].forEach(([cx])=>{for(let r=.55;r<1.25;r+=.045){x.strokeStyle=`rgba(255,250,235,${(.05+Math.random()*.08).toFixed(3)})`;x.lineWidth=.6+Math.random()*1.4;x.beginPath();x.arc(cx*w,hh*1.18,r*hh,Math.PI*1.08,Math.PI*1.92);x.stroke()}});
   for(let i=0;i<220;i++){x.fillStyle=`rgba(255,248,230,${(.05+Math.random()*.12).toFixed(3)})`;x.beginPath();x.arc(Math.random()*w,Math.random()*hh*.9,.6+Math.random()*2.2,0,7);x.fill()}});
   Object.assign(smudge.style,{position:'fixed',left:'0',top:'0',width:'100%',height:'68%',pointerEvents:'none',mixBlendMode:'screen',zIndex:'1',backgroundImage:`url(${c.toDataURL()})`,backgroundSize:'100% 100%',opacity:'0'});par.insertBefore(smudge,veil.nextSibling)}
  ghosts=[[1.35,.09,.18],[1.75,.05,.12],[2.2,.14,.08]].map(([t,sz,a])=>{const d=document.createElement('div');Object.assign(d.style,{position:'fixed',pointerEvents:'none',borderRadius:'50%',mixBlendMode:'screen',zIndex:'1'});d.userData={t,sz,a};par.insertBefore(d,veil.nextSibling);return d});
  const P=new T.Vector3(),F=new T.Vector3();
  const tick=()=>{if(!ON)return;raf=requestAnimationFrame(tick);const w=innerWidth,hh=innerHeight;cam.getWorldPosition(P);cam.getWorldDirection(F);
   const ang=Math.acos(Math.max(-1,Math.min(1,F.dot(DIR)))),k=Math.pow(Math.max(0,Math.min(1,(1.35-ang)/1.0)),1.15);      // 越朝太阳看越亮；背对着就没有
   const S=P.clone().addScaledVector(DIR,500).project(cam),sx=(S.x+1)/2*w,sy=(1-S.y)/2*hh,R=Math.max(w,hh);
   smudge.style.opacity=(Math.min(1,k*1.1)*.9).toFixed(3);
   if(k<=.01){veil.style.background='none';ghosts.forEach(d=>d.style.display='none');return}
   veil.style.background=`radial-gradient(circle at ${sx}px ${sy}px, rgba(255,254,244,${(.99*k).toFixed(3)}) 0px, rgba(255,250,228,${(.93*k).toFixed(3)}) ${(R*.1)|0}px, rgba(255,240,205,${(.76*k).toFixed(3)}) ${(R*.24)|0}px, rgba(255,228,185,${(.5*k).toFixed(3)}) ${(R*.42)|0}px, rgba(255,218,170,${(.24*k).toFixed(3)}) ${(R*.68)|0}px, rgba(255,212,162,0) ${(R*1.05)|0}px)`;
   const cx=w/2,cy=hh/2,onS=S.z<1&&sx>-R*.3&&sx<w+R*.3&&sy>-R*.3&&sy<hh+R*.3;
   ghosts.forEach(d=>{const u=d.userData;if(!onS){d.style.display='none';return}const gx=sx+(cx-sx)*u.t,gy=sy+(cy-sy)*u.t,sz=R*u.sz;Object.assign(d.style,{display:'',left:(gx-sz/2)+'px',top:(gy-sz/2)+'px',width:sz+'px',height:sz+'px',background:`radial-gradient(circle, rgba(255,226,170,${(u.a*k).toFixed(3)}) 0%, rgba(255,210,150,${(u.a*k*.6).toFixed(3)}) 55%, rgba(255,200,140,0) 72%)`})})};
  tick()}
 function off(){if(VIS)VIS.visible=false;if(!ON)return;ON=false;cancelAnimationFrame(raf);objs.forEach(o=>{scene.remove(o);o.material.map&&o.material.map.dispose();o.material.dispose();o.geometry&&o.geometry.dispose()});objs=[];
  if(veil){veil.remove();veil=null}if(smudge){smudge.remove();smudge=null}ghosts.forEach(d=>d.remove());ghosts=[];
  if(save){if(save.cl)save.cl.forEach(([c,v,col,op,sc])=>{c.visible=v;c.material.color.set(col);c.material.opacity=op;c.scale.copy(sc)});const h=hemi();sun.color.set(save.sc);sun.intensity=save.si;sun.position.copy(save.sp);sun.shadow.camera.far=save.far;sun.shadow.camera.updateProjectionMatrix();if(h){h.color.set(save.hc);h.groundColor.set(save.hg);h.intensity=save.hi}
   if(scene.fog){scene.fog.color.set(save.fog);scene.fog.near=save.fn;scene.fog.far=save.ff}if(save.bg!=null&&scene.background&&scene.background.set)scene.background.set(save.bg);save=null}}
 return{on,off,get on_(){return ON},dir:DIR}})();
