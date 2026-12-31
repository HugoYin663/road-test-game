// ============================================================
// hq.js — 画面精修（方案 A 的样板）：天空、光照和柔和阴影、带反光的车漆和玻璃、更细的车和行人、
//          路面／草地／人行道的质感、树。全部用代码生成，不增加下载的图片。
// 放在 lowspeed.js 之后、场景脚本之前加载（之后造的车、行人都用新的样子；地面和树等场景建好再换）；网址加 ?hq=0 可以关掉，对比原来的样子
// ============================================================
(function(){if(typeof location==='undefined'||!T.PMREMGenerator||/[?&]hq=0/.test(location.search))return;      /* 测试环境（没有浏览器）里不用 */
window.HQ=true;
const MAXA=ren.capabilities.getMaxAnisotropy?ren.capabilities.getMaxAnisotropy():1;
const canv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const rnd=(a,b)=>a+Math.random()*(b-a);
// ---------------- 光照、柔和阴影 ----------------
ren.shadowMap.type=T.PCFSoftShadowMap;sun.shadow.mapSize.set(2048,2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
scene.children.forEach(o=>{if(o.isHemisphereLight){o.color.set(0xeef6ff);o.groundColor.set(0x8b8f78);o.intensity=.82}});
sun.intensity=.95;sun.color.set(0xfff0d8);
// ---------------- 天空：从天顶的蓝渐变到地平线的浅色，几朵淡淡的云 ----------------
const HZ='#dbe9f2';
{const c=canv(64,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4f8fd0');g.addColorStop(.35,'#7fb2e2');g.addColorStop(.48,'#cfe3f2');g.addColorStop(.5,HZ);g.addColorStop(1,'#c9d6dc');x.fillStyle=g;x.fillRect(0,0,w,h)});
 const t=new T.CanvasTexture(c);const sky=new T.Mesh(new T.SphereGeometry(250,32,16),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
 // 天空跟着镜头走（高速上开几公里也一直在头顶）；比其他东西都先画，不会挡住远处的东西
 sky.onBeforeRender=(r,s,c)=>{sky.position.copy(c.getWorldPosition(sky.userData.v||(sky.userData.v=new T.Vector3())));sky.updateMatrixWorld();sky.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse,sky.matrixWorld)};
 // 云：几片平平的半透明白色，挂在天上
 // 云：干净的白色积云——几个圆叠成一朵，底部带一点点浅灰，边缘柔和；每朵云各画一张
 const cloudTex=()=>new T.CanvasTexture(canv(256,128,(x,w,h)=>{x.shadowColor='rgba(255,255,255,1)';x.shadowBlur=10;const n=5+Math.random()*4|0,P=[];
  for(let k=0;k<n;k++){const t=k/(n-1),cx=40+t*176+rnd(-8,8),r=(1-Math.abs(t-.5)*1.3)*rnd(26,38)+10,cy=92-r*.55;P.push([cx,cy,r])}
  const g=x.createLinearGradient(0,30,0,100);g.addColorStop(0,'#ffffff');g.addColorStop(.75,'#f7f9fc');g.addColorStop(1,'#dfe6ee');x.fillStyle=g;
  P.forEach(p=>{x.beginPath();x.arc(p[0],p[1],p[2],0,7);x.fill()});x.fillRect(30,80,196,14)}));
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2+rnd(-.3,.3),d=rnd(190,225),w=rnd(50,85),m=new T.Mesh(new T.PlaneGeometry(w,w*.5),new T.MeshBasicMaterial({map:cloudTex(),transparent:true,opacity:.95,fog:false,depthWrite:false}));
  m.position.set(Math.cos(a)*d,rnd(55,95),Math.sin(a)*d);m.lookAt(0,0,0);m.renderOrder=-9;m.frustumCulled=false;sky.add(m);
  m.onBeforeRender=(r,s,c)=>{m.updateMatrixWorld();m.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse,m.matrixWorld)}}}
scene.background=new T.Color(HZ);scene.fog=new T.Fog(HZ,150,440);
// ---------------- 反光用的环境贴图（天空＋地面），车漆、玻璃用 ----------------
let ENV=null;
{const c=canv(256,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5d9ad6');g.addColorStop(.45,'#e3eef6');g.addColorStop(.5,'#ffffff');g.addColorStop(.52,'#8d9097');g.addColorStop(1,'#55585e');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(70,30,9,0,7);x.fill();      // 太阳的高光
  for(let i=0;i<10;i++){x.fillStyle='rgba(70,78,88,.55)';const bx=rnd(0,w),bw=rnd(10,30),bh=rnd(4,12);x.fillRect(bx,64-bh,bw,bh)}});      // 地平线上的房子、树
 const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(ren);ENV=pm.fromEquirectangular(t).texture;pm.dispose()}
const SM=(o)=>{if(!o.envMap&&(o.metalness||0)<=.05&&(o.roughness==null||o.roughness>=.8)){const l={};['color','map','side','transparent','opacity','vertexColors','depthWrite'].forEach(k=>{if(o[k]!==undefined)l[k]=o[k]});return new T.MeshLambertMaterial(l)}return new T.MeshStandardMaterial(o)};      /* 哑光的东西（树、墙、地面）用便宜的材质：看起来差不多，手机上画得快 */
const paint={},paintM=col=>paint[col]||(paint[col]=SM({color:col,metalness:.12,roughness:.34,envMap:ENV,envMapIntensity:.9}));
const GLS=SM({color:0x0f151c,metalness:.7,roughness:.06,envMap:ENV,envMapIntensity:1.3,transparent:true,opacity:.93,side:T.DoubleSide}),
 CHR=SM({color:0xe4e8ee,metalness:1,roughness:.18,envMap:ENV}),BLK=SM({color:0x16181c,roughness:.75,metalness:0}),TIRE=SM({color:0x131416,roughness:.92}),
 RIM=SM({color:0xc3c8cf,metalness:.85,roughness:.28,envMap:ENV}),DISC=SM({color:0x5b5f66,metalness:.6,roughness:.5}),
 HL=new T.MeshBasicMaterial({color:0xfffbea}),TLM=SM({color:0xb3121b,roughness:.25,metalness:.1,emissive:0x5a0408,envMap:ENV}),SEAM=new T.MeshBasicMaterial({color:0x0b0c0e}),
 PLATES=['RTR 027','HY2 027','G1P LUS'].map(t=>new T.MeshBasicMaterial({map:new T.CanvasTexture(canv(128,64,(x,w,h)=>{x.fillStyle='#f7f8fa';x.fillRect(0,0,w,h);x.strokeStyle='#1f3f8a';x.lineWidth=3;x.strokeRect(3,3,w-6,h-6);x.fillStyle='#1f3f8a';x.font='bold 28px Arial';x.textAlign='center';x.fillText(t,w/2,43,w-14)}))}));      /* 三种车牌随机：和安省一样中间有空格 */
// 车底的软阴影（像环境光遮蔽），让车“坐”在地上
const SHD=new T.MeshBasicMaterial({map:new T.CanvasTexture(canv(128,256,(x,w,h)=>{x.shadowColor='rgba(0,0,0,1)';x.shadowBlur=26;x.fillStyle='rgba(0,0,0,.95)';x.fillRect(30,34,68,188)})),transparent:true,opacity:.62,depthWrite:false});
const SHDG=new T.PlaneGeometry(2.5,5.3);SHDG.rotateX(-Math.PI/2);
// 把一辆车里不会动的零件按材质合并成几块：几十辆停着的车也不卡（手机上要紧）
function mergeGroup(g,skip){g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),by=new Map(),rm=[];
 g.traverse(o=>{if(!o.isMesh||skip.has(o)||o.parent!==g)return;const mt=o.material;if(!by.has(mt))by.set(mt,[]);by.get(mt).push(o);rm.push(o)});
 by.forEach((list,mt)=>{if(list.length<2)return;let P=[],N=[],U=[];list.forEach(o=>{let ge=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();const m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);ge.applyMatrix4(m);
   const p=ge.attributes.position.array,n=ge.attributes.normal?ge.attributes.normal.array:new Float32Array(p.length),u=ge.attributes.uv?ge.attributes.uv.array:new Float32Array(p.length/3*2);P.push(p);N.push(n);U.push(u)});
  const cat=a=>{const L=a.reduce((s,x)=>s+x.length,0),r=new Float32Array(L);let k=0;a.forEach(x=>{r.set(x,k);k+=x.length});return r};
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(cat(P),3));ge.setAttribute('normal',new T.BufferAttribute(cat(N),3));ge.setAttribute('uv',new T.BufferAttribute(cat(U),2));
  list.forEach(o=>g.remove(o));const mm=new T.Mesh(ge,mt);mm.castShadow=list.some(o=>o.castShadow);mm.receiveShadow=true;mm.renderOrder=list[0].renderOrder;g.add(mm)})}
// 一大片停着不动的车（停车场）：把所有车的零件按材质合并成很少几块，画面里车再多也只画几十次（转头看停车场时不再卡）
// 按位置分成一小片一小片（约 16 米一片）分别合并：看不到的那几片照样不画；停着的车不投实时阴影（车底已经有软阴影）
window.freezeCars=function(list){const root=new T.Group(),bins=new Map();scene.add(root);
 list.forEach(c=>{const k=Math.round(c.position.x/16)+'_'+Math.round(c.position.z/16);if(!bins.has(k)){const g=new T.Group();root.add(g);bins.set(k,g)}const g=bins.get(k);
  c.updateMatrixWorld(true);[...c.children].forEach(o=>{if(!o.isMesh||!o.visible)return;const w=o.matrixWorld.clone();g.add(o);w.decompose(o.position,o.quaternion,o.scale)});scene.remove(c)});
 bins.forEach(g=>{g.updateMatrixWorld(true);mergeGroup(g,new Set());g.children.forEach(m=>{m.castShadow=false;if(m.geometry){m.geometry.computeBoundingSphere()}})});return root};
// 车身：按真实车的做法“一段一段的横截面”拼出来——侧面有腰线、上面的车窗往里收（车顶比车身窄）、车头车尾在俯视时是圆角；
// 三种车型（轿车、SUV、两厢车）随机出现；车窗、风挡、A/B 柱都在车身上画出来。全部用代码生成，不加任何图片。
const ss=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
const env1=pts=>{const c=new T.SplineCurve(pts.map(p=>new T.Vector2(p[0],p[1]))),S=c.getSpacedPoints(400);return z=>{let a=S[0],b=S[S.length-1];if(z>=a.x)return a.y;if(z<=b.x)return b.y;
  for(let i=1;i<S.length;i++)if(S[i].x<=z){const p=S[i-1],q=S[i],t=(z-p.x)/((q.x-p.x)||1e-6);return p.y+(q.y-p.y)*t}return b.y}};
const CARTY={
 sedan:{U:[[2.33,.62],[2.28,.79],[2.05,.87],[1.6,.92],[1.05,1.03],[.9,1.09],[.55,1.35],[.15,1.45],[-.4,1.46],[-.9,1.37],[-1.3,1.15],[-1.75,1.01],[-2.2,.97],[-2.34,.87],[-2.37,.62]],
  L:[[2.33,.62],[2.27,.45],[2.12,.36],[1.95,.33],[-1.95,.33],[-2.22,.37],[-2.34,.47],[-2.37,.62]],yb:[1.09,1.14],
  ws:[.15,.95],rear:[-1.33,-.42],side:[-1.22,.9],pil:[[-.3,-.17]]},
 suv:{U:[[2.34,.66],[2.3,.89],[2.1,1.0],[1.5,1.08],[1.08,1.2],[.72,1.55],[.42,1.69],[-.4,1.72],[-1.6,1.71],[-1.97,1.67],[-2.2,1.5],[-2.31,1.2],[-2.35,.9],[-2.37,.66]],
  L:[[2.34,.66],[2.29,.5],[2.14,.42],[1.95,.4],[-1.95,.4],[-2.24,.44],[-2.34,.53],[-2.37,.66]],yb:[1.2,1.25],
  ws:[.42,1.1],rear:[-2.4,-1.97],side:[-2.0,1.0],pil:[[-.22,-.08],[-1.32,-1.2]]},
 hatch:{U:[[2.33,.62],[2.28,.79],[2.05,.87],[1.6,.93],[1.05,1.05],[.9,1.11],[.55,1.37],[.15,1.47],[-.6,1.48],[-1.4,1.42],[-1.8,1.31],[-2.15,1.09],[-2.3,.95],[-2.37,.62]],
  L:[[2.33,.62],[2.27,.45],[2.12,.36],[1.95,.33],[-1.95,.33],[-2.22,.37],[-2.34,.47],[-2.37,.62]],yb:[1.11,1.16],
  ws:[.15,.95],rear:[-2.3,-1.5],side:[-1.62,.9],pil:[[-.3,-.17]]}};
const WB=.93,NZ=64;
function carGeo(ty){const C=CARTY[ty];if(C.geo)return C.geo;const U=env1(C.U),L=env1(C.L),z0=C.U[0][0],z1=C.U[C.U.length-1][0],yb=z=>C.yb[0]+(C.yb[1]-C.yb[0])*ss(1,-1.5,z);
 const pos=[],idx={p:[],g:[],k:[]},NS=11;
 for(const sx of [1,-1]){const base=pos.length/3;
  for(let i=0;i<=NZ;i++){const t=i/NZ,z=z0+(z1-z0)*(.5-.5*Math.cos(Math.PI*t)),u=U(z),lw=Math.min(L(z),u),w=WB*(1-.14*Math.pow(ss(1.7,2.42,Math.abs(z)),1.4)),
    B=Math.min(yb(z),u-.03),g=ss(0,.14,u-yb(z)),gx=k=>w*(.975+(k-.975)*g),h=u-lw;
   const sec=[[0,lw],[.88*w,lw],[.985*w,lw+Math.min(.05,h*.3)],[1.0*w,lw+.4*(B-lw)],[.99*w,Math.max(lw,B-.05)],[.975*w,B],[gx(.9),B+.55*(u-B)],[gx(.8),u-.045*g-.012],[gx(.73),u-.006],[gx(.42),u+.006],[0,u+.012]];
   sec.forEach(p=>pos.push(sx*p[0],p[1],z))}
  for(let i=0;i<NZ;i++){const z=pos[(base/1+(i*NS))*3+2]*0+(z0+(z1-z0)*(.5-.5*Math.cos(Math.PI*(i+.5)/NZ))),u=U(z),gl=u-yb(z)>.08;
   const inW=z>C.ws[0]&&z<C.ws[1],inR=z>C.rear[0]&&z<C.rear[1],inS=z>C.side[0]&&z<C.side[1],pil=C.pil.some(p=>z>p[0]&&z<p[1]);
   for(let j=0;j<NS-1;j++){const a=base+i*NS+j,b=a+NS,q=sx>0?[a,b,a+1,b,b+1,a+1]:[a,a+1,b,b,a+1,b+1];
    let m='p';if(gl){if(j===5||j===6)m=pil?'k':inS?'g':'p';else if(j>=8&&(inW||inR))m='g';else if(j===7&&(inW||inR))m='k'}
    idx[m].push(...q)}}}
 const pa=new T.BufferAttribute(new Float32Array(pos),3),all=new T.BufferGeometry();all.setAttribute('position',pa);all.setIndex([...idx.p,...idx.g,...idx.k]);all.computeVertexNormals();
 const mk=a=>{const ge=new T.BufferGeometry();ge.setAttribute('position',pa);ge.setAttribute('normal',all.attributes.normal);ge.setAttribute('uv',new T.BufferAttribute(new Float32Array(pos.length/3*2),2));ge.setIndex(a);ge.userData.keep=true;return ge};
 C.geo={p:mk(idx.p),g:mk(idx.g),k:mk(idx.k),U,w:z=>WB*(1-.14*Math.pow(ss(1.7,2.42,Math.abs(z)),1.4))};return C.geo}
const TYS=['sedan','sedan','suv','suv','hatch'];
// 车标：品牌的东西都放在 BRAND 里（车标图片、车型），以后换品牌只改这里
window.BRAND=window.BRAND||{logo:'assets/logo.png'};
const LOGOM=new T.MeshBasicMaterial({map:new T.TextureLoader().load(BRAND.logo),transparent:true,alphaTest:.4});LOGOM.userData.keep=true;LOGOM.map.anisotropy=MAXA;
const LOGOG=new T.PlaneGeometry(.075,.124);LOGOG.userData.keep=true;
// ---------------- 车：车漆反光、轮拱、轮毂、门缝、门把手、格栅、车牌、尾灯 ----------------
// 车身颜色：按北美实际比例随机（Axalta 2025 北美：白 31%、灰 21%、黑 19%、蓝 10%、银 8%、红 7%、绿 2%、金 1%、棕／米 1%），相邻两辆不出同一种颜色；
// 你自己的车、警车、平行停车的白色参考车这些固定颜色不变
const CPAL=[[31,[0xf2f3f5,0xe6e8ea]],[21,[0x6b7079,0x8a9099,0x5a5f66]],[19,[0x16181c,0x202328]],[10,[0x1f3f73,0x2e5e9e]],[8,[0xb9bec4,0xa7adb4]],[7,[0x8e1c24,0xb3262e]],[2,[0x2f4f3a]],[1,[0xc9a54a]],[1,[0x8a7560,0xbfae8e]]],CTOT=CPAL.reduce((a,x)=>a+x[0],0);let CLAST=-1;
const CFIX=new Set([0x101114,0xf4f6f8]);
window.carColor=function(){let k;do{let r=Math.random()*CTOT;k=0;while(r>=CPAL[k][0]){r-=CPAL[k][0];k++}}while(k===CLAST);CLAST=k;const v=CPAL[k][1];return v[Math.random()*v.length|0]};
// 转向灯的光晕：中间亮、往外渐渐变淡的椭圆（共用一张小贴图）
let _hg,_hm,_lg,_lm;const LAMPG=()=>_lg||(_lg=(()=>{const g=new T.CircleGeometry(.5,20);g.scale(.64,.41,1);return g})()),GLOWT=(st)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);st.forEach(q=>r.addColorStop(q[0],q[1]));x.fillStyle=r;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)},
 DRLM=()=>window._drlm||(window._drlm=new T.MeshBasicMaterial({map:GLOWT([[0,'rgba(255,255,255,1)'],[.45,'rgba(240,246,255,1)'],[.72,'rgba(225,236,255,.55)'],[1,'rgba(215,230,255,0)']]),transparent:true,depthWrite:false})),      /* 日间行车灯：白色，只朝前（背面看不见） */
 DRLH=()=>window._drlh||(window._drlh=new T.MeshBasicMaterial({map:GLOWT([[0,'rgba(245,250,255,.4)'],[.35,'rgba(235,243,255,.18)'],[.7,'rgba(225,236,255,.05)'],[1,'rgba(220,232,255,0)']]),transparent:true,depthWrite:false})),
 LAMPM=()=>_lm||(_lm=new T.MeshBasicMaterial({map:GLOWT([[0,'rgba(255,242,195,1)'],[.36,'rgba(255,196,66,1)'],[.6,'rgba(255,163,30,.82)'],[.83,'rgba(255,145,20,.36)'],[1,'rgba(255,140,0,0)']]),transparent:true,depthWrite:false,side:T.DoubleSide}));
const HALOG=()=>_hg||(_hg=(()=>{const g=new T.PlaneGeometry(1,1);const S=window.HALO_S||[1.3,.8];g.scale(S[0],S[1],1);return g})()),
 HALOM=()=>_hm||(_hm=new T.MeshBasicMaterial({map:GLOWT([[0,'rgba(255,210,93,.91)'],[.2,'rgba(255,187,57,.76)'],[.4,'rgba(255,168,38,.49)'],[.6,'rgba(255,153,28,.24)'],[.8,'rgba(255,145,20,.08)'],[1,'rgba(255,140,0,0)']]),transparent:true,depthWrite:false,side:T.DoubleSide}));
window.car=function(col,ty){if(!(CFIX.has(col)||(typeof C!=='undefined'&&col===C[0])||ty==='keep'))col=carColor();if(ty==='keep')ty=undefined;const g=new T.Group(),pm=paintM(col),PLATE=PLATES[Math.floor(Math.random()*PLATES.length)],add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);if(rx||ry||rz)o.rotation.set(rx||0,ry||0,rz||0);g.add(o);return o};
 ty=ty||(col===0x101114||(typeof C!=='undefined'&&col===C[0])?'sedan':TYS[Math.random()*TYS.length|0]);      /* 警车、自己的车固定是轿车（车顶警灯、驾驶室视角都按轿车做的） */
 const G=carGeo(ty),up=ty==='suv'?.06:0;g.userData.ty=ty;const MYC=typeof C!=='undefined'&&col===C[0]&&!window._myCarMade,fw=[];if(MYC){window._myCarMade=1;g.userData.fw=fw}
 const b=add(G.p,pm,0,0,0);b.castShadow=true;add(G.g,GLS,0,0,0);add(G.k,BLK,0,0,0);
 [-1,1].forEach(sx=>{
  add(new T.BoxGeometry(.18,.13,.11),pm,sx*1.0,1.03+up,.9);add(new T.BoxGeometry(.15,.09,.03),CHR,sx*1.0,1.03+up,.84);add(new T.BoxGeometry(.1,.05,.1),BLK,sx*.94,.98+up,.92);      // 后视镜（位置基本不变：停车时“镜子对镜子”）
  [1.4,-1.4].forEach(z=>{const st=MYC&&z>0;let pv=null;if(st){pv=new T.Group();pv.position.set(sx*.8,.36,z);g.add(pv);fw.push(pv)}      /* 自己的车：两个前轮单独放（不合并），可以跟着方向盘左右转 */
   const ad2=(geo,m,x,y,zz,rx,ry,rz)=>{if(!st)return add(geo,m,x,y,zz,rx,ry,rz);const o=new T.Mesh(geo,m);o.position.set(x-sx*.8,y-.36,zz-z);o.rotation.set(rx||0,ry||0,rz||0);pv.add(o);return o};
   ad2(new T.CylinderGeometry(.36,.36,.24,24),TIRE,sx*.8,.36,z,0,0,Math.PI/2);
   ad2(new T.CylinderGeometry(.23,.23,.03,20),RIM,sx*.925,.36,z,0,0,Math.PI/2);ad2(new T.CylinderGeometry(.12,.12,.02,14),DISC,sx*.935,.36,z,0,0,Math.PI/2);
   for(let k=0;k<5;k++){const a=k/5*Math.PI*2;ad2(new T.BoxGeometry(.02,.21,.05),RIM,sx*.94,.36+Math.cos(a)*.105,z+Math.sin(a)*.105,a,0,0)}      // 五根轮辐
   add(new T.TorusGeometry(.43,.05,6,18,Math.PI),BLK,sx*.915,.36,z,0,Math.PI/2,0)});      // 黑色轮拱
  add(new T.BoxGeometry(.04,.09,1.9),BLK,sx*.925,.42+up,0);      // 侧裙
  [.98,-.24].forEach(z=>add(new T.BoxGeometry(.012,.5,.012),SEAM,sx*.935,.78+up,z));      // 门缝
  [.5,-.62].forEach(z=>add(new T.BoxGeometry(.03,.035,.17),CHR,sx*.94,.98+up,z))});      // 门把手
 add(new T.BoxGeometry(1.6,.12,3.9),BLK,0,.3,0);
 // 车头：格栅、两个大灯、车牌（平行停车时左镜里要能看到“两个车头灯”）
 const zf=ty==='suv'?2.31:2.29;
 add(new T.BoxGeometry(.78,.1+up,.05),BLK,0,.6+up*1.5,zf);add(new T.BoxGeometry(.5,.12,.02),PLATE,0,.45,zf+.04);add(new T.BoxGeometry(1.2,.05,.05),BLK,0,.37,zf-.05);
 add(LOGOG,LOGOM,0,.6+up*1.5,zf+(up?.03:.05));      // 车标：车头格栅正中
 [-1,1].forEach(sx=>{const h=add(new T.BoxGeometry(.4,.13,.05),CHR,sx*.6,.75+up*1.5,zf-.01,0,sx*.22,0);add(new T.BoxGeometry(.34,.08,.05),HL,sx*.6,.75+up*1.5,zf+.008,0,sx*.22,0)});
 // 车尾：两个尾灯（一直包到侧面）、车牌
 const zr=-2.34,yt=ty==='suv'?1.0:.86;
 [-1,1].forEach(sx=>{add(new T.BoxGeometry(.42,.13,.06),TLM,sx*.6,yt,zr,0,-sx*.25,0);add(new T.BoxGeometry(.04,.12,.3),TLM,sx*.83,yt,zr+.12)});add(new T.BoxGeometry(.7,.045,.04),BLK,0,yt,zr-.01);add(new T.BoxGeometry(.5,.12,.02),PLATE,0,ty==='suv'?.78:.62,zr-.03,0,Math.PI,0);add(LOGOG,LOGOM,0,ty==='suv'?.92:.78,zr-.035,0,Math.PI,0);      // 车标：车尾正中（车牌上面）
 add(SHDG,SHD,0,.075,0).renderOrder=-1;      /* 车底软阴影高出地面 7.5 厘米：有的路面比地面高 5 厘米，原来 1.8 厘米会被路面盖住，车像飘着 */
 if(!MYC){const dl=[];[-1,1].forEach(sx=>{const m=add(LAMPG(),DRLM(),sx*.6,.75+up*1.5,zf+.035,0,sx*.22,0);m.scale.set(.6,.36,1);m.renderOrder=.3;m.visible=false;dl.push(m);const h=add(HALOG(),DRLH(),sx*.6,.75+up*1.5,zf+.05,0,sx*.22,0);h.scale.set(.42,.3,1);h.renderOrder=.35;h.visible=false;dl.push(h)});g.userData.drl=dl;DRLC.add(g)}      /* 日间行车灯（加拿大规定新车白天前灯要亮）：车开起来以后点亮；路边停着、熄了火的车不亮 */
 const bl=[];[[.76,zf+.04,.75+up*1.5,1],[.72,zr-.05,yt,-1]].forEach(a=>{const m=add(LAMPG(),LAMPM(),a[0],a[2],a[1]);m.visible=false;m.renderOrder=.3;bl.push(m);      // 前灯在大灯旁边，后灯和尾灯同高
  const h=add(HALOG(),HALOM(),a[0]*.98,a[2],a[1]+a[3]*.05);h.visible=false;h.renderOrder=.35;bl.push(h)      /* 透明的东西按 renderOrder 先后画：转向灯要排在自己车的引擎盖（.4/.5）和车内（1）前面，才会被 A 柱、引擎盖挡住 */});
 mergeGroup(g,new Set(bl.concat(g.userData.drl||[])));      /* 转向灯、日间行车灯不合并（要单独开关） */g.userData.bl=bl;scene.add(g);return g};
// 别的车打转向灯：carSig(车,'L'/'R'/null)。黄灯一闪一闪，转完了调 carSig(车,null) 关掉
const SIGC=new Set();
window.carSig=function(c,side){const u=c&&c.userData;if(!u||!u.bl||u.sig===side)return;u.sig=side;u.bl.forEach(m=>{m.position.x=(side==='R'?-1:1)*Math.abs(m.position.x)});if(side)SIGC.add(c);else{SIGC.delete(c);u.bl.forEach(m=>m.visible=false)}};
const DRLC=new Set(),BLC=new Set();
window.bikeLamp=function(g){const L=new T.Group();L.position.set(0,.98,.47);const m=new T.Mesh(new T.CircleGeometry(.08,14),new T.MeshBasicMaterial({color:0xffffff}));L.add(m);const h=new T.Mesh(HALOG(),window._bkh||(window._bkh=new T.MeshBasicMaterial({map:GLOWT([[0,'rgba(255,255,255,1)'],[.18,'rgba(250,252,255,.9)'],[.45,'rgba(235,243,255,.4)'],[.75,'rgba(225,236,255,.1)'],[1,'rgba(220,232,255,0)']]),transparent:true,depthWrite:false})));h.scale.set(.85,1.3,1);h.position.z=.02;h.renderOrder=.35;L.add(h);L.add(new T.Mesh(new T.BoxGeometry(.07,.06,.09),new T.MeshLambertMaterial({color:0x15171b})));g.add(L);g.userData.lamp=[m,h];BLC.add(g)};      /* 自行车车把上的白色闪灯（夜骑常备），手机上远远也能看到这辆自行车 */
(function drlTick(){DRLC.forEach(c=>{if(!c.parent){DRLC.delete(c);return}const p=c.position,u=c.userData;if(u.lp&&p.y>-50&&u.lp[1]>-50){const d=Math.hypot(p.x-u.lp[0],p.z-u.lp[2]);if(d>.004&&d<3){u.drl.forEach(m=>m.visible=true);DRLC.delete(c)}}u.lp=[p.x,p.y,p.z]});
 const ph=performance.now()/1000;BLC.forEach(g=>{if(!g.parent){BLC.delete(g);return}const k=ph*2.6%1,on=k<.18||(k>.32&&k<.5);g.userData.lamp.forEach(m=>m.visible=on)});      /* 闪灯：一秒多两下“闪-闪”，像常见的车灯闪烁模式 */
 requestAnimationFrame(drlTick)})();
(function tick(){const on=Math.sin(performance.now()/1000*9.4)>0;SIGC.forEach(c=>{if(!c.parent){SIGC.delete(c);return}c.userData.bl.forEach(m=>m.visible=on&&c.visible)});requestAnimationFrame(tick)})();
// ---------------- 行人：圆润一些的身体、脖子、关节 ----------------
const pmat={},PM=c=>pmat[c]||(pmat[c]=SM({color:c,roughness:.85}),pmat[c].userData.keep=true,pmat[c]);
// 行人：比例更像真人（头小一点、肩膀、腰），衣服有几种：长袖、短袖、外套、短裤、裙子；头发有短发、长发、马尾；胳膊稍微离开身体
window.ped=function(col){let g=new T.Group(),Rr=a=>a[Math.random()*a.length|0],sk=Rr([0xf1c9a0,0xe0b088,0xc58a5e,0x8d5a3b,0x6b4429]),hc=0,
  pc=Rr([0x2b3a55,0x3a3f48,0x5a4a38,0x1f2328,0x4a5a6e,0x6e6a60]),shc=Rr([0x15171b,0xf2f2f2,0x6b3a1e,0x3a3f48]),fem=Math.random()<.5,
  top=Rr(['long','long','tee','jacket']),bot='pants',hair=fem?Rr(['long','pony','short']):'short',
  jc=Rr([0x2c3e50,0x6b4f3a,0x3d5a40,0x1f2328,0x8a2c2c]),C2=col;
 hc=Rr([0x94651f,0x8a3418,0x4a2f1c,0x141416,0x6f7176]);if(sk===0x8d5a3b||sk===0x6b4429||sk===0xc58a5e&&hc===0x4a2f1c)hc=0x141416;      /* 头发颜色和肤色太接近时用黑发，免得远看像光头 */      /* 金色、灰白都稍微深一点：远看不会和皮肤混在一起像光头 */      /* 头发：金、红、棕、黑、灰／银，五种一样多 */
 const ad=(geo,m,x,y,z,p)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);(p||g).add(o);return o};
 // 腿：大腿（裤子／裙子下面是皮肤）＋小腿＋鞋；以胯为轴摆动
 const leg=x=>{const p=new T.Group();p.position.set(x,.86,0);const up=bot==='pants'?pc:sk,lo=bot==='pants'?pc:sk;
  const tr=bot==='skirt'?.062:.075;ad(new T.CylinderGeometry(tr,.056,.44,10),PM(up),0,-.22,0,p);ad(new T.SphereGeometry(tr,10,8),PM(up),0,0,0,p);
  ad(new T.CylinderGeometry(.06,.045,.4,10),PM(lo),0,-.63,0,p);ad(new T.SphereGeometry(.06,10,8),PM(lo),0,-.44,0,p);
  if(bot==='shorts'){ad(new T.CylinderGeometry(.085,.083,.26,10),PM(pc),0,-.12,0,p);ad(new T.SphereGeometry(.085,10,8),PM(pc),0,0,0,p)}      /* 短裤到大腿一半，下面露出膝盖和小腿 */
  const s=ad(new T.SphereGeometry(.07,10,8),PM(shc),0,-.84,.045,p);s.scale.set(.85,.55,1.65);g.add(p);return p};
 // 胳膊：上臂（袖子）＋前臂（短袖时是皮肤）＋手；稍微向外张开
 const arm=sx=>{const p=new T.Group();p.position.set(sx*.19,1.39,0);const q=new T.Group();q.rotation.z=sx*.09;p.add(q);const sl=top==='jacket'?jc:C2,fa=top==='tee'?sk:sl;
  ad(new T.SphereGeometry(.062,10,8),PM(sl),0,0,0,q);ad(new T.CylinderGeometry(.058,.05,.3,10),PM(sl),0,-.15,0,q);
  ad(new T.CylinderGeometry(.048,.04,.27,10),PM(fa),0,-.43,0,q);ad(new T.SphereGeometry(.049,10,8),PM(fa),0,-.3,0,q);
  if(top==='tee')ad(new T.CylinderGeometry(.064,.062,.12,10),PM(sl),0,-.08,0,q);
  ad(new T.SphereGeometry(.048,10,8),PM(sk),0,-.6,.005,q).scale.set(.8,1.15,.6);g.add(p);return p};
 g.userData={l:leg(bot==='skirt'?-.085:-.095),r:leg(bot==='skirt'?.085:.095),al:arm(-1),ar:arm(1)};
 // 身体：肩宽、收腰；外套是敞开的（中间露出里面的衣服）
 const tc=top==='jacket'?jc:C2,tor=new T.LatheGeometry([[0,.84],[.15,.85],[.165,.95],[.15,1.05],[.165,1.2],[.19,1.33],[.2,1.39],[.15,1.45],[.065,1.48],[0,1.48]].map(p=>new T.Vector2(p[0],p[1])),18);
 ad(tor,PM(tc),0,0,0).scale.set(1,1,.66);
 if(top==='jacket'){const f=ad(new T.BoxGeometry(.11,.5,.02),PM(C2),0,1.18,.122);ad(new T.BoxGeometry(.07,.05,.05),PM(jc),0,1.43,.08)}
 const hip=ad(new T.SphereGeometry(.16,14,8),PM(bot==='skirt'?C2:pc),0,.88,0);hip.scale.set(1.05,.45,.72);
 if(bot==='skirt'){const sk2=ad(new T.CylinderGeometry(.2,.3,.5,18,1,true),PM(Rr([0x2c3e50,0x8a2c2c,0x3a3f48,0x6b5b95])),0,.64,0);sk2.scale.set(1,1,1.05);sk2.material.side=T.DoubleSide;      /* 裙子上口比两条大腿宽：走路时腿不会从侧面穿出来 */}
 ad(new T.CylinderGeometry(.05,.055,.09,10),PM(sk),0,1.51,0);
 // 头：小一点、稍长；眼睛只是两个小点
 const hd=ad(new T.SphereGeometry(.122,16,12),PM(sk),0,1.635,.005);hd.scale.set(.92,1.12,1);
 [-.043,.043].forEach(x=>ad(new T.SphereGeometry(.012,6,5),PM(0x15171b),x,1.655,.11));
 [-1,1].forEach(sx=>ad(new T.SphereGeometry(.022,6,5),PM(sk),sx*.11,1.635,0).scale.set(.5,1,.8));      // 耳朵
 if(hair!=='bald'){const hr=ad(new T.SphereGeometry(.131,16,10,0,Math.PI*2,0,1.42),PM(hc),0,1.66,-.006);hr.scale.set(.95,1.1,1.04);
  ad(new T.SphereGeometry(.131,16,10,Math.PI,Math.PI,0,1.95),PM(hc),0,1.65,-.012).scale.set(.95,1.08,1.04)}
 else ad(new T.SphereGeometry(.126,14,8,Math.PI,Math.PI,1.1,.9),PM(hc),0,1.635,-.004).scale.set(.94,1.1,1.03);      // 光头的人后面一圈短发
 if(hair==='long'){const lh=ad(new T.CylinderGeometry(.115,.13,.3,14,1,true,Math.PI*.32,Math.PI*1.36),PM(hc),0,1.52,-.02);lh.material.side=T.DoubleSide;lh.scale.set(1,1,.85)}
 if(hair==='pony'){ad(new T.SphereGeometry(.045,10,8),PM(hc),0,1.67,-.135);ad(new T.CylinderGeometry(.035,.02,.2,8),PM(hc),0,1.56,-.15)}
 const bg=Math.random();
 if(bg<.4){const bp=ad(new T.BoxGeometry(.28,.36,.13),PM(Rr([0xc0392b,0x2c3e50,0x27ae60,0xe67e22,0x1f2328])),0,1.2,-.17);[-.1,.1].forEach(x=>ad(new T.BoxGeometry(.03,.32,.03),PM(0x15171b),x,1.22,-.1))}
 else if(bg<.6&&fem)ad(new T.BoxGeometry(.2,.16,.08),PM(Rr([0x5a3a22,0x1f2328,0xb08a5a])),.26,.92,.04);
 if(Math.random()<.55&&hair!=='long'){const hat=Rr([0x15171b,0x44474d,0x1c2b4a]);      /* 一半多的人戴帽子（鸭舌帽）：黑、灰、深蓝；帽檐大一点、帽顶有个小扣，一看就是帽子 */const hm=PM(hat);ad(new T.SphereGeometry(.138,16,10,0,Math.PI*2,0,1.35),hm,0,1.672,-.004).scale.set(1,1.12,1.02);const br=ad(new T.CylinderGeometry(.1,.1,.016,16,1,false,-Math.PI/2,Math.PI),hm,0,1.684,.105);br.scale.set(1.05,1,1.25);br.rotation.x=-.12;ad(new T.SphereGeometry(.016,8,6),hm,0,1.83,-.004);[-1,1].forEach(k=>ad(new T.BoxGeometry(.012,.004,.13),PM(0x2a2c30),k*.07,1.79,-.004))}
 g.traverse(o=>o.castShadow=true);scene.add(g);return g};
// ---------------- 地面质感：沥青、草地、人行道（按真实尺寸铺，不会拉伸） ----------------
function tex(c,m){const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=MAXA;t.userData={m};return t}
const grain=(x,w,h,amp,base)=>{const d=x.getImageData(0,0,w,h),a=d.data;for(let i=0;i<a.length;i+=4){const v=(Math.random()-.5)*amp;a[i]+=v;a[i+1]+=v;a[i+2]+=v}x.putImageData(d,0,0)};
const ASFT=tex(canv(512,512,(x,w,h)=>{x.fillStyle='#64666b';x.fillRect(0,0,w,h);      // 一格 7 米：比较新的沥青——细细的颗粒，只有很淡的深浅变化，没有裂缝
  for(let i=0;i<14;i++){const cx=rnd(0,w),cy=rnd(0,h),r=rnd(60,140),g=x.createRadialGradient(cx,cy,0,cx,cy,r),dk=Math.random()<.5;g.addColorStop(0,dk?'rgba(40,42,46,.06)':'rgba(140,142,146,.05)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r)}
  grain(x,w,h,22);for(let i=0;i<2200;i++){x.fillStyle=Math.random()<.5?'rgba(170,170,172,.3)':'rgba(30,30,32,.3)';x.fillRect(rnd(0,w),rnd(0,h),1.2,1.2)}}),7);
const RDT=tex(canv(512,512,(x,w,h)=>{x.fillStyle='#55585d';x.fillRect(0,0,w,h);grain(x,w,h,30);for(let i=0;i<4000;i++){x.fillStyle=Math.random()<.5?'rgba(170,170,172,.45)':'rgba(25,25,28,.5)';x.fillRect(rnd(0,w),rnd(0,h),1.5,1.5)}
  for(const cx of[128,384]){const g=x.createLinearGradient(cx-60,0,cx+60,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(25,25,28,.16)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-60,0,120,h)}}),7.4);      // 大路：车轮压出来的两道深色轨迹
const GRT=tex(canv(256,256,(x,w,h)=>{x.fillStyle='#7aa85a';x.fillRect(0,0,w,h);for(let i=0;i<30;i++){const cx=rnd(0,w),cy=rnd(0,h),r=rnd(20,70),g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,Math.random()<.5?'rgba(60,110,40,.25)':'rgba(150,170,80,.2)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r)}
  for(let i=0;i<6000;i++){const l=Math.random()<.5;x.strokeStyle=l?'rgba(170,205,120,.35)':'rgba(40,85,30,.35)';x.lineWidth=1;const px=rnd(0,w),py=rnd(0,h);x.beginPath();x.moveTo(px,py);x.lineTo(px+rnd(-1.5,1.5),py-rnd(2,5));x.stroke()}}),5);
const SWT=tex(canv(256,256,(x,w,h)=>{x.fillStyle='#d3d1ca';x.fillRect(0,0,w,h);grain(x,w,h,18);x.strokeStyle='rgba(120,118,112,.7)';x.lineWidth=2;x.strokeRect(1,1,w-2,h-2)}),1.5);      // 人行道：1.5 米一块水泥板
const CRT=tex(canv(128,128,(x,w,h)=>{x.fillStyle='#cfd0d2';x.fillRect(0,0,w,h);grain(x,w,h,22)}),1.2);
function worldUV(o,t){const ge=o.geometry,p=ge.attributes.position,n=p.count,uv=new Float32Array(n*2),v=new T.Vector3(),s=t.userData.m;o.updateMatrixWorld(true);
 for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);uv[i*2]=v.x/s;uv[i*2+1]=v.z/s}ge.setAttribute('uv',new T.BufferAttribute(uv,2))}
const swap=(mat,t,col)=>{if(!mat)return null;const m=new T.MeshLambertMaterial({color:col||0xffffff,map:t,side:mat.side});return m};      /* 地面用便宜的材质（看起来一样是哑光）：大片地面占满屏幕，手机上画起来快很多 */
function late(){
sun.intensity=1.0;sun.color.set(0xfff0d8);scene.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=.72});      // 阳光强一些、环境光弱一些：阴影更清楚（场景脚本里会改阳光，所以放在这里）
if(typeof LOT!=='undefined'){const MAP=new Map([[LOT.ASF,swap(LOT.ASF,ASFT)],[LOT.RD,swap(LOT.RD,RDT)],[LOT.GRS,swap(LOT.GRS,GRT)],[LOT.GRS2,swap(LOT.GRS2,GRT)],[LOT.SWK,swap(LOT.SWK,SWT)],[LOT.CRB,swap(LOT.CRB,CRT)]]);
 scene.traverse(o=>{if(o.isMesh&&MAP.has(o.material)){const nm=MAP.get(o.material);worldUV(o,nm.map);o.material=nm;o.receiveShadow=true}});
 // 停车场的补丁：深一点、边缘不那么硬
 if(LOT.PAT){LOT.PAT.color.set(0x5d5f63);LOT.PAT.transparent=true;LOT.PAT.opacity=.25}
 // 车位黄线：旧旧的油漆（有磨损）
 if(LOT.YEL){LOT.YEL.map=new T.CanvasTexture(canv(256,16,(x,w,h)=>{x.fillStyle='#e2bd45';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle='rgba(110,110,112,'+rnd(.15,.6)+')';x.fillRect(rnd(0,w),rnd(0,h),rnd(1,6),rnd(1,3))}}));LOT.YEL.color.set(0xffffff);LOT.YEL.needsUpdate=true}
 // 商铺的玻璃：能映出天空
 if(LOT.GLS){const g=SM({color:0x2c4256,metalness:.6,roughness:.08,envMap:ENV,envMapIntensity:1.2});scene.traverse(o=>{if(o.isMesh&&o.material===LOT.GLS)o.material=g})}}
// 其他场景的地面：按颜色和形状认出来（平平的、大块的、直接放在场景里的）——草地、沥青、人行道、路缘，换成同样的质感，原来的颜色深浅不变
{const DA=tex(canv(512,512,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){const cx=rnd(0,w),cy=rnd(0,h),r=rnd(60,140),g=x.createRadialGradient(cx,cy,0,cx,cy,r),dk=Math.random()<.5;g.addColorStop(0,dk?'rgba(40,40,40,.06)':'rgba(200,200,200,.05)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r)}
   grain(x,w,h,22);for(let i=0;i<2200;i++){x.fillStyle=Math.random()<.5?'rgba(215,215,215,.28)':'rgba(30,30,30,.28)';x.fillRect(rnd(0,w),rnd(0,h),1.2,1.2)}}),7),
  DG=tex(canv(256,256,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<30;i++){const cx=rnd(0,w),cy=rnd(0,h),r=rnd(20,70),g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,Math.random()<.5?'rgba(40,40,40,.2)':'rgba(220,220,220,.16)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r)}
   for(let i=0;i<6000;i++){const l=Math.random()<.5;x.strokeStyle=l?'rgba(220,230,200,.35)':'rgba(30,45,20,.35)';x.lineWidth=1;const px=rnd(0,w),py=rnd(0,h);x.beginPath();x.moveTo(px,py);x.lineTo(px+rnd(-1.5,1.5),py-rnd(2,5));x.stroke()}}),5),
  DS=tex(canv(256,256,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);grain(x,w,h,18);x.strokeStyle='rgba(60,60,60,.6)';x.lineWidth=2;x.strokeRect(1,1,w-2,h-2)}),1.5),
  DC=tex(canv(128,128,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);grain(x,w,h,22)}),1.2);
 const colOf=m=>{let r=m.color.r*255,g=m.color.g*255,b=m.color.b*255;const im=m.map&&m.map.image;if(im&&im.getContext){const d=im.getContext('2d').getImageData(0,0,24,24).data;let R=0,G=0,B=0,n=d.length/4;for(let i=0;i<d.length;i+=4){R+=d[i];G+=d[i+1];B+=d[i+2]}r*=R/n/255;g*=G/n/255;b*=B/n/255}return[r,g,b]};
 const kind=(m,bb)=>{const[r,g,b]=colOf(m),dx=bb.max.x-bb.min.x,dy=bb.max.y-bb.min.y,dz=bb.max.z-bb.min.z,L=Math.max(dx,dz),W=Math.min(dx,dz);
  if(L<1.5||dy>.35+.09*L)return null;if(g>r+12&&g>b+12)return'g';const mx=Math.max(r,g,b),mn=Math.min(r,g,b),lum=(r+g+b)/3;if(mx-mn>24)return null;
  if(lum<135)return'a';if(lum>=150)return W<.45?'c':'s';return null};
 const uses=new Map();scene.traverse(o=>{if(o.isMesh)uses.set(o.geometry,(uses.get(o.geometry)||0)+1)});
 const done=new Map(),bb=new T.Box3();
 scene.children.slice().forEach(o=>{if(!o.isMesh||!o.material||!o.material.isMeshLambertMaterial||o.material.transparent)return;bb.setFromObject(o);const k=kind(o.material,bb);if(!k)return;
  const key=o.material.uuid+k;let nm=done.get(key);if(!nm){const[r,g,b]=colOf(o.material),t={a:DA,g:DG,s:DS,c:DC}[k];nm=new T.MeshLambertMaterial({color:new T.Color(r/128,g/128,b/128),map:t,side:o.material.side});done.set(key,nm)}
  if(uses.get(o.geometry)>1)o.geometry=o.geometry.clone();worldUV(o,nm.map);o.material=nm;o.receiveShadow=true})}
// ---------------- 树：几团叶子组成的树冠（有棱角的低多边形风格），颜色深浅不一 ----------------
{const LV=[0x3d7f36,0x4a9140,0x5b9a3a,0x3f7a2f].map(c=>SM({color:c,roughness:.9}))      /* 圆润的树冠（不要棱角） */,TR=SM({color:0x6a4a30,roughness:.95});
 const trees=[];scene.traverse(o=>{if(!o.isMesh||o.geometry.type!=='SphereGeometry'||!o.parent||o.parent===scene||o.parent.parent!==scene)return;const r=o.geometry.parameters.radius,c=o.material.color;if(r<1.2||!(c.g>c.r+.05&&c.g>c.b+.05))return;trees.push(o)});      // 树冠：绿色的大球，在一个直接放在场景里的组里
 trees.forEach(o=>{const r=o.geometry.parameters.radius,p=o.parent,lm=LV[Math.random()*LV.length|0];o.geometry=new T.SphereGeometry(r*.88,16,12);o.material=lm;      /* 树冠总大小和原来差不多，不伸到路上 */
  for(let k=0;k<3;k++){const a=k/3*Math.PI*2+rnd(0,1),b=new T.Mesh(new T.SphereGeometry(r*rnd(.5,.6),14,10),LV[Math.random()*LV.length|0]);b.position.set(o.position.x+Math.cos(a)*r*.42,o.position.y+rnd(-.5,.4),o.position.z+Math.sin(a)*r*.42);b.castShadow=true;p.add(b)}
  const t=p.children[0];if(t&&t.isMesh&&t.geometry.type==='CylinderGeometry')t.material=TR})}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',late);else late();
// 场景里不会动的东西（路面、路缘、车位线、商铺、树、路灯杆……）也按位置分片合并（停车场场景打开 FREEZE_STATIC）：转头时画得少，不卡
window.freezeStatic=function(){const bins=new Map(),root=new T.Group();
 const ok=o=>o.isMesh&&o.material&&!Array.isArray(o.material)&&!o.material.transparent&&o.material.depthTest!==false&&o.visible;
 scene.children.slice().forEach(o=>{let ms=null;if(ok(o)&&o.renderOrder===0)ms=[o];else if(o.isGroup&&o.userData.st)ms=[];else return;
  o.updateMatrixWorld(true);const k=Math.round(o.position.x/32)+'_'+Math.round(o.position.z/32);if(!bins.has(k)){const g=new T.Group();root.add(g);bins.set(k,g)}const g=bins.get(k);
  if(ms.length){const w=o.matrixWorld.clone();g.add(o);w.decompose(o.position,o.quaternion,o.scale)}else{[...o.children].forEach(c=>{if(!c.isMesh)return;const w=c.matrixWorld.clone();g.add(c);w.decompose(c.position,c.quaternion,c.scale)});scene.remove(o)}});
 scene.add(root);bins.forEach(g=>{g.updateMatrixWorld(true);mergeGroup(g,new Set());g.children.forEach(m=>m.geometry&&m.geometry.computeBoundingSphere())})};
{const fz=()=>{if(window.FREEZE_STATIC)try{freezeStatic()}catch(e){}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fz);else fz()}      // 场景（地面、树）都建好以后再换质感
// ---------------- 方向盘：更圆润的皮质轮圈 ----------------
if(typeof wheel!=='undefined'){const LE=SM({color:0x1d2025,roughness:.55,metalness:0,envMap:ENV,envMapIntensity:.4});const rim=wheel.children[0];if(rim&&rim.geometry.type==='TorusGeometry'){rim.geometry=new T.TorusGeometry(.17,.032,16,64);rim.material=LE}}
})();
