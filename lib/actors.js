// ============================================================
// actors.js — 汽车、行人、自行车、路径、警车、声音（所有项目共用）
// ============================================================
// 流线型车身（侧面轮廓挤出）＋玻璃顶＋侧窗＋灯带
const glassM=new T.MeshPhongMaterial({color:0x0d141c,shininess:160,specular:0xe8f4ff,transparent:true,opacity:.92,side:T.DoubleSide});
function ex(sh,w,b){const g=new T.ExtrudeGeometry(sh,{depth:w,bevelEnabled:b>0,bevelThickness:b,bevelSize:b*.5,bevelSegments:3,curveSegments:10});g.rotateY(-Math.PI/2);g.translate(w/2,0,0);return g}
const bodyS=new T.Shape();bodyS.moveTo(-2.1,.32);bodyS.lineTo(2,.32);bodyS.quadraticCurveTo(2.3,.34,2.3,.6);bodyS.quadraticCurveTo(2.28,.8,1.8,.88);
bodyS.quadraticCurveTo(1.3,.95,.9,1.1);bodyS.quadraticCurveTo(.5,1.42,.1,1.45);bodyS.quadraticCurveTo(-.7,1.46,-1.3,1.12);
bodyS.quadraticCurveTo(-1.8,.98,-2.15,.95);bodyS.quadraticCurveTo(-2.35,.9,-2.32,.6);bodyS.quadraticCurveTo(-2.3,.36,-2.1,.32);
const bez=(a,b,c,n,t0)=>Array.from({length:n+1},(_,i)=>{const t=t0+(1-t0)*i/n,u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]]});
function ribbon(pts,w,off){const pos=[],idx=[],n=pts.length;
 pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dz=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dz,dy),z=p[0]+dy/l*off,y=p[1]-dz/l*off;pos.push(-w/2,y,z,w/2,y,z)});
 for(let i=0;i<n-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
function gShape(p,y0){const s=new T.Shape();s.moveTo(p[0][0],p[0][1]);p.slice(1).forEach(q=>s.lineTo(q[0],q[1]));s.lineTo(p[p.length-1][0],y0);s.lineTo(p[0][0],y0);return s}
const winS=new T.Shape();winS.moveTo(.85,1.12);winS.quadraticCurveTo(.5,1.37,.1,1.4);winS.quadraticCurveTo(-.7,1.41,-1.2,1.15);winS.lineTo(.85,1.12);
const bodyG=ex(bodyS,1.7,.12),wsG=ribbon(bez([.9,1.1],[.5,1.42],[.1,1.45],14,0),1.56,.09),rwG=ribbon(bez([.1,1.45],[-.7,1.46],[-1.3,1.12],14,.5),1.5,.09),winG=new T.ShapeGeometry(winS,12);winG.rotateY(-Math.PI/2);
// 每一局结束清场时把车、行人等的几何体和材质从显存里释放掉（以前只从场景里拿掉，显存越占越多，手机上玩几局就会卡死）
const KEEPR=new Set([glassM,bodyG,wsG,rwG,winG]);
function freeObj(o){if(!o||!o.traverse)return;o.traverse(n=>{const g=n.geometry;if(g&&!KEEPR.has(g)&&!g.userData.keep)g.dispose();const ms=Array.isArray(n.material)?n.material:n.material?[n.material]:[];ms.forEach(m=>{if(!KEEPR.has(m)&&!m.userData.keep)m.dispose()})})}

function car(col){const g=new T.Group();
 const b=new T.Mesh(bodyG,new T.MeshPhongMaterial({color:col,shininess:70,specular:0x555555}));b.castShadow=true;g.add(b);
 g.add(mesh(wsG,glassM,0,0,0),mesh(rwG,glassM,0,0,0));
 [-1,1].forEach(sx=>{g.add(mesh(winG,glassM,sx*.99,0,0));
  const pm=new T.MeshPhongMaterial({color:col,shininess:70});g.add(mesh(new T.BoxGeometry(.18,.13,.11),pm,sx*1.0,1.03,.9),mesh(new T.BoxGeometry(.15,.09,.03),glassM,sx*1.0,1.03,.84),mesh(new T.BoxGeometry(.1,.05,.1),pm,sx*.94,.98,.92));      // 后视镜：外沿约 ±1.09 米（含后视镜总宽约 2.2 米）
  [[1.4],[-1.4]].forEach(zw=>{const w=mesh(new T.CylinderGeometry(.36,.36,.24,16),M(0x15171b),sx*.8,.36,zw[0]);w.rotation.z=Math.PI/2;g.add(w);      // 轮胎在车身里面（轮距约 1.6 米），不再伸出车身
   const h=mesh(new T.CylinderGeometry(.2,.2,.04,12),M(0xc9ced6),sx*.93,.36,zw[0]);h.rotation.z=Math.PI/2;g.add(h)})});
 g.add(mesh(new T.BoxGeometry(1.7,.14,4.3),M(0x15171b),0,.3,0));
 [-1,1].forEach(sx=>g.add(mesh(new T.BoxGeometry(.38,.13,.05),BM(0xfffbe0),sx*.62,.74,2.33)));      // 两个车头灯（平行停车时左镜里要能看到“两个车头灯”）
 g.add(mesh(new T.BoxGeometry(1.45,.07,.05),BM(0xff3030),0,.86,-2.36));
 const bl=[];[[.88,2.2],[.88,-2.2]].forEach(a=>{const m=mesh(new T.BoxGeometry(.5,.3,.14),new T.MeshBasicMaterial({color:0xff8a00}),a[0],.74,a[1]);m.visible=false;g.add(m);bl.push(m);
  const h=mesh(new T.BoxGeometry(1.1,.7,.08),new T.MeshBasicMaterial({color:0xffc040,transparent:true,opacity:.85}),a[0],.74,a[1]+(a[1]>0?.1:-.1));h.visible=false;g.add(h);bl.push(h)});
 g.userData.bl=bl;
 g.position.set(0,-80,0);      // 还没摆到路上的车先放在地底下（不会在路口中间闪一下）
 scene.add(g);return g}
function ped(col){const g=new T.Group(),R=a=>a[Math.random()*a.length|0],sk=R([0xf1c9a0,0xe0b088,0xc58a5e,0x8d5a3b,0x6b4429]),hc=R([0x1b1b1f,0x3a2a1c,0x7a4a24,0xd8b04a,0x8a8a8a]),pc=R([0x2b3a55,0x3a3f48,0x5a4a38,0x1f2328,0x4a5a6e]),sh=R([0x15171b,0xf2f2f2,0x6b3a1e]);
 const limb=(x,y,r,l,c,hand)=>{const p=new T.Group();p.position.set(x,y,0);p.add(mesh(new T.CylinderGeometry(r,r*.85,l,8),M(c),0,-l/2,0));
  if(hand)p.add(mesh(new T.SphereGeometry(r*.95,8,6),M(sk),0,-l-.02,0));      // 手
  else p.add(mesh(new T.BoxGeometry(.13,.08,.27),M(sh),0,-l-.02,.05));        // 鞋：鞋头朝前
  g.add(p);return p};
 g.userData={l:limb(-.11,.8,.09,.8,pc),r:limb(.11,.8,.09,.8,pc),al:limb(-.3,1.42,.07,.62,col,1),ar:limb(.3,1.42,.07,.62,col,1)};
 g.add(mesh(new T.CylinderGeometry(.23,.2,.66,10),M(col),0,1.12,0),mesh(new T.SphereGeometry(.17,12,10),M(sk),0,1.6,0));
 // 脸：眼睛和鼻子在前（+Z），后脑是头发
 [-.06,.06].forEach(x=>g.add(mesh(new T.SphereGeometry(.02,6,5),M(0x15171b),x,1.62,.155)));
 g.add(mesh(new T.BoxGeometry(.03,.04,.04),M(sk),0,1.58,.17));
 g.add(mesh(new T.SphereGeometry(.18,12,8,0,6.3,0,1.2),M(hc),0,1.625,-.01));
 g.add(mesh(new T.SphereGeometry(.18,12,8,Math.PI,Math.PI,0,2.05),M(hc),0,1.62,-.01));
 // 衣服前后：前胸一道拉链线，后背一个书包或斜挎包（约一半的人）
 g.add(mesh(new T.BoxGeometry(.025,.5,.01),M(0xe8e8e8),0,1.12,.215));
 const bg=Math.random();
 if(bg<.5){g.add(mesh(new T.BoxGeometry(.36,.42,.16),M(R([0xc0392b,0x2c3e50,0x27ae60,0xe67e22])),0,1.2,-.27));[-.14,.14].forEach(x=>g.add(mesh(new T.BoxGeometry(.04,.4,.03),M(0x15171b),x,1.18,-.19)))}
 else if(bg<.7)g.add(mesh(new T.BoxGeometry(.22,.18,.1),M(0x5a3a22),.27,.85,.05));
 // 帽子（约三成）：帽檐朝前，一眼看出朝向
 if(Math.random()<.3){const hat=R([0xc0392b,0x2c3e50,0x15171b,0xe8e8e8]);g.add(mesh(new T.SphereGeometry(.19,12,8,0,6.3,0,1.35),M(hat),0,1.64,-.005),mesh(new T.BoxGeometry(.22,.02,.13),M(hat),0,1.63,.2))}
 g.traverse(o=>o.castShadow=true);scene.add(g);return g}
function bar(a,b,r,c){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),m=mesh(new T.CylinderGeometry(r,r,d.length(),6),M(c),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
function cyclist(col){const g=new T.Group(),r=ped(col);scene.remove(r);const TH=.65,HPY=.98,HPZ=-.3,HIP=r.userData.l.position.y,HX=Math.abs(r.userData.l.position.x),SHX=Math.abs(r.userData.al.position.x),SHY=r.userData.al.position.y;r.rotation.x=TH;r.position.set(0,HPY-HIP*Math.cos(TH),HPZ-HIP*Math.sin(TH));g.add(r);      /* 屁股坐在车座上（车座在 y .94、z -.3），上身前倾约 37°；臀部、肩膀的位置从人物模型读 */
 const wh=[];[-.55,.55].forEach(z=>{const w=new T.Group();w.position.set(0,.38,z);const t=mesh(new T.TorusGeometry(.36,.045,8,20),M(0x15171b),0,0,0);t.rotation.y=Math.PI/2;w.add(t);
  [0,Math.PI/2].forEach(a=>{const s=mesh(new T.BoxGeometry(.02,.7,.02),M(0x9aa0aa),0,0,0);s.rotation.x=a;w.add(s)});g.add(w);wh.push(w)});
 [[[0,.38,-.55],[0,.9,-.25]],[[0,.9,-.25],[0,.38,0]],[[0,.38,0],[0,.38,-.55]],[[0,.9,-.25],[0,.88,.38]],[[0,.38,0],[0,.88,.38]],[[0,.88,.38],[0,.38,.55]]].forEach(a=>g.add(bar(a[0],a[1],.03,0xe74c3c)));
 const hb=mesh(new T.CylinderGeometry(.025,.025,.5,6),M(0x15171b),0,.95,.4);hb.rotation.z=Math.PI/2;g.add(hb);
 g.add(mesh(new T.BoxGeometry(.14,.04,.26),M(0x15171b),0,.94,-.3));
 // 手臂：上臂、前臂两段，手肘自然弯一点（往外、往下），双手握在车把两头（车把 y .95、z .4，两端各 0.25 米）
 const al0=r.userData.al,ams=[];al0.traverse(o=>{if(o.isMesh)ams.push(o.material)});const slM=ams[1]||ams[0],faM=ams[2]||slM,skM=ams[ams.length-1];
 const AR=[-1,1].map(sx=>{const ua=new T.Mesh(new T.CylinderGeometry(1,1,1,8),slM),fa=new T.Mesh(new T.CylinderGeometry(1,1,1,8),faM),eb=new T.Mesh(new T.SphereGeometry(.05,8,6),faM),hd=new T.Mesh(new T.SphereGeometry(.05,8,6),skM);ua.userData.rr=.056;fa.userData.rr=.046;g.add(ua,fa,eb,hd);return{sx,ua,fa,eb,hd,o:sx<0?al0:r.userData.ar}});
 // 腿：大腿、小腿两段，膝盖自然弯，脚踩在脚踏上，跟着车轮蹬（停车时腿也停）
 const lg0=r.userData.l,lms=[];lg0.traverse(o=>{if(o.isMesh)lms.push(o.material)});const pcM=lms[0],loM=lms[2]||pcM,shM=lms[lms.length-1];r.userData.l.visible=false;r.userData.r.visible=false;
 const CY=new T.CylinderGeometry(1,1,1,8),up=new T.Vector3(0,1,0),seg=(m,a,b)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.quaternion.setFromUnitVectors(up,d.normalize());m.scale.set(m.userData.rr,L,m.userData.rr)};
 const LG=[-1,1].map(sx=>{const th=new T.Mesh(CY,pcM),sh=new T.Mesh(CY,loM),kn=new T.Mesh(new T.SphereGeometry(.06,8,6),loM),ft=new T.Mesh(new T.BoxGeometry(.1,.06,.22),shM);th.userData.rr=.07;sh.userData.rr=.055;g.add(th,sh,kn,ft);return{sx,th,sh,kn,ft}});
 const L1=.44,L2=.44,HY=HPY,HZ=HPZ;
 {const UA=.3,FA=.3;AR.forEach(q=>{const sh=[q.sx*SHX,r.position.y+SHY*Math.cos(TH),r.position.z+SHY*Math.sin(TH)],hn=[q.sx*.22,.97,.38],ax=new T.Vector3(hn[0]-sh[0],hn[1]-sh[1],hn[2]-sh[2]),d=Math.min(UA+FA-.01,ax.length());ax.normalize();
  const pl=new T.Vector3(q.sx,-.6,-.25);pl.addScaledVector(ax,-pl.dot(ax)).normalize();const a=(UA*UA+d*d-FA*FA)/(2*d),h=Math.sqrt(Math.max(0,UA*UA-a*a)),el=[sh[0]+ax.x*a+pl.x*h,sh[1]+ax.y*a+pl.y*h,sh[2]+ax.z*a+pl.z*h];
  q.sh=sh;q.el=el;q.hn=hn})}
 const armPose=()=>AR.forEach(q=>{const sig=Math.abs(q.o.rotation.z)>1;q.o.visible=sig;[q.ua,q.fa,q.eb,q.hd].forEach(m=>m.visible=!sig);if(sig)return;seg(q.ua,q.sh,q.el);seg(q.fa,q.el,q.hn);q.eb.position.set(...q.el);q.hd.position.set(q.hn[0],q.hn[1],q.hn[2])});      // 场景让骑车人伸手示意转弯时，改用原来那只伸直的手臂
 const pose=()=>{const a=-wh[0].rotation.x*.45;LG.forEach((q,i)=>{const ca=a+i*Math.PI,hp=[q.sx*HX,HY,HZ],pd=[q.sx*.13,.38-.17*Math.cos(ca),.17*Math.sin(ca)];
   const du=pd[2]-hp[2],dw=pd[1]-hp[1],d=Math.min(L1+L2-.01,Math.hypot(du,dw)),al=Math.acos(Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d)))),u0=du/Math.hypot(du,dw),w0=dw/Math.hypot(du,dw),
    ku=u0*Math.cos(al)-w0*Math.sin(al),kw=u0*Math.sin(al)+w0*Math.cos(al),kn=[q.sx*.12,hp[1]+L1*kw,hp[2]+L1*ku];
   seg(q.th,hp,kn);seg(q.sh,kn,pd);q.kn.position.set(...kn);q.ft.position.set(pd[0],pd[1]+.02,pd[2]+.03)})};
 // 头盔：骑车人都戴（摘掉鸭舌帽）。外壳罩住头顶和后脑、前面一小块帽檐、顶上两道通风槽、两根下巴系带
 r.children.forEach(o=>{if(o.isMesh&&o.position.y>=1.668)o.visible=false});
 {const hc=[0xe74c3c,0xf1c40f,0xf2f2f2,0x2ecc71,0x3498db,0x15171b,0xe67e22][Math.random()*7|0],hm=M(hc),dk=M(0x2a2c30);
  const sh=mesh(new T.SphereGeometry(.152,18,10,0,Math.PI*2,0,1.45),hm,0,1.665,-.012);sh.scale.set(1,1.02,1.2);r.add(sh);
  const vz=mesh(new T.BoxGeometry(.17,.012,.06),dk,0,1.7,.18);vz.rotation.x=-.28;r.add(vz);
  [-.045,.045].forEach(x=>{const v=mesh(new T.BoxGeometry(.02,.008,.1),dk,x,1.806,-.012);r.add(v)});
  [-1,1].forEach(k=>{const st=mesh(new T.BoxGeometry(.008,.11,.008),dk,k*.105,1.6,.03);st.rotation.z=k*.25;r.add(st)})}
 al0.visible=false;r.userData.ar.visible=false;armPose();pose();LG[0].th.onBeforeRender=()=>{pose();armPose()};      // 每次画之前按车轮转到哪里摆好腿
 g.userData=Object.assign({},r.userData,{wh});g.traverse(o=>o.castShadow=true);scene.add(g);if(window.bikeLamp)bikeLamp(g);      /* 车把上的白色闪灯：所有自行车都有，镜子里远远也能看到 */return g}
// ---------- 摩托车（街车）：骑手戴全盔、上身前倾，双手握把、脚踩脚踏；车头灯白天也亮（加拿大摩托车大灯常亮） ----------
function motorcycle(col){const g=new T.Group(),bk=new T.Group(),rd=new T.Group();g.add(bk,rd);const pm=M(col),dk=M(0x1b1d21),gy=M(0x6d737b),ch=M(0xb8bec6),add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);if(rx||ry||rz)o.rotation.set(rx||0,ry||0,rz||0);bk.add(o);return o};      // bk：车；rd：骑手（相撞时分开）
 const wh=[.72,-.72].map(z=>{const w=new T.Group();w.position.set(0,.31,z);const t=new T.Mesh(new T.CylinderGeometry(.31,.31,.13,18),dk);t.rotation.z=Math.PI/2;w.add(t);const h=new T.Mesh(new T.CylinderGeometry(.2,.2,.14,14),gy);h.rotation.z=Math.PI/2;w.add(h);
  [0,1,2].forEach(k=>{const sp=new T.Mesh(new T.BoxGeometry(.03,.36,.05),ch);sp.rotation.x=k*Math.PI/3;w.add(sp)});bk.add(w);return w});
 add(new T.BoxGeometry(.3,.34,.52),gy,0,.46,.02);                                   // 发动机
 add(new T.BoxGeometry(.36,.24,.5),pm,0,.82,.2,-.12);                               // 油箱
 add(new T.BoxGeometry(.3,.1,.56),dk,0,.84,-.26);                                    // 座
 add(new T.BoxGeometry(.24,.12,.38),pm,0,.9,-.6,.22);                               // 尾段
 add(new T.BoxGeometry(.4,.06,.5),dk,0,.62,-.62,-.1);                               // 后挡泥板
 add(new T.BoxGeometry(.14,.05,.03),M(0xc0161a),0,.94,-.8);                          // 尾灯
 add(new T.CylinderGeometry(.04,.04,.6,8),ch,.17,.42,-.42,Math.PI/2-.12);          // 排气管
 [-.09,.09].forEach(x=>add(new T.CylinderGeometry(.03,.03,.8,8),ch,x,.66,.64,-.38)); // 前叉
 add(new T.BoxGeometry(.3,.03,.3),pm,0,.68,.74,-.2);                                // 前挡泥板
 add(new T.CylinderGeometry(.02,.02,.72,8),dk,0,1.05,.48,0,0,Math.PI/2);           // 车把
 const hl=add(new T.CylinderGeometry(.1,.11,.12,16),dk,0,.96,.68,Math.PI/2);        // 车头灯
 const lens=add(new T.CircleGeometry(.085,16),new T.MeshBasicMaterial({color:0xffffff}),0,.96,.745);
 if(typeof HALOG==='function'&&typeof DRLH==='function'){const h=add(HALOG(),DRLH(),0,.96,.76);h.scale.set(.7,.7,1);h.renderOrder=.35}
 // 骑手：从人物模型借身体和头，四肢换成两段
 const r=ped(col===0x1b1d21?0x2b2f36:0x22252b);scene.remove(r);const TH=.55,HP=[0,.9,-.28],HIP=r.userData.l.position.y,SHX=Math.abs(r.userData.al.position.x),SHY=r.userData.al.position.y;
 r.rotation.x=TH;r.position.set(0,HP[1]-HIP*Math.cos(TH),HP[2]-HIP*Math.sin(TH));rd.add(r);
 r.children.forEach(o=>{if(o.isMesh&&o.position.y>=1.6)o.visible=false});r.userData.l.visible=r.userData.r.visible=r.userData.al.visible=r.userData.ar.visible=false;
 {const hm=M([0x15171b,0xf2f2f2,0xc0161a,0x2e6fd6][Math.random()*4|0]),sh=new T.Mesh(new T.SphereGeometry(.165,18,12),hm);sh.position.set(0,1.64,0);sh.scale.set(1,1.04,1.12);r.add(sh);      // 全盔
  const vz=new T.Mesh(new T.SphereGeometry(.168,16,8,Math.PI/2-.9,1.8,1.05,.6),M(0x0e1014));vz.position.set(0,1.64,.005);vz.scale.set(1,1.04,1.12);vz.rotation.y=0;r.add(vz)}       // 深色护目镜
 const up=new T.Vector3(0,1,0),seg=(m,a,b)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.quaternion.setFromUnitVectors(up,d.normalize());m.scale.set(m.userData.rr,L,m.userData.rr)};
 const two=(a,b,L1,L2,pole,m1,m2,r1,r2)=>{const ax=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),d=Math.min(L1+L2-.01,ax.length());ax.normalize();const pl=new T.Vector3(...pole);pl.addScaledVector(ax,-pl.dot(ax)).normalize();
  const k=(L1*L1+d*d-L2*L2)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-k*k)),e=[a[0]+ax.x*k+pl.x*h,a[1]+ax.y*k+pl.y*h,a[2]+ax.z*k+pl.z*h];const CY=new T.CylinderGeometry(1,1,1,8);
  const u=new T.Mesh(CY,m1),f=new T.Mesh(CY,m2),j=new T.Mesh(new T.SphereGeometry(r2*1.05,8,6),m2);u.userData.rr=r1;f.userData.rr=r2;seg(u,a,e);seg(f,e,b);j.position.set(...e);rd.add(u,f,j);return e};
 const jm=M(0x22252b),gl=M(0x15171b),bt=M(0x111214);
 [-1,1].forEach(sx=>{const sh=[sx*SHX,r.position.y+SHY*Math.cos(TH),r.position.z+SHY*Math.sin(TH)],hn=[sx*.32,1.05,.46];two(sh,hn,.3,.31,[sx,-.6,-.3],jm,jm,.06,.05);const hd=new T.Mesh(new T.SphereGeometry(.055,8,6),gl);hd.position.set(...hn);rd.add(hd);
  const hp=[sx*.1,HP[1],HP[2]],ft=[sx*.2,.42,-.12];two(hp,ft,.44,.44,[0,.3,1],jm,jm,.075,.06);const b=new T.Mesh(new T.BoxGeometry(.11,.1,.24),bt);b.position.set(ft[0],ft[1]-.02,ft[2]+.06);rd.add(b)});
 g.userData={wh,mc:1,bike:bk,rider:rd};g.traverse(o=>o.castShadow=true);lens.castShadow=false;scene.add(g);return g}
function path(p){const L=[0];for(let i=1;i<p.length;i++)L[i]=L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);const n=L[L.length-1];
 const pos=u=>{u=((u%n)+n)%n;let i=1;while(L[i]<u)i++;const a=p[i-1],b=p[i],t=(u-L[i-1])/(L[i]-L[i-1]||1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1])]};
 const f=u=>{const c=pos(u);if(n<10)return c;const w=((u%n)+n)%n,a=pos(Math.max(0,w-.8)),b=pos(Math.min(n-1e-6,w+.8));return[c[0],c[1],Math.atan2(b[0]-a[0],b[1]-a[1])]};f.len=n;return f}      // f.len：路线总长
const arc=(f,n)=>Array.from({length:n+1},(_,i)=>f(i/n));
// ===== 第 6 关：警车（从左边横向道路直行通过路口，鸣警笛）=====
const PPOL=path([[-400,-6.25],[430,-6.25]]);   // 从左边马路的右侧车道（靠你这边）直行过来，这条车道上没有等红灯的车
const POLT=cv(512,96,(x,w,h)=>{x.fillStyle='#ffd21a';x.fillRect(0,6,w,7);x.fillRect(0,h-13,w,7);x.font='italic 900 62px Arial,Helvetica,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('POLICE',w/2,h/2+2)});
// 警车：kind 'L' 从左边横向直行（开局就鸣笛）；'Lw' 同上但在你等待时才出现；'O' 对面驶来、鸣笛左转进你要转入的路
const POPP=path([[-2.75,400],[-2.75,5],...Array.from({length:24},(_,i)=>{const f=(i+1)/24*Math.PI/2;return[-2.75+9*(1-Math.cos(f)),5-7.75*Math.sin(f)]}),[430,-2.75]]);
function makePolice(kind,far){const c=car(0x101114);live.push(c);const L=polDeco(c),k=kind||'L',c2=car(0x101114);live.push(c2);const L2=polDeco(c2);   // 两辆警车一前一后，相隔约 16 米
 const u0=far?170:k==='L'?385-16*(6.6+(Math.random()-.5)*1.2):k==='Lw'?385-16*4.8:336;      /* far：从 230 米外开过来（远处车快，离路口 100 米内放慢）；到路口附近才开警笛 */
 return{car:c,rd:L.rd,bu:L.bu,tail:{car:c2,rd:L2.rd,bu:L2.bu},gap:16,t0:typeof R!=='undefined'&&R?R.t:0,u:u0,far:!!far,v:far?25:k==='O'?13:16,vmax:k==='O'?13:16,pp:k==='O'?POPP:PPOL,passX:k==='O'?10:2,kind:k,chase:false}}
function polDeco(c){const bar=mesh(new T.BoxGeometry(1.2,.12,.32),M(0x22252b),0,1.52,-.2);c.add(bar);
 const rd=mesh(new T.BoxGeometry(.5,.16,.3),BM(0xff2020),.32,1.62,-.2),bu=mesh(new T.BoxGeometry(.5,.16,.3),BM(0x2060ff),-.32,1.62,-.2);c.add(rd,bu);
  [1,-1].forEach(sx=>{const t=mesh(new T.PlaneGeometry(3.2,.6),new T.MeshBasicMaterial({map:POLT,transparent:true,side:T.DoubleSide}),sx*1.0,.66,-.1);t.rotation.y=sx*Math.PI/2;c.add(t)});   // 车身两侧黄色斜体 POLICE
 {const t=mesh(new T.PlaneGeometry(1.3,.25),new T.MeshBasicMaterial({map:POLT,transparent:true}),0,.98,-2.37);t.rotation.y=Math.PI;c.add(t)}                     // 车尾
 return{rd,bu}}
let CRU=null;      // 普通巡逻警车（不闪灯、不鸣笛），常在对面车流里出现
let SIR=null;
function sirenOn(){try{getAC();const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=1800;g.gain.value=0;o.connect(f);f.connect(g);g.connect(AC.destination);o.start();SIR={o,g,f}}catch(e){}}
function sirenOff(){if(SIR){try{SIR.o.stop()}catch(e){}SIR=null}}
const polToX=P=>{const q=P.pp(P.u);return P.kind==='O'?q[1]:-q[0]};      // 警车离路口还有多远（过了路口是负数）
const polVt=(P,vt)=>P.far&&polToX(P)>100?Math.max(vt,vt+(25-vt)*Math.min(1,(polToX(P)-100)/60)):vt;      // 远处开得快，离路口 160→100 米慢慢降到正常速度
const polPassed=P=>P.pp(P.u-P.gap)[0]>myPath(R.u)[0]+4;     // 后面那辆警车的车头也开到你前面 4 米以外，才算都过去了
const polHold=()=>R.pol&&!polPassed(R.pol);
// 两辆车的车身（有朝向的长方形）是否重叠：b=[x,z,朝向,半长,半宽]
function obbHit(a,b){const A=[[Math.sin(a[2]),Math.cos(a[2])],[Math.cos(a[2]),-Math.sin(a[2])]],B=[[Math.sin(b[2]),Math.cos(b[2])],[Math.cos(b[2]),-Math.sin(b[2])]],dx=b[0]-a[0],dz=b[1]-a[1];
 for(const n of [...A,...B]){const r=(X,h,w)=>h*Math.abs(n[0]*X[0][0]+n[1]*X[0][1])+w*Math.abs(n[0]*X[1][0]+n[1]*X[1][1]);if(Math.abs(dx*n[0]+dz*n[1])>r(A,a[3],a[4])+r(B,b[3],b[4]))return false}return true}
// 碰撞的声音
function crashSnd(){try{const a=getAC(),n=a.sampleRate*.7|0,bf=a.createBuffer(1,n,a.sampleRate),d=bf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.5)*(i<n*.05?1:.6);
 const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=1800;g.gain.value=.7;s.buffer=bf;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}catch(e){}}
function honk(){try{const a=getAC(),t=a.currentTime,f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.value=1800;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.09,t+.02);g.gain.setValueAtTime(.09,t+.5);g.gain.exponentialRampToValueAtTime(.0001,t+.6);f.connect(g);g.connect(a.destination);[370,465].forEach(fr=>{const o=a.createOscillator();o.type='sawtooth';o.frequency.value=fr;o.connect(f);o.start(t);o.stop(t+.62)})}catch(e){}}      /* 汽车喇叭：两个音叠在一起（像真车的“叭——”），不再是单调的“嘟” */
let AC=null,NB=null;
// 声音全部用同一个 AudioContext（模拟考试时用首页那个）：iPhone 上每新建一个声音环境，正在读的考官指令会被打断
function playSess(){try{const n=navigator.audioSession;if(n&&n.type!=='playback')n.type='playback'}catch(e){}try{const n=window.parent.navigator.audioSession;if(n&&n.type!=='playback')n.type='playback'}catch(e){}}      /* iPhone：把网页声音设成“播放”类（和视频一样），侧边静音键打开、或者朗读过一句之后，转向灯、警笛声也不会被静掉 */
playSess();
function newAC(){const A=new(window.AudioContext||window.webkitAudioContext)();NB=null;try{if(window.parent===window)window.MKAC=A}catch(e){}return A}
function getAC(){playSess();if(!AC){try{if(window.parent!==window&&window.parent.MKAC)AC=window.parent.MKAC}catch(e){}if(!AC)AC=newAC()}
 const now=performance.now();
 if(AC.state==='closed'){AC=newAC()}
 else if(AC.state==='running'){const w=AC._w;if(w&&now-w.p>1500&&AC.currentTime-w.c<.05){try{AC.close()}catch(e){}AC=newAC()}else AC._w={p:now,c:AC.currentTime};AC._sT=0}      /* 声音时钟卡住（iPhone 偶尔会这样，转向灯就没声了）：换一个新的声音环境 */
 else{if(!AC._sT)AC._sT=now;else if(now-AC._sT>4000){try{AC.close()}catch(e){}AC=newAC();AC._sT=now}}      /* 挂起超过 4 秒还恢复不了：也换一个新的（点一下屏幕就会恢复） */
 try{if(AC.state!=='running')AC.resume()}catch(e){}return AC}
// iPhone：读完考官的话以后，声音环境可能被挂起（interrupted）；每次点屏幕都把它恢复，转向灯、警笛、喇叭才有声音
['touchstart','touchend','pointerdown','click','keydown'].forEach(e=>addEventListener(e,()=>{playSess();try{if(AC&&AC.state!=='running')AC.resume()}catch(_){}},true));
function tick(on){try{getAC();const a=AC,t=a.currentTime;
  if(!NB){NB=a.createBuffer(1,2205,44100);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/160)}
  const s=a.createBufferSource(),f=a.createBiquadFilter(),n=a.createGain();s.buffer=NB;f.type='bandpass';f.frequency.value=on?2300:1700;f.Q.value=2.2;n.gain.value=on?1.6:1.2;s.connect(f);f.connect(n);n.connect(a.destination);s.start(t);
  const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=on?520:420;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.02);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.03)}catch(e){}}
