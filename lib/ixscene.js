// ============================================================
// ixscene.js — 路口周边的景物（安省郊区干道路口的样子）
//   · 四条路两边：草地上的行道树；再往后一道木围栏，围栏后面是背对大路的独立屋（干道两边常见的“背街”布局）
//   · 两个路口角：一个加油站（雨棚、加油机、小便利店，不放真实品牌），一个小商铺（一排店面）
//   · 建筑都离路缘十几米以上，不挡左转时看对面车道和人行横道的视线
//   用法：页面先加载 houses.js，再调用 ixScenery({hwM,hwX})
// ============================================================
function ixScenery(o){const HM=o.hwM,HX=o.hwX,L1=o.len||175;
 const rnd=(a,b)=>a+Math.random()*(b-a);
 // ---------- 行道树（实例化：几十棵也只有几次绘制） ----------
 const TR=[];
 const along=(axis,s,d0,d1,off,step,fn)=>{for(let d=d0;d<d1;d+=step){const dd=d+rnd(-2,2);[-1,1].forEach(sz=>fn(axis==='z'?[s*off,sz*dd]:[sz*dd,s*off],sz))}};
 [-1,1].forEach(s=>{along('z',s,HX+18,L1,HM+8.2,11,(p)=>TR.push(p));along('x',s,HM+18,L1,HX+8.2,11,(p)=>TR.push(p))});
 {const n=TR.length,trunk=new T.InstancedMesh(new T.CylinderGeometry(.16,.24,2.4,6),M(0x5e4430),n),crown=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),M(0x3f7f37),n),m4=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();
  TR.forEach((p,i)=>{const sc=rnd(.85,1.25);m4.compose(new T.Vector3(p[0],1.2*sc,p[1]),q,new T.Vector3(sc,sc,sc));trunk.setMatrixAt(i,m4);
   const r=rnd(2,2.9)*sc;m4.compose(new T.Vector3(p[0]+rnd(-.3,.3),2.4*sc+r*.8,p[1]+rnd(-.3,.3)),q.setFromEuler(new T.Euler(0,rnd(0,6),0)),new T.Vector3(r,r*rnd(.85,1.05),r));crown.setMatrixAt(i,m4);
   crown.setColorAt(i,c.setHSL(rnd(.26,.31),rnd(.35,.5),rnd(.27,.36)));q.identity()});
  [trunk,crown].forEach(m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m)})}
 // ---------- 木围栏（每段 2.4 米一块板墙，柱子略高） ----------
 {const P=[];[-1,1].forEach(s=>{[-1,1].forEach(sz=>{for(let d=HX+40;d<L1;d+=2.4){P.push([s*(HM+13),sz*d,0]);P.push([sz*d,s*(HX+13),Math.PI/2])}})});
  const n=P.length,pan=new T.InstancedMesh(new T.BoxGeometry(.08,1.85,2.4),M(0x8a6b4c),n),post=new T.InstancedMesh(new T.BoxGeometry(.14,2.05,.14),M(0x6e5038),n),m4=new T.Matrix4(),q=new T.Quaternion(),one=new T.Vector3(1,1,1);
  P.forEach((p,i)=>{q.setFromEuler(new T.Euler(0,p[2],0));m4.compose(new T.Vector3(p[0],.95,p[1]),q,one);pan.setMatrixAt(i,m4);const dx=p[2]?1.2:0,dz=p[2]?0:1.2;m4.compose(new T.Vector3(p[0]+dx,1.02,p[1]+dz),q,one);post.setMatrixAt(i,m4)});
  [pan,post].forEach(m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m)})}
 // ---------- 围栏后面的独立屋：背对大路（前门朝里面的小区街） ----------
 if(typeof buildHouse==='function'){const put=(x,z,ry)=>{const h=buildHouse({});h.g.position.set(x,0,z);h.g.rotation.y=ry;scene.add(h.g)};
  [-1,1].forEach(s=>[-1,1].forEach(sz=>{for(let d=HX+56;d<L1-6;d+=rnd(17,20)){put(s*(HM+27),sz*d,s*Math.PI/2);}for(let d=HM+56;d<L1-6;d+=rnd(17,20)){put(sz*d,s*(HX+27),s>0?0:Math.PI)}}))}
 // ---------- 加油站（前方左角）：雨棚 + 四台加油机 + 小便利店 ----------
 {const g=new T.Group(),gx=1,gz=1;g.position.set(gx*(HM+30),0,gz*(HX+30));scene.add(g);
  const cn=mesh(new T.BoxGeometry(16,.9,11),M(0xeef0f2),0,5.4,0);g.add(cn);g.add(mesh(new T.BoxGeometry(16.1,.35,11.1),M(0x2f6fb0),0,4.95,0));
  [[-6,-4],[6,-4],[-6,4],[6,4]].forEach(p=>g.add(mesh(new T.BoxGeometry(.45,5,.45),M(0xd8dade),p[0],2.5,p[1])));
  [[-3,-2.2],[3,-2.2],[-3,2.2],[3,2.2]].forEach(p=>{g.add(mesh(new T.BoxGeometry(.9,1.7,.55),M(0xd9dde1),p[0],.85,p[1]));g.add(mesh(new T.BoxGeometry(1.6,.18,.9),M(0xa9adb3),p[0],.09,p[1]))});
  const st=new T.Group();st.position.set(0,0,-gz*14);g.add(st);st.add(mesh(new T.BoxGeometry(14,4,8),M(0xd8cdb8),0,2,0));st.add(mesh(new T.BoxGeometry(14.3,.6,8.3),M(0x2f6fb0),0,4.2,0));
  st.add(mesh(new T.BoxGeometry(10,2.2,.05),M(0x2b3a48),0,1.4,gz*4.03));
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});
  // 高高的价格牌（只有价格，没有品牌）
  const pc=document.createElement('canvas');pc.width=128;pc.height=192;{const x=pc.getContext('2d');x.fillStyle='#1d2a3a';x.fillRect(0,0,128,192);x.fillStyle='#ffd23a';x.font='bold 34px Arial';x.textAlign='center';x.fillText('GAS',64,40);x.fillStyle='#f2f2f2';x.font='bold 30px Arial';x.fillText('156.9',64,98);x.fillText('171.9',64,150)}
  const pole=new T.Group();pole.position.set(gx*(HM+14),0,gz*(HX+14));pole.rotation.y=Math.PI/4*(gx*gz>0?-1:1);scene.add(pole);pole.add(mesh(new T.BoxGeometry(.35,6,.35),M(0x8a9099),0,3,0));const pm=new T.MeshBasicMaterial({map:new T.CanvasTexture(pc)});[0,Math.PI].forEach(r=>{const f=mesh(new T.PlaneGeometry(1.6,2.4),pm,0,6.2,r?-.13:.13);f.rotation.y=r;pole.add(f)});pole.add(mesh(new T.BoxGeometry(1.7,2.5,.24),M(0x1d2a3a),0,6.2,0))}
 // ---------- 小商铺（后方右角）：一层的一排店面 ----------
 {const g=new T.Group(),sx=-1,sz=-1;g.position.set(sx*(HM+32),0,sz*(HX+32));g.rotation.y=Math.atan2(-sx,-sz);scene.add(g);      /* 店面朝着路口 */
  g.add(mesh(new T.BoxGeometry(34,5,12),M(0xcfc2a8),0,2.5,0));g.add(mesh(new T.BoxGeometry(34.4,.8,12.4),M(0x9a8f7c),0,5.2,0));
  const sc=['#b03a2e','#2e6b8a','#3c7a3c','#8a5a2e'];for(let i=0;i<4;i++){const x0=-12.75+i*8.5;g.add(mesh(new T.BoxGeometry(6.8,2.3,.06),M(0x2b3a48),x0,1.45,6.04));g.add(mesh(new T.BoxGeometry(7.6,.9,.12),M(parseInt(sc[i].slice(1),16)),x0,3.9,6.06))}
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}})}
}
