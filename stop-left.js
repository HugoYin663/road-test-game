// ============================================================
// stop-left.js — 项目：小区停牌路口左转（单面停牌：你和对面有 STOP，横路不停）
// ============================================================
// 加拿大小区的样子：路面 8.5 米宽、不画线，路缘、草地隔离带、人行道、前院草坪、独栋房子、车道、行道树
// 路线坐标 (x,z)：x 向东为正，z 向北为正；画到场景里是 (-x, y, z)。你往北开（x=2.1 车道），到路口左转往西（z=+2.0 车道）
// 你这条路在路口前有人行横道（没有停车线）：停在人行横道前
const RW=4.25,RC=6,SW0=RW+2.25,SW1=RW+3.75;      // 路面半宽、路口转角半径、人行道内外边
const XL=2.1,ZE=-2.0,ZEp=-1.3,ZWB=2.0;      // 你的车道；横路往东车道（有路边停车时往中间让）；往西车道（你要转进去的）
const CW0=-8.4,CW1=-6.1;      // 人行横道（你这条路）：z 从 CW0 到 CW1。车头停在 CW0 前面
const FR=2.3;      // 车中心到车头
// 四面停牌（页面里写 var ALLWAY=1）：四个方向都有 STOP（下面加 ALL WAY 小牌），你右转；先停稳的先走——这一局对面左转的车比你先到，要让它先转
const AW4=typeof ALLWAY!=='undefined'&&!!ALLWAY;
// 没有停牌的左转（网址 var=nostop）：你这条路不停，横路两边有 STOP（它们让你）。你要让对面的直行车，空档够就转，不用停车
const GSTD=()=>{if(window.MOCK)return MOCK.level==='g';if(window.LIC)return LIC==='g';try{const q=new URLSearchParams(location.search).get('lic');if(q)return q==='g';return localStorage.getItem('rt_lic')==='g'}catch(e){return false}};
const GLT=()=>!AW4&&GSTD();      // G 牌停牌左转：左边“左侧观察”，右边“中镜”“右侧观察”（和绿灯左转一样）
const NOSTOP=!AW4&&/[?&]var=nostop/.test(typeof location!=='undefined'?location.search:'');
// 车头要停在 SL 前面：单面停牌没有停车线，SL 就是人行横道；四面停牌每个方向都有粗白停车线（人行横道外面 0.6 米，0.45 米宽），SL 是停车线靠你这边的边
const SL=AW4?CW0-1.05:CW0;
// ---------- 地面、道路 ----------
sun.shadow.bias=-.0006;
// 太阳（阴影）跟着你走：在“阳光方向”的坐标里按阴影贴图的格子对齐，草地上的树影、房影就不会一直闪（和大路场景一样）
const SUNO=new T.Vector3(60,90,-40),SUNF=SUNO.clone().negate().normalize(),SUNR=new T.Vector3().crossVectors(SUNF,new T.Vector3(0,1,0)).normalize(),SUNU=new T.Vector3().crossVectors(SUNR,SUNF),SUNTS=150/1024;
function sunFollow(wx,z){const c=new T.Vector3(wx,0,z),a=Math.round(c.dot(SUNR)/SUNTS)*SUNTS,b=Math.round(c.dot(SUNU)/SUNTS)*SUNTS,f=c.dot(SUNF);
 const q=SUNR.clone().multiplyScalar(a).add(SUNU.clone().multiplyScalar(b)).add(SUNF.clone().multiplyScalar(f));sun.target.position.copy(q);sun.position.copy(q).add(SUNO)}
const GRS=M(0xffffff,{map:noise('#79a95a',50,40)}),ASF=M(0xffffff,{map:noise('#5f6168',70,30)}),CRB=M(0xc9cbcf),SWK=M(0xd5d3cc),DRV=M(0xcfccc4);
{const g=new T.Mesh(new T.PlaneGeometry(700,700),GRS);g.rotation.x=-Math.PI/2;g.receiveShadow=true;scene.add(g)}
box(2*RW,.04,420,ASF,0,.02,0);box(460,.04,2*RW,ASF,0,.015,0);      // 你这条路（南北）、横路（东西）
// 路缘（到转角为止）、人行道（一直通到转角，和横路的人行道接上）
// 路缘在后面画（车道口那一段是平的，要等车道位置定了）
// 单面停牌（小路口）：人行道只在一边——你这条路和对面那条路只有左边（西边）有，横路只有你这一边（南边）有；你这边的人行横道就是南边人行道的延长线
// 四面停牌、没有停牌的路口：四面都有
const SID=!AW4&&!NOSTOP,hasSW=s=>!SID||s<0;      // s：南北路 -1=西边；横路 -1=南边
const GRX=M(0xffffff,{map:noise('#79a95a',50,40)});
function grassPoly(pts){const sh=new T.Shape();pts.forEach((p,i)=>i?sh.lineTo(-p[0],p[1]):sh.moveTo(-p[0],p[1]));      /* 路线坐标 (x,z)，和抬高的草地一样高 */
 const g=new T.ExtrudeGeometry(sh,{depth:.115,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,.115,0);const m=new T.Mesh(g,GRX);m.material.side=T.DoubleSide;m.receiveShadow=true;scene.add(m)}
[-1,1].forEach(s=>{
 [[-230,-6],[6,230]].forEach(([a,b])=>{const L=b-a,c=(a+b)/2,w0=s*SW0,w1=s*SW1;
  if(hasSW(s))box(1.5,.12,L,SWK,s*(SW0+.75),.06,c);else grassPoly([[w0,a],[w1,a],[w1,b],[w0,b]]);
  if(hasSW(s))box(L,.12,1.5,SWK,c,.06,s*(SW0+.75));else grassPoly([[a,w0],[b,w0],[b,w1],[a,w1]])})});
// 路口转角：路面填成圆角，外面一圈路缘
function fan(pts,mat,y){const pos=[],idx=[];pts.forEach(p=>pos.push(-p[0],y,p[1]));for(let i=1;i<pts.length-1;i++)idx.push(0,i,i+1);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;scene.add(m)}
const RAMPA=[[SW0,SW1],[SW0,SW1]].map((b,j)=>{const A=w=>Math.asin((RW+RC-w)/RC)*180/Math.PI,a0=A(b[1]),a1=A(b[0]);return j?[90-a1,90-a0]:[a0,a1]});      // 缓坡处路缘断开的角度范围（度）
const ASD=M(0x5f6168,{side:T.DoubleSide}),CRD=M(0xc9cbcf,{side:T.DoubleSide}),SWD=M(0xd5d3cc,{side:T.DoubleSide}),GRD=M(0x79a95a,{side:T.DoubleSide});
[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([sx,sz])=>{const cx=sx*(RW+RC),cz=sz*(RW+RC),N=16,arc=r=>Array.from({length:N+1},(_,i)=>{const a=i/N*Math.PI/2;return[cx-sx*r*Math.cos(a),cz-sz*r*Math.sin(a)]});
 fan([[sx*RW,sz*RW],...arc(RC).map(p=>p)],ASD,.021);
 // 路缘：一圈 0.25 宽的带子
 {const a=arc(RC),b=arc(RC-.25),pos=[],idx=[];for(let i=0;i<=N;i++){pos.push(-a[i][0],.15,a[i][1],-b[i][0],.15,b[i][1])}for(let i=0;i<N;i++){const am=(i+.5)/N*90;if(RAMPA.some((r,j)=>am>r[0]&&am<r[1]&&hasSW(j?sx:sz)))continue;const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();scene.add(new T.Mesh(g,CRD))}      /* 缓坡那两段不画路缘 */
 // 缓坡（和红绿灯路口一样）：人行道一端接到路面，从人行道平缓降到路面高度；转角两条人行道各一个
 [true,false].forEach(alongX=>{const N=10,pos=[],idx=[];if(!hasSW(alongX?sz:sx)){const a=[],b=[];for(let i=0;i<=N;i++){const w=SW0+(SW1-SW0)*i/N,xa=RW+RC-Math.sqrt(RC*RC-(RW+RC-w)**2),f=(u,v)=>alongX?[sx*u,sz*v]:[sx*v,sz*u];a.push(f(xa-.03,w));b.unshift(f(6.05,w))}grassPoly(a.concat(b));return}      /* 这一角这条边没有人行道：没有缓坡，草地接到路缘 */
  for(let i=0;i<=N;i++){const w=SW0+(SW1-SW0)*i/N,xa=RW+RC-Math.sqrt(RC*RC-(RW+RC-w)**2);
   [[xa-.03,.045],[6.05,.122]].forEach(([a,y])=>{const px=alongX?sx*a:sx*w,pz=alongX?sz*w:sz*a;pos.push(-px,y,pz)})}
  for(let i=0;i<N;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,SWD);m.receiveShadow=true;scene.add(m)});
});
// 草地和人行道一样高（真实小区里路缘、草地隔离带、人行道、前院草坪基本是平的，没有台阶）：每个路角一块抬高的草地（顶 .115，比人行道低 5 毫米），
// 让开人行道、路口缓坡和路缘圆角；车道、树、房子照样在上面
{const E=236,c=RW+RC,r=RC-.25,ax=z=>c-Math.sqrt(Math.max(0,r*r-(c-z)**2)),N=24,GM=M(0xffffff,{map:noise('#79a95a',50,40)});
 const arcPts=(z0,z1)=>Array.from({length:N+1},(_,i)=>{const z=z0+(z1-z0)*i/N;return[ax(z),z]});      // 圆角上 z 从 z0 到 z1 的点（x 在圆的左下边）
 const P=[ [[SW0,E],[RW+.25,E],[RW+.25,c],...arcPts(c,SW1),[SW0,SW1]],      // 你这条路的草地隔离带（路缘到人行道）
   [[SW1,SW1],[E,SW1],[E,E],[SW1,E]],      // 路角的院子（两条人行道外面）
   [[6.5,6.5],...arcPts(6.5,ax(6.5)<6.5?6.5:6.5).slice(0,1),...Array.from({length:N+1},(_,i)=>{const z=6.5-(6.5-ax(6.5))*i/N;return[ax(z),z]}).slice(1)] ];
 const tr=q=>q.map(p=>[p[1],p[0]]);P.push(tr(P[0]));      // 横路的草地隔离带：对角翻过来
 [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([sx,sz])=>P.forEach(pts=>{const sh=new T.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));
  const g=new T.ExtrudeGeometry(sh,{depth:.115,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,.115,0);const m=new T.Mesh(g,GM);m.material.side=T.DoubleSide;m.scale.set(sx,1,sz);m.receiveShadow=true;scene.add(m)}))}
// 人行横道（你这条路，以及对面那条路）：小区里只画两条细白线（不是大路口那种斑马线）
const WLm=BM(WH);
if(AW4)[[CW0,CW1],[-CW1,-CW0]].forEach(([a,b])=>{box(2*RW,.03,.18,WLm,0,.045,a+.09);box(2*RW,.03,.18,WLm,0,.045,b-.09)});      /* 没有停牌的左转：你这条路上没有人行横道（横路上有） */
if(AW4||NOSTOP){[[CW0,CW1],[-CW1,-CW0]].forEach(([a,b])=>{box(.18,.03,2*RW,WLm,a+.09,.045,0);box(.18,.03,2*RW,WLm,b-.09,.045,0)});      /* 四面停牌：横路两边也有人行横道 */
 const c=(NOSTOP?CW0-.6:SL)+.225,w=RW-.15;if(!NOSTOP){box(w,.035,.45,WLm,RW/2,.05,c);box(w,.035,.45,WLm,-RW/2,.05,-c)}box(.45,.035,w,WLm,c,.05,-RW/2);box(.45,.035,w,WLm,-c,.05,RW/2)}      /* 没有停牌：只有横路两边有停车线（画在人行横道外面） */      /* 四个方向的粗白停车线：只画在来车那一半（中线到路缘） */
// 路口两个角的院子：大云杉、灌木和树篱，挡住在人行横道前往左右看的视线（真实小区路口常见）。OBST＝挡视线的矩形 [x,z,半长x,半宽z]
const OBST=[];
{const SP=M(0x2f5f3a),SH=[M(0x3f7a3a),M(0x4d8a40),M(0x5f9640)];
 const spruce=(x,z,r,h)=>{const g=new T.Group();g.add(mesh(new T.CylinderGeometry(.15,.2,1,6),M(0x5a3d26),0,.5,0));const c=mesh(new T.ConeGeometry(r,h,9),SP,0,h/2+.6,0);c.castShadow=true;g.add(c);g.position.set(-x,0,z);scene.add(g);OBST.push([x,z,r*.8,r*.8])};
 const hedge=(x0,x1,z,w,h)=>{for(let x=x0;x<x1;x+=1.4){const b=mesh(new T.SphereGeometry(.95,8,6),SH[Math.random()*3|0],-(x+.7),h*.55,z+(Math.random()-.5)*.3);b.scale.set(1.1,h/1.7,w/1.9);b.castShadow=true;scene.add(b)}OBST.push([(x0+x1)/2,z,(x1-x0)/2,w/2])};
 hedge(-24,-9.5,-9.3,1.6,1.7);spruce(-11.5,-12,2.4,6.5);      // 左边路角
 hedge(9.5,22,-9.3,1.6,1.6);spruce(11,-11.6,2.8,7.5);spruce(16.5,-12.5,2.2,6);      // 右边路角
}
// ---------- 标志牌 ----------
function signPost(x,z,h,tex,w,hh,y0,extra){const g=new T.Group(),pm=M(0x8a9099);g.add(mesh(new T.CylinderGeometry(.05,.05,y0+hh+(extra?.6:0),8),pm,0,(y0+hh+(extra?.6:0))/2,.05));
 const f=mesh(new T.PlaneGeometry(w,hh),new T.MeshBasicMaterial({map:tex,transparent:true}),0,y0+hh/2,0);f.rotation.y=Math.PI;g.add(f);{const bk=tex===STOPT?new T.CircleGeometry(w/2/Math.cos(Math.PI/8),8,Math.PI/8):new T.PlaneGeometry(w,hh);g.add(mesh(bk,M(0x9aa0a8),0,y0+hh/2,.01))}      /* 停牌背面也是八边形 */
 if(extra)extra(g,y0+hh);place(g,x,z,h);scene.add(g);return g}
const STOPT=cv(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.save();x.translate(128,128);const oct=r=>{x.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath()};
 oct(124);x.fillStyle='#fff';x.fill();oct(112);x.fillStyle='#c8102e';x.fill();x.fillStyle='#fff';x.font='bold 72px Arial';x.textAlign='center';x.fillText('STOP',0,25);x.restore()});
const BLADE=t=>cv(256,48,(x,w,h)=>{x.fillStyle='#1d6b3a';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(3,3,w-6,h-6);x.fillStyle='#fff';let f=30;x.font='bold '+f+'px Arial';while(x.measureText(t).width>w-14&&f>14){f--;x.font='bold '+f+'px Arial'}x.textAlign='center';x.fillText(t,w/2,34)});      /* 路名太长就缩小字 */
const blades=(g,top)=>{const a=mesh(new T.PlaneGeometry(1.1,.21),new T.MeshBasicMaterial({map:BLADE('G ONE PLUS RD'),side:T.DoubleSide}),0,top+.42,0);a.rotation.y=Math.PI/2;g.add(a);
 const b=mesh(new T.PlaneGeometry(1.1,.21),new T.MeshBasicMaterial({map:BLADE('ROADTEST READY AVE'),side:T.DoubleSide}),0,top+.18,0);b.rotation.y=Math.PI;g.add(b)};
if(NOSTOP){const g=$('bgo'),s2=$('bstop'),cr=$('bcr');if(cr)cr.style.display='none';if(g)g.innerHTML='转弯<small>Turn</small>';if(s2)s2.innerHTML='取消转弯<small>Cancel</small>'}      /* 没有停牌：车会在路口边自己停住，“转弯”键就是“转弯”键 */
if(NOSTOP&&!/[?&]mock=1/.test(location.search)){document.title='无停牌左转 · 3D 路考练习';$('bn').textContent='无停牌左转';const pn=document.querySelector('#ov .pn');      /* 单项练习：开始卡片换成“无停牌左转”的说明 */
 pn.querySelector('h2').textContent='无停牌左转 · 3D';pn.querySelector('h2').nextElementSibling.innerHTML='加拿大的住宅小区，双向一条车道、路上不画线。前面是<b>没有停牌</b>的十字路口（四个方向都不停），考官让你在这里<b>左转</b>。对面的直行车不停，你要让它；你要转进去那条路上有人行横道，有行人也要让。';
 const md=pn.querySelectorAll('.md span');md[0].textContent='对面直行车一小团、一个大空档，有时有行人过马路';md[1].textContent='对面车更密、空档更短，更常有行人';
 pn.querySelector('details div').innerHTML='<p>1. 听到“前面路口左转”，打<b>左转灯</b>。系统会提前<b>慢慢减速</b>，到路口前开得很慢（约 10 km/h）。</p><p>2. 不用按停车：车开到路口边会<b>自己停住</b>等你。对面车过去了、空档够、你要转进去那条路的人行横道上没有行人了，按<b>转弯</b>，系统转过去。</p><p>3. 按了<b>转弯</b>，键会变成<b>取消转弯</b>：还没到路口就先按了转弯，车到路口边会直接转过去；发现有车来了，按取消转弯，车照样在路口边停住；已经开始转了再按，就在原地停住等，再按转弯接着转。对面车还没过去、行人还在人行横道上就转过去，是抢了路权（严重错误）。</p><p>4. 转之前按<b>左侧观察</b>、<b>右侧观察</b>观察。对面没车、也没有行人还一直停着不走，算犹豫。</p><p>违规和危险驾驶会当场闪现提示，结束后汇总成卡片。</p>'}
if(NOSTOP){{const g=new T.Group();g.add(mesh(new T.CylinderGeometry(.05,.05,3.1,8),M(0x8a9099),0,1.55,.05));blades(g,2.5);place(g,RW+1.0,CW0-1.4,0);scene.add(g)}      /* 没有停牌：你这边路角也有绿色路名牌，路口更明显 */
 signPost(CW0-1.0,-(RW+1.0),Math.PI/2,STOPT,.75,.75,1.55,blades);signPost(-CW0+1.0,RW+1.0,-Math.PI/2,STOPT,.75,.75,1.55)}      // 没有停牌的左转：STOP 在横路上（左右两边）
else{signPost(RW+1.0,(AW4?SL+.4:CW0)-1.4,0,STOPT,.75,.75,1.55,blades);      // 你这边：右边路角
signPost(-RW-1.0,-(AW4?SL+.4:CW0)+1.4,Math.PI,STOPT,.75,.75,1.55)}      // 对面也有停牌（你看到它的背面）
const AWT=cv(160,80,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='#c8102e';x.lineWidth=6;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#c8102e';x.font='bold 40px Arial Narrow,Arial';x.textAlign='center';x.fillText('ALL-WAY',w/2,54,w-24)});      /* 白底红字红边：短小，宽度和下面的条纹牌差不多 */      /* 白底红字红边 */
const STRT=cv(64,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#c8102e';for(let i=0;i<5;i++)x.fillRect(4,6+i*50,w-8,26)});      /* 停牌下面红白横条的竖牌 */
if(AW4)[[RW+1.0,SL-1.0,0],[-RW-1.0,-SL+1.0,Math.PI],[SL-1.0,-(RW+1.0),Math.PI/2],[-SL+1.0,RW+1.0,-Math.PI/2]].forEach((a,i)=>{if(i>=2)signPost(a[0],a[1],a[2],STOPT,.75,.75,1.55);signPost(a[0],a[1],a[2],AWT,.3,.15,1.36);signPost(a[0],a[1],a[2],STRT,.26,.86,.44)});      /* 横路两个方向也有停牌；四个停牌下面都有 ALL WAY 小牌 */
{const t=cv(200,280,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='#111';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#111';x.textAlign='center';x.font='bold 40px Arial';x.fillText('MAXIMUM',w/2,62);x.font='bold 130px Arial';x.fillText('40',w/2,200)});
 var SPD40=t}      /* 限速牌：房子和车道定了以后再立（立在草地上，避开车道口） */
// ---------- 房子、车道、树、路灯、消防栓、信箱 ----------
const WALLS=[0xb5654a,0x9c5a43,0xc9b28f,0xd8d2c4,0x8d6e5a,0xe2dccd,0xa8a29a],ROOFS=[0x3b3f45,0x4a4038,0x5b4a3d,0x2f3338,0x6b6e72];
const WIN=M(0x2a3540),DOORc=[0x6b2b2b,0x234a6b,0x2f4f3a,0x111111],GAR=M(0xeeeeec),TRIM=M(0xf2f2ee);
const MOUTH=[];      // 车道口：{road:'ns'|'ew',s:哪一边,a,b：沿路的范围}
const DRA=M(0x4a4c51),CRBS=M(0x8e9196);
// 车道总是盖在人行道、路缘上面；相邻两家的车道叠在一起时，高一点的那家再往前一点：交界处不会闪
[DRA,DRV].forEach(m=>Object.assign(m,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
const DRA2=DRA.clone(),DRV2=DRV.clone();[DRA2,DRV2].forEach(m=>Object.assign(m,{polygonOffsetFactor:-2,polygonOffsetUnits:-6}));
function house(x,z,h,setL){const o=buildHouse(),g=o.g;      // 式样见 lib/houses.js：平房、科德角、殖民式、两层砖房、工匠平房
 // 车道：窄的占房子宽度一半以上，宽的和房子一样宽；水泥或沥青；人行道照常从车道上穿过去；路边那一段路缘是平的
 const sd=Math.abs(Math.sin(h))>.5?(x>0?1:-1):(z>0?1:-1),W=Math.min(o.bw,o.bw*(.55+Math.random()*.45)),cx=o.side?o.gx:Math.max(-o.bw/2+W/2,Math.min(o.bw/2-W/2,W>o.bw*.9?0:o.gx)),dm=Math.random()<.4?DRA:DRV;
 const seg=(z0,z1,y,m)=>{if(z1>z0)g.add(mesh(new T.BoxGeometry(W,.05,z1-z0),m,cx,y,(z0+z1)/2))};
 const dy=((Math.round(x/17)+Math.round(z/17))&1)*.008;const dmm=dy?(dm===DRA?DRA2:DRV2):dm;if(hasSW(sd)){seg(o.fz,setL-(SW1-RW),.13+dy,dmm);seg(setL-(SW0-RW),setL-.25,.13+dy,dmm)}else seg(o.fz,setL-.25,.13+dy,dmm);      /* 相邻两家的车道偶尔会叠在一起：一家高一点点，不会互相闪 */seg(setL-.25,setL,.05,CRB);
 place(g,x,z,h);scene.add(g);g.updateMatrixWorld(true);
 const p=[cx-W/2,cx+W/2].map(lx=>new T.Vector3(lx,0,setL).applyMatrix4(g.matrixWorld)),ns=Math.abs(Math.sin(h))>.5;
 const v=ns?p.map(q=>q.z):p.map(q=>-q.x);MOUTH.push({road:ns?'ns':'ew',s:ns?(x>0?1:-1):(z>0?1:-1),a:Math.min(...v),b:Math.max(...v)});
 return{x,z,gx:o.gx,h}}
const DRIVES=[];
// 沿你这条路（南北）两边、沿横路两边各一排房子；房子正面朝路，离人行道约 7 米
const HD=SW1+7+4.5;      // 房子中心离路中心
for(let z=-30;z>-230;z-=17)[-1,1].forEach(s=>{const hz=z-Math.random()*2;const o=house(s*HD,hz,s>0?-Math.PI/2:Math.PI/2,HD-RW);DRIVES.push([s,hz,o])});
for(let z=30;z<210;z+=17)[-1,1].forEach(s=>{const hz=z+Math.random()*2;house(s*HD,hz,s>0?-Math.PI/2:Math.PI/2,HD-RW)});
for(let x=30;x<240;x+=17)[-1,1].forEach(sx=>[-1,1].forEach(sz=>{house(sx*(x+Math.random()*2),sz*HD,sz>0?Math.PI:0,HD-RW)}));
// 路口四个角的房子：侧面朝横路
[[1,-1],[-1,-1],[1,1],[-1,1]].forEach(([sx,sz])=>house(sx*(HD+1),sz*(HD+2),sx>0?-Math.PI/2:Math.PI/2,HD+1-RW));
{let z=-80;const hit=z=>MOUTH.some(m=>m.road==='ns'&&m.s===1&&z>m.a-1.2&&z<m.b+1.2);for(let k=0;k<40&&hit(z);k++)z=-80+(k%2?1:-1)*Math.ceil((k+1)/2)*.8;signPost(RW+1.0,z,0,SPD40,.6,.84,1.6)}      // 限速 40：路边草地上，不立在车道口
// 路缘（到转角为止）：车道口断开；立面颜色深一点（有阴影），脚下一条深色边沟
{const GUT=M(0x4c4e54);
 [-1,1].forEach(s=>{[['ns',[-230,-RW-RC]],['ns',[RW+RC,230]],['ew',[-230,-RW-RC]],['ew',[RW+RC,230]]].forEach(([rd,[a,b]])=>{
  const gaps=MOUTH.filter(m=>m.road===rd&&m.s===s&&m.b>a&&m.a<b).sort((p,q)=>p.a-q.a);let c0=a;const pcs=[];gaps.forEach(m=>{pcs.push([c0,Math.max(c0,m.a)]);c0=Math.max(c0,m.b)});pcs.push([c0,b]);
  pcs.forEach(([p,q])=>{const L=q-p,c=(p+q)/2;if(L<.05)return;
   if(rd==='ns'){box(.25,.15,L,CRB,s*(RW+.125),.075,c);box(.02,.15,L,CRBS,s*(RW-.005),.075,c)}else{box(L,.15,.25,CRB,c,.075,s*(RW+.125));box(L,.15,.02,CRBS,c,.075,s*(RW-.005))}});
  const L=b-a,c=(a+b)/2;if(rd==='ns')box(.22,.01,L,GUT,s*(RW-.11),.045,c);else box(L,.01,.22,GUT,c,.045,s*(RW-.11))})})}
const onMouth=(rd,s,v)=>MOUTH.some(m=>m.road===rd&&m.s===s&&v>m.a-1.5&&v<m.b+1.5);
// 行道树（草地隔离带里）
const TRK=M(0x6b4a2e),LEAF=[M(0x3f8a3a),M(0x4f9a44),M(0x5a8f35)];
function tree(x,z,s){const g=new T.Group();g.add(mesh(new T.CylinderGeometry(.16,.22,2.4,6),TRK,0,1.2,0));const c=mesh(new T.SphereGeometry(2+Math.random()*.8*s,8,6),LEAF[Math.random()*3|0],0,3.8+Math.random()*.6,0);c.castShadow=true;g.add(c);g.position.set(-x,0,z);scene.add(g)}
for(let z=-22;z>-230;z-=16+Math.random()*4)[-1,1].forEach(s=>{const zz=z+Math.random()*3;Math.random()<.85&&!onMouth('ns',s,zz)&&tree(s*(RW+1.25),zz,1)});
for(let z=24;z<210;z+=16+Math.random()*4)[-1,1].forEach(s=>Math.random()<.85&&!onMouth('ns',s,z)&&tree(s*(RW+1.25),z,1));
for(let x=24;x<240;x+=16+Math.random()*4)[-1,1].forEach(sx=>[-1,1].forEach(sz=>Math.random()<.8&&!onMouth('ew',sz,sx*x)&&tree(sx*x,sz*(RW+1.25),1)));
// 路灯（路角）、消防栓、社区信箱
{const pm=M(0x8a9099);[[RW+1.2,RW+9],[-RW-1.2,-RW-9]].forEach(([x,z])=>{const g=new T.Group();g.add(mesh(new T.CylinderGeometry(.08,.11,7.5,6),pm,0,3.75,0));g.add(mesh(new T.BoxGeometry(1.6,.1,.12),pm,(x>0?-1:1)*.8,7.4,0));g.add(mesh(new T.BoxGeometry(.5,.14,.25),BM(0xf4f1dc),(x>0?-1:1)*1.5,7.32,0));g.position.set(-x,0,z);scene.add(g)});
 const hy=new T.Group();hy.add(mesh(new T.CylinderGeometry(.16,.18,.7,10),M(0xd0261f),0,.35,0));hy.add(mesh(new T.SphereGeometry(.17,10,6),M(0xf2c12e),0,.72,0));hy.add(mesh(new T.CylinderGeometry(.06,.06,.5,6),M(0xd0261f),0,.45,0)).rotation.z=Math.PI/2;hy.position.set(-(-RW-1.1),0,-16);scene.add(hy);
 const mb=new T.Group();mb.add(mesh(new T.BoxGeometry(1.6,1.4,.7),M(0x8f959c),0,.9,0));mb.add(mesh(new T.BoxGeometry(1.7,.12,.8),M(0x6f757c),0,1.66,0));mb.position.set(-(RW+1.4),0,-34);mb.rotation.y=Math.PI/2;scene.add(mb)}
// ---------- 状态 ----------
const mine=car(C[0]);
let R=null,round=0,playing=false,gt=0,view=1,yawD=0,az=2.4,el=.85,drag=false,lx=0,ly=0,DIFF='easy';
const live=[];
const TXT={
 gMirA:["接近路口时没有看后视镜","G 牌路考：接近停牌路口准备左转、停车之前，要先看中镜（按“中镜”），了解后面的车。这是单独的扣分项。"],
 gBlindA:["转弯前没有看左侧","G 牌路考：左转前要转头看左边（按“左侧观察”）：左后盲点、左边人行道上有没有要过街的行人。"],
 gMirC:["转完弯后没有看中镜","G 牌路考：完成转弯、车身回正以后，在加速到车流速度之前要看一眼中镜（按“中镜”），了解后面的车。"],
 yield4:["四面停牌路口没有按先后顺序让行","四面停牌（ALL WAY）路口：谁先完全停稳谁先走。别的车比你先停下，要等它先通过（离开路口）再走；同时停下时让右边的车。"],
 waitTurn:["延误交通","四面停牌路口，先到的车都走了、轮到你时，要果断开过去。一直停着不走，后车按了喇叭。"],waitTurnR:["延误交通：路权不清","四面停牌路口谁先停稳谁先走：你比它先停稳，应该你先走。你停着等它，是让了不该让的车；它不知道该不该走，后车也按了喇叭。"],
 noSig:["左转没有打转向灯","到停牌路口前（约 30 米）就要打左转灯，停车、观察、转弯的整个过程都开着。"],
 lateSig:["转向灯打得太晚","左转灯要在停车之前就打好（离路口约 30 米），让后面和对面的人早知道你要左转。"],
 noStop:["停牌前没有完全停车","停牌路口必须完全停住（车速为 0）；没有停车线时，停在人行横道前。慢慢滑过去（rolling stop）在路考里是严重错误。"],
 stopOnCross:["停车压到了人行横道","没有停车线时，要停在人行横道前面，车头不要压到人行横道。"],
 pedBlock:["车头停在人行横道上，挡住了行人","没有停车线时，要停在人行横道前面。你的车头停到了人行横道上，过马路的行人只能绕着你的车走，等于逼行人让你，这是严重错误。"],
 noLook:["转弯前没有做路口观察（左-右-左）","停稳以后、起步左转之前，要做左-右-左观察：看左边、看右边、再看一眼左边，两个方向的来车都要看清。"],
 blindGo:["视线被挡住，没看清就转弯","路角的树和灌木挡住视线时，要先在人行横道前完全停车；没有行人时，再慢慢往前挪（前移）到能看清两边来车的地方（不能进入横路），停下来再做左-右-左观察，确认安全再转。"],
 pedYield:["没有让人行横道上的行人","行人在人行横道上（或正要走上来）时，车要停在人行横道前，等他完全走过马路、走上对面的人行道，才能往前挪或转弯。"],
 unsafeL:["左边来车太近还转弯","横路的车不用停，你要让它。左边的车离你太近时转弯，你会挡在它前面，逼它急刹，甚至撞上。"],
 unsafeR:["右边来车太近还转弯","你要转进去的那条车道上，右边来的车不用停。它离得太近时转进去，它只能急刹或撞上你。"],
 hesitate:["延误交通","两边都没车、看得也清楚的时候，要果断转弯。一直停着不走，后车按了喇叭。"],
 rtYield:["抢路权：没让对向右转车先转（危险动作）","对面的车打着右转灯，在等行人过马路。它和你要转进同一条路：对向右转优先于你左转，哪怕你先到路口。要等它转走、你要进的车道空出来，再左转。"],
 unsafeO:["对面来车太近还左转","你这条路没有停牌，对面的直行车也不停：左转要让它。离得太近（几秒内就到路口）时转过去，会挡在它前面，逼它急刹甚至撞上。要等它过去、或者等到足够大的空档再转。"],
 gLookRN:["左转前没有看右边","右边横路上有车和你同时到路口。它有停牌、要让你，但 G 牌路考左转前也要转头看右边（按“右侧观察”），确认它真的停下来让你。"],
 noLookN:["左转前没有做路口观察（左-右-左）","没有停牌的路口左转：转之前要做左-右-左观察，看清对面的来车、你要转进去那条路上的行人，也要看右边。"],
 yieldW:["延误交通：路权不清","横路两边有停牌、你这条路没有：停牌后的车必须让你，哪怕你是左转、它是直行。你在路口等它们，是让了不该让的车。对面没车、没有行人时就该果断转弯；一直等着，后车按喇叭，横路的车也不知道该不该走。"],
 crash:["和别的车相撞","左转要让横路两个方向的车。看不清就慢慢前移再看，确认两边都有足够的空档再走。"]};
if(AW4){TXT.stopOnCross=["停车压到了停车线","有停车线时，车头要停在粗白停车线后面，不要压线，更不能停到人行横道上。"];TXT.stopFar=["停车离停车线太远","车头要停在接近停车线的地方（1～2 米内）。停得太远，别的车看不出你已经停好在等。"];
 TXT.noStop=["停牌前没有完全停车","停牌路口必须在停车线前完全停住（车速为 0）。慢慢滑过去（rolling stop）在路考里是严重错误。"];
 TXT.noSig=["右转没有打转向灯","到停牌路口前（约 30 米）就要打右转灯，停车、观察、转弯的整个过程都开着。"];TXT.lateSig=["转向灯打得太晚","右转灯要在停车之前就打好（离路口约 30 米）。"];
 TXT.yield4=[TXT.yield4[0],TXT.yield4[1]+'比你晚停下的车（比如从左边过来、和你转进同一条车道的直行车）要让你先走：轮到你就果断转。']}
const SER=['pedBlock','yieldW','hesitate','waitTurn','waitTurnR','noStop','unsafeL','unsafeR','unsafeO','rtYield','crash','pedYield','yield4'];
// 横路车流：dir＝+1 往东（从你左边来），-1 往西（从你右边来）
function add(dir,x,v){const c=car(C[1+Math.random()*8|0]);live.push(c);const k={c,dir,x,v,cv:v,z:dir>0?ZE:ZWB};R.cars.push(k);return k}
function newRun(inc){live.forEach(o=>{scene.remove(o);freeObj(o)});live.length=0;if(inc)round++;
 {const g=GLT(),L=$('blk'),Rb=$('brk'),C=$('bcm');if(L)L.innerHTML=g?'左侧观察<small>按住一直看</small>':'左侧观察<small>按住一直看</small>';if(Rb)Rb.innerHTML=g?'右侧观察<small>按住一直看</small>':'右侧观察<small>按住一直看</small>';if(C)C.style.display=g?'':'none'}
 const hard=DIFF==='hard';let SC=null;if(NOSTOP&&hard&&window.SITUI&&!window.MOCK){SITUI.begin();SITUI.refresh();SC=SITUI.cur}      /* 困难：上方菜单可以只练某一种情况 */
 R={t:0,mode:'app',z:NOSTOP?-150:-110,v:11.1,sig:null,sigT:-9,sigZ:null,ev:[],over:false,cars:[],stopped:false,lastStop:-9,firstStop:true,lookL:-9,lookR:-9,yaw:0,look:0,lookT:0,hard,park:false,stopReq:false,creep:false,turnP:null,u:0,safeT:0,hk:0,rtS:SC===1||SC==='mix',RT:null};
 // 人行横道上的行人：你快到路口时，沿着横路的人行道走过来，从你车前的人行横道过去（简单约一半、困难大多数时候有）
 R.pedOn=hard&&Math.random()<.75;      // 简单：没有过街行人
 // 横路两个方向的车：间距随机（有长有短），40～50 km/h
 // 横路车流：一段一段的车，中间有大空档；两个方向的大空档差不多同时到路口，这样左右都空的机会多（左转要两边都空）
 R.onc=[];if(NOSTOP){const v=11.1;let z=60+Math.random()*30;while(hard&&SC!==1&&z<520){const c=car(C[2+Math.random()*7|0]);live.push(c);R.onc.push({c,x:-XL,z,v:v+Math.random()*.5,cv:v});z+=hard?(Math.random()<.45?95+Math.random()*60:24+Math.random()*14):130+Math.random()*110}      /* 简单：对面车很少，一辆一辆隔得很远 */      /* 对面的直行车：一小团、一个大空档 */
  {const c=car(C[2+Math.random()*7|0]);live.push(c);const xs=CW0-.6-.45-.4-2.3;R.W={c,x:xs-130,xs,v:12,st:'app',yT:0,clrT:null};place(c,R.W.x,ZE,Math.PI/2,0)}
  {const c=car(C[2+Math.random()*7|0]);live.push(c);const xs=-(CW0-.6-.45-.4-2.3);R.E={c,x:xs+140,xs,v:12,st:'app',clrT:null};place(c,R.E.x,ZWB,-Math.PI/2,0)}      /* 右边横路上一辆直行车，和你差不多同时到路口，在它的 STOP 前停下——它有停牌，要让你（G 牌：左转前也要看右边看到它） */      /* 左边横路上一辆直行车从远处开过来，一路非常慢地减速，比你稍早到路口，在 STOP 前慢慢停下——它有停牌，要让你 */
  if(hard){const c=car(C[2+Math.random()*7|0]);live.push(c);R.F={c,z:R.z-18,v:R.v}}}      /* 困难：后面跟着一辆车；你在路口没必要地一直等，它按喇叭 */      /* 左边横路上一辆车停在 STOP 前，要直行横过你这条路：它有停牌，要让你（你左转也是你先走） */
 if(!AW4&&!NOSTOP){const xs=[];let x=-230;while(x<230){xs.push(x);x+=hard?(Math.random()<.5?150+Math.random()*80:28+Math.random()*30):150+Math.random()*130}      /* 简单：横路车很少，隔十几秒才来一辆 */
  const v=12.5;xs.forEach(x0=>{add(1,x0,v+Math.random()*.6);add(-1,-x0+(Math.random()*10-5),v+Math.random()*.6)})}
 R.spawnGap={'1':0,'-1':0};
 if(AW4){$('sg').textContent='➡';R.pedOn=false;/* 四面停牌不放行人：让行人和“该走不走”的判定会打架 */R.A=hard?[mkA('O',-4.5),mkA('L',1.6),mkA('Rt',3.6)]:[mkA('L',1.6)]}      /* 简单：只有左边一辆比你晚到的车，你停稳后先走 */      /* 你右转：对面左转车最先到；你第二；左边一辆直行车比你晚到（它和你转进同一条车道，有冲突，但你先停稳，你先走）；困难再加右边一辆更晚的 */      /* 对面左转车比你早约 4 秒停下；困难：左边直行车更早到，右边直行车等你停稳后才开到路口（明显比你晚） */
 mine.visible=view===2;R.sig=null;$('sg').style.display='none';banner('RoadTest Ready Ave 往北','');mk();$('sp').textContent='40'}
// ---------- 四面停牌：其他车 ----------
const SZ0=AW4?SL-.3-FR:-(SW1+.3+FR);      // 横路的车停下时车中心的位置（车头在人行道前）
function mkA(k,off){const Rr=8.3;let pts;
 if(k==='O'){pts=[[-XL,140],[-XL,6.3]];for(let i=1;i<=24;i++){const a=i/24*Math.PI/2;pts.push([-XL+Rr-Rr*Math.cos(a),6.3-Rr*Math.sin(a)])}pts.push([140,ZE])}      // 对面往南、左转往东
 else if(k==='L')pts=[[-140,ZE],[140,ZE]];else pts=[[140,ZWB],[-140,ZWB]];
 const P=path(pts),stopAt=k==='O'?(()=>{for(let u=0;u<P.len;u+=.05)if(P(u)[1]<=-SL+.3+FR)return u})():(()=>{for(let u=0;u<P.len;u+=.05)if(Math.abs(P(u)[0])<=-SZ0)return u})();
 const c=car(C[[2,4,6,8][Math.random()*4|0]]);live.push(c);
 let d0=k==='Rt'?58:off>0?40:k==='O'?34:22;if(off>0){let tp=12;try{tp=tPlayer()}catch(e){}d0=Math.max(d0,Math.min(stopAt-2,11*(tp+off)+12))}      /* 比你晚到的车：从远处开过来（按你大概几秒后停稳来定起点），不在路口前先停住再起步 */
 return{k,c,P,u:Math.max(0,stopAt-d0),v:off>0?11:10,st:'app',off,stopAt,tStop:null}}      // 先到的车从更远处出发，才来得及明显比你早停下
// 你的车头还要多久开到 F（按平常的开法：离人行横道 25 米以外 40 km/h，以内 20 km/h）
function tTo(F){const fz=front();if(F<=fz||R.everStop)return 0;if(S1){let z=fz,v=R.v,t=0;while(z<F&&t<60){const vt=vApp(z);v=v>vt?Math.max(vt,v-2.5*.05):Math.min(vt,v+1.5*.05);z+=Math.max(v,.3)*.05;t+=.05}return t}let t=0;const k=SL-25;if(fz<k){t+=(Math.min(F,k)-fz)/11.1}if(F>k)t+=(F-Math.max(fz,k))/5.6;return t}
// 你还要多久停下（按平常的开法估计）
// 停牌路口：程序帮你减速——离停车线 45 米开始慢下来，18 米时约 20 km/h，到停车线约 6 km/h（按停车晚了也只再滑十几厘米）
// 单面停牌（和小区项目一样）：离人行横道约 48 米开始均匀减速（1.6 m/s²），最后 10 米是很慢的滑行（约 6.5 km/h）；按停车就在当时的位置慢慢停住，停在哪里你自己掌握
const S1=!NOSTOP,VCR=1.8;      // 四面停牌也一样
const vApp=fz=>S1?Math.min(11.1,Math.sqrt(VCR*VCR+2*1.6*Math.max(0,SL-10-fz))):fz<SL-45?11.1:fz<SL-18?5.5+5.6*(SL-18-fz)/27:Math.max(1.6,5.5-3.9*(fz-(SL-18))/18);
function tPlayer(){if(R.everStop)return 0;if(R.stopReq&&R.stopT!=null)return R.v/(R.stopA||5)+.3;let z=front(),v=R.v,t=0;while(z<SL-.3&&t<40){const vt=vApp(z);v=v>vt?Math.max(vt,v-2.5*.05):Math.min(vt,v+1.5*.05);z+=Math.max(v,.3)*.05;t+=.05}return t+.6}
const bc4=b=>{const s=Math.sin(b[2]),c=Math.cos(b[2]);return[[1,1],[1,-1],[-1,1],[-1,-1]].map(([f,l])=>[b[0]+s*b[3]*f+c*b[4]*l,b[1]+c*b[3]*f-s*b[4]*l])};
const inBoxP=(x,z)=>Math.abs(x)<RW+.6&&Math.abs(z)<RW+.6;
function meIn(){const p=me();return bc4([p[0],p[1],p[2],2.3,.95]).some(q=>inBoxP(q[0],q[1]))}
function aIn(a){const q=a.P(a.u);return bc4([q[0],q[1],q[2],2.3,.95]).some(r=>inBoxP(r[0],r[1]))}
const cleared=a=>a.st==='gone'||(a.st==='go'&&!aIn(a)&&a.u>a.stopAt+12);
function halfDone(a){if(a.st!=='go')return false;const q=a.P(a.u),h0=a.P(a.stopAt)[2],dh=Math.abs(normA(q[2]-h0));if(dh>.75)return true;return q[0]*Math.sin(q[2])+q[1]*Math.cos(q[2])>0}      /* 先走的车已经转过一半（转了 40° 以上，或者直行车过了路口中心）：你可以慢慢开始走了 */
// 轮到谁：先停稳的先走（你也在里面，用你第一次停稳的时间）
const RANK={Rt:0,L:1,P:2,O:3};      // 同时停下时谁先走：右边来的先走；左转的让直行的
const bef=(bt,bk,at,ak)=>bt<at-.05||(Math.abs(bt-at)<=.05&&RANK[bk]<RANK[ak]);
function myTurn(){const tm=R.stop1;if(tm==null)return false;return R.A.every(a=>a.tStop==null||!bef(a.tStop,a.k,tm,'P')||cleared(a)||halfDone(a))}
function aStep(dt){const t=R.t,p=me();
 R.A.forEach(a=>{if(a.st==='gone')return;let vt=a.v;
  if(a.st==='app'){const dA=a.stopAt-a.u,tA=R.stop1!=null?Math.max(.6,R.stop1+a.off-t):tPlayer()+a.off;      /* 你停稳以后：按固定的到达时刻（你停稳后 off 秒）开过来，正常开、正常刹停，不会越近越慢、慢慢挪 */      /* 按你大概什么时候停下来安排：对面左转车比你早约 2 秒停稳；左边的车更早；右边的车比你晚到约 2 秒 */vt=Math.max(2,Math.min(a.off>0?12:16,dA/Math.max(.6,tA)));vt=Math.min(vt,Math.sqrt(2*3.2*Math.max(0,dA)));
   if(a.off>0&&R.stop1==null)vt=Math.min(vt,Math.sqrt(2*3.2*Math.max(0,dA-3)));      /* 右边的车：你还没停稳，它就在 10 米外慢下来；你停稳以后约 3 秒它才停到停车线，先后很明显 */
   if(dA<.05){a.u=a.stopAt;vt=0;if(a.v<.15){a.st='stop';a.tStop=t;a.v=0}}}
  else if(a.st==='stop'){vt=0;
   const earlier=R.A.filter(b=>b!==a&&b.tStop!=null&&bef(b.tStop,b.k,a.tStop,a.k)&&!cleared(b)).length===0,meDone=R.mode==='turn'&&(AW4?me()[0]>RW+3:me()[1]>RW+3),meFirst=R.stop1!=null&&bef(R.stop1,'P',a.tStop,a.k)&&!meDone,busy=R.A.some(b=>b!==a&&b.st==='go'&&!cleared(b))||meIn();
   const fed=meFirst&&a.off>0&&R.myTurnT!=null&&t-R.myTurnT>6;      /* 轮到你了你一直不走：右边的车等了 6 秒以后就先走了 */
   if(earlier&&(!meFirst||fed)&&!busy){a.rdy=a.rdy||t;if(t-a.rdy>1.1){a.st='go';if(fed){a.fed=true;{const j=R.ev.findIndex(e=>e.key==='waitTurn');if(j>=0)R.ev.splice(j,1)}ev('waitTurnR',{focus:a.P(a.u),add:'（红圈是比你晚到的车：你先停稳，应该你先走。你一直不走，它只好先走了）'})}}}else a.rdy=null}
  else if(a.st==='go'){vt=aIn(a)?7:11;const q=a.P(a.u+3),blk=obbHit([q[0],q[1],q[2],2.4,1],[p[0],p[1],p[2],2.3,.95]);if(blk){vt=0;if(!a.hk&&R.v>.2){a.hk=1;honk()}}
   if(a.u>a.P.len-3||Math.abs(a.P(a.u)[0])>130||a.P(a.u)[1]<-130){a.st='gone';a.c.visible=false}}
  a.v=a.v>vt?Math.max(vt,a.v-6*dt):Math.min(vt,a.v+2.2*dt);a.u+=a.v*dt;
  {const q=a.P(a.u);for(let k=0;k<30&&obbHit([q[0],q[1],q[2],2.3,.95],[p[0],p[1],p[2],2.3,.95]);k++){a.u-=.1;a.v=0}}})      /* 无论如何不会开进你的车里 */
 // 轮到你的时刻
 if(R.myTurnT==null&&R.mode!=='turn'&&R.stopped&&myTurn())R.myTurnT=t;
 if(R.myTurnT!=null&&R.mode!=='turn'&&R.stopped&&!pedNear()&&lookedLR()&&t-R.myTurnT>5&&!R.A.some(a=>a.fed)&&!R.ev.some(e=>e.key==='waitTurn'||e.key==='waitTurnR')){const later=R.A.some(a=>a.st!=='gone'&&a.st!=='go'&&a.tStop!=null&&bef(R.stop1,'P',a.tStop,a.k));ev(later?'waitTurnR':'waitTurn');honk()}}      /* 轮到你还不走：后车按喇叭，延误交通（严重）；有比你晚到的车在等你＝让了不该让的车，路权不清 */
function banner(t,col,big){const b=$('bn');b.textContent=t;b.style.color=col||'';if(big){const e=$('cf');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}}
function flash(t){const f=$('fl');f.textContent=t;f.style.opacity=1;clearTimeout(flash.h);flash.h=setTimeout(()=>f.style.opacity=0,1800)}
function mk(){const on={mirC:R.mir0!=null,sig:!!R.sig,lookL:R.look<0,lookR:R.look>0,stop:R.stopReq&&R.mode!=='turn',creep:R.creep,go:R.mode==='turn'};document.querySelectorAll('.b').forEach(b=>b.classList.toggle('on',!!on[b.dataset.m]))}
// 你的位置
function me(){if(R.mode==='turn'){const q=R.turnP(Math.min(R.u,R.turnP.len-.01));return[q[0],q[1],q[2]]}return[XL,R.z,0]}
const front=()=>R.z+FR;
let SNC=null;
let SNR=null;function snap(fc){try{const cvs=ren.domElement,W=360,H=240;if(!cvs.width)return null;if(!SNC)SNC=new T.PerspectiveCamera(45,1,1,400);SNC.aspect=cvs.width/cvs.height;SNC.updateProjectionMatrix();
 const p=me(),cx=fc?(p[0]+fc[0])/2:p[0]*.5,cz=fc?(p[1]+fc[1])/2:p[1]*.5,hh=fc?Math.max(62,Math.hypot(fc[0]-p[0],fc[1]-p[1])*1.15+18):62;SNC.position.set(-cx,hh,cz-1);SNC.up.set(0,0,1);SNC.lookAt(-cx,0,cz);      /* 有关的车也要拍进去 */if(!SNR){SNR=new T.Mesh(new T.RingGeometry(3.6,4.6,32),new T.MeshBasicMaterial({color:0xff2a2a,side:T.DoubleSide,depthTest:false}));SNR.rotation.x=-Math.PI/2;SNR.renderOrder=9;scene.add(SNR)}SNR.visible=!!fc;if(fc)SNR.position.set(-fc[0],.4,fc[1]);      /* 红圈：就是这辆车 */
 const vc=cockpit.visible,vm=mine.visible;cockpit.visible=false;mine.visible=true;placeMine();ren.render(scene,SNC);cockpit.visible=vc;mine.visible=vm;SNR.visible=false;
 const c2=document.createElement('canvas');c2.width=W;c2.height=H;const sw=Math.min(cvs.width,cvs.height*W/H),sh=sw*H/W;c2.getContext('2d').drawImage(cvs,(cvs.width-sw)/2,(cvs.height-sh)/2,sw,sh,0,0,W,H);return c2.toDataURL('image/jpeg',.82)}catch(e){return null}}
function ev(key,o){o=o||{};if(R.ev.some(e=>e.key===key))return;const t=TXT[key];R.ev.push({key,title:TT(t[0]),text:t[1]+(o.add||''),img:snap(o.focus)});coachFlash(TT(t[0]))}
// ---------- 视线：从你眼睛到横路上的一点，有没有被路边停的车挡住 ----------
function eye(){const p=me();return[p[0]-.38*Math.cos(p[2])+Math.sin(p[2])*.2,p[1]+Math.sin(p[2])*.38-Math.cos(p[2])*.2]}      // 驾驶座（左边）
function segRect(ax,az,bx,bz,cx,cz,hx,hz){let t0=0,t1=1;const dx=bx-ax,dz=bz-az;for(const [p,q] of [[-dx,ax-(cx-hx)],[dx,(cx+hx)-ax],[-dz,az-(cz-hz)],[dz,(cz+hz)-az]]){if(p===0){if(q<0)return false}else{const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}}return true}
function seen(x,z){const e=eye();return!OBST.some(p=>segRect(e[0],e[1],x,z,p[0],p[1],p[2],p[3]))}
const LIM=()=>-RW-.05,blind=()=>sightL()<50||sightR()<50;      /* 前移最远：车头到横路的路边（不能进入横路）；两边都能看到 50 米以上才算看清 */
// 能看多远：左边（往东车道，从西边来）、右边（往西车道，从东边来）
function sightL(){const z=ZE;for(let d=10;d<=90;d+=5)if(!seen(-d,z))return d-5;return 90}
function sightR(){for(let d=10;d<=90;d+=5)if(!seen(d,ZWB)&&!seen(d,ZE))return d-5;return 90}
// 行人在你车前的人行横道上（或马上要走上来）
// 没有停牌的左转：行人走横路（你要转进去那条路）上的人行横道。他在人行横道上、还没走到对面人行道，你就不能转进去
const PX2=(CW0+CW1)/2;
function ped2In(){const P=R.ped2;if(!P||P.done)return false;return P.dir>0?P.z>-RW-2.5&&P.z<RW+.3:P.z<RW+2.5&&P.z>-RW-.3}
function ped2Step(dt,fz){if(R.pedOn&&!R.rtS&&!R.ped2&&fz>SL-32){const dir=Math.random()<.5?1:-1,o=ped(PCOL[Math.random()*5|0]);live.push(o);scene.add(o);R.ped2={o,dir,z:-dir*(RW+5+Math.random()*3),v:1.25+Math.random()*.3,ph:0}}
 const P=R.ped2;if(!P)return;let v=P.vv!=null?P.vv:P.v;
 if(R.mode==='turn'){const q=me(),fx=q[0]+Math.sin(q[2])*2.3,fzz=q[1]+Math.cos(q[2])*2.3;if(fx<CW1+.2&&fx>CW0-(R.v>.5?2.5:.3)&&Math.abs(fzz-(P.z+P.dir*1))<1.8)v=0}      /* 车停在人行横道前等他：他接着走 */      /* 你的车挡在前面：等一下 */
 P.z+=P.dir*v*dt;P.ph+=v*dt*4;const u=P.o.userData;if(u&&u.l){const sw=Math.sin(P.ph)*.5*(v>0?1:0);u.l.rotation.x=sw;u.r.rotation.x=-sw;u.al.rotation.x=-sw*.8;u.ar.rotation.x=sw*.8}
 place(P.o,PX2+.4*P.dir,P.z,P.dir>0?0:Math.PI,.12);if(Math.abs(P.z)>40){scene.remove(P.o);P.done=true}}
function pedNear(){const P=R.ped;if(!P||P.z<front()-.6)return false;return P.dir>0?P.x>-RW-3&&P.x<RW+.3:P.x<RW+3&&P.x>-RW-.3}      /* 还在路面上，或离路边不到 3 米、正走过来；一走过对面路缘、上了对面人行道（缓坡）就可以走了 */
const pedEv=()=>{const P=R.ped;ev('pedYield',P?{focus:[P.x,P.z],add:'（红圈是那位行人）'}:{})};
// ---------- 转弯路线：从你现在的位置直走到转弯点，再左转进往西车道 ----------
// 困难 · 对向右转车：你在路口等着时，对面一辆车打着右转灯过来，要转进你也要去的那条路；行人正要走上那条路的人行横道，它减速停下等行人走完再转。它优先于你左转（哪怕你先到）
const RTCX=-RW-RC,RTCZ=RW+RC,RTR=RC+RW-XL,RTL=RTR*Math.PI/2;      // 右转弧：圆心在西北路角，半径到它的车道中心
function rtP(u){if(u<=0)return[-XL,RTCZ-u,Math.PI];if(u<RTL){const a=u/RTR;return[RTCX+RTR*Math.cos(a),RTCZ-RTR*Math.sin(a),Math.PI+a]}return[RTCX-(u-RTL),RTCZ-RTR,1.5*Math.PI]}
const RTU=1.5;      // 等行人时刚开始转（车身只偏约 10°），离人行横道还有约 3.5 米，你左转的路线前面留出空档
function rtSig(g){const ms=[];[[-.78,-2.36],[-.72,2.3]].forEach(([x,z])=>{const m=mesh(new T.BoxGeometry(.14,.14,.16),new T.MeshBasicMaterial({color:0xffa31a}),x,.82,z);m.visible=false;g.add(m);ms.push(m)});return ms}      // 右转向灯
function rtBox(){const q=rtP(R.RT.u);return[q[0],q[1],q[2],2.3,.95]}
function rtNear(){const K=R.RT;return !!K&&!K.gone&&rtP(K.u)[0]>-20}      // 它刚转走、还在你要去的车道前头：再等一下不算犹豫
function rtBlocks(){const K=R.RT;if(!K||K.gone||K.u<-45)return false;return rtP(K.u)[0]>-9.5}      // 还在 45 米外开过来的不算      // 它还没转过人行横道：你不能先转
function pETA(){if(R.stopped||R.mode==='turn')return 0;let z=front(),v=R.v,tt=0;while(z<LIM()-1.5&&tt<60){const vt=Math.min(11.1,Math.sqrt(2.8*2.8+2*.6*Math.max(0,LIM()-3-z)));v=v>vt?Math.max(vt,v-2.5*.1):Math.min(vt,v+1.5*.1);z+=Math.max(v,.3)*.1;tt+=.1}return tt+1}      // 你大概还要几秒停到路口边
function eStep(dt,p,fz){const E=R.E,t=R.t;      // 右边横路的直行车：和你差不多同时停到 STOP 前；你转过去走远了、路口空了，它再往西直行
 if(E.st==='app'){const dE=E.x-E.xs;let tA;if(R.mode==='turn'||R.stopped)tA=dE/6;else tA=Math.max(1.5,pETA()-1);
  E.v=dE<.05?0:Math.min(14,2*dE/tA,E.v+2*dt);E.x-=E.v*dt;if(dE<.05||E.v<.05&&dE<.6){E.x=E.xs;E.v=0;E.st='wait'}place(E.c,E.x,ZWB,-Math.PI/2,0);return}
 if(E.st==='wait'){const far=R.mode==='turn'&&p[0]<-16,F=R.F&&!R.F.gone&&R.F.z>-30&&R.F.z<8,onc=R.onc.some(c=>c.z>-10&&c.z<40);
  if(far&&!rtNear()&&!ped2In()&&!F&&!onc){E.clrT=E.clrT==null?t:E.clrT;if(t-E.clrT>1)E.st='go'}else E.clrT=null;return}
 if(E.st==='go'){let vt=E.crash?0:10;const ah=[];if(R.mode==='turn'&&Math.abs(p[1]-ZWB)<1.5&&p[0]<E.x)ah.push(p[0]);if(R.RT&&!R.RT.gone){const q=rtP(R.RT.u);if(Math.abs(q[1]-ZWB)<1.5&&q[0]<E.x)ah.push(q[0])}
  if(ah.length){const g=E.x-Math.max(...ah)-4.6;vt=Math.min(vt,Math.max(0,(g-6)*1))}
  E.v=E.v>vt?Math.max(vt,E.v-5*dt):Math.min(vt,E.v+2*dt);E.x-=E.v*dt;place(E.c,E.x,ZWB,-Math.PI/2,0);if(E.x<-160){E.c.visible=false;E.st='gone'}}}
// 后车：跟在你后面开过来，你停下它也停在你后面约 2.5 米；你转走了，它开到停车线前停下（延误交通时按喇叭的就是它）
function folStep(dt){if(!R.fol){const c=car(C[2+Math.random()*7|0]);live.push(c);R.fol={c,z:R.z-45,v:11.1}}const F=R.fol;
 const zd=R.mode==='turn'?(R.u>8?SL-FR-.6:F.z):R.z-2*FR-2.5,vt=Math.max(0,Math.min(11.1,(zd-F.z)*.8));
 F.v=F.v>vt?Math.max(vt,F.v-4.5*dt):Math.min(vt,F.v+2*dt);F.z+=F.v*dt;place(F.c,XL,F.z,0,0);F.c.visible=true}
function idleStep(dt,fz){      // 没东西要让还一直不走：7 秒后车按喇叭（从这里起算延误交通）→ 左边横路的车先走 → 再按喇叭 → 右边横路的车走 → 还不走，本次练习结束
 const W=R.W,E=R.E,t=R.t;if(R.mode==='turn'||R.over){return}
 const wX=W&&W.st==='go'&&W.x<RW+4,eX=E&&E.st==='go'&&E.x>-RW-6;      // 横路的车正在过路口：这段时间不计
 const ok=R.v<.05&&fz>SL-8&&!predO()&&!pedNear()&&!ped2In()&&!rtNear()&&!wX&&!eX;
 if(ok)R.idT=(R.idT||0)+dt;else if(!R.idS)R.idT=0;const T=R.idT||0;R.idS=R.idS||0;
 const hk=()=>{if(R.F&&!R.F.gone&&R.F.z>-40)R.F.hk=1;honk()};
 if(R.idS===0&&T>7){R.idS=1;hk();if(!R.ev.some(e=>e.key==='yieldW'))ev('yieldW')}
 else if(R.idS===1&&T>10&&W&&W.st==='wait'){R.idS=2;W.st='go'}
 else if(R.idS===2&&T>14&&(!W||W.st!=='wait')){R.idS=3;hk()}
 else if(R.idS===3&&T>17&&E&&E.st==='wait'){R.idS=4;E.st='go'}
 else if(R.idS===4&&T>23){R.idS=5;banner('一直停着不走，本次练习结束','#ff8a7a',1);finish()}}
function rtStep(dt,p,fz){let K=R.RT;const t=R.t;
 if(!K){if(!R.rtS)return;
  const c=car(C[2+Math.random()*7|0]);live.push(c);let u=RTCZ-250;while(R.onc.some(o=>Math.abs(o.z-(RTCZ-u))<20))u-=25;
  K=R.RT={c,u,v:11,sg:rtSig(c),clrT:null,arr:null};
  const o=ped(PCOL[Math.random()*5|0]);live.push(o);scene.add(o);R.ped2={o,dir:-1,z:36,v:1.3+Math.random()*.15,vv:1.3,ph:0};place(o,PX2-.4,36,Math.PI,.12)}      // 一开局就有：右转车在远处开过来，行人沿着左前方路边的人行道走过来（不会突然出现）
 if(K.gone)return;const P=R.ped2;
 if(K.arr==null&&(R.stopped||R.mode==='turn'))K.arr=t+3;const tA=K.arr!=null?Math.max(1,K.arr-t):pETA()+3;      // 安排它在你停下约 3 秒后到路口
 if(P&&!P.done&&P.z>RW+.3){const tR=K.u<-10?(-10-K.u)/Math.max(1,K.v):0,d=P.z-(RW+.3);P.vv=d<.2?(tR>0?0:P.v):Math.max(.7,Math.min(1.7,d/Math.max(.3,tR)));if(tR>0&&d<1.5)P.vv=Math.min(P.vv,d/tR)}else if(P)P.vv=null;      // 行人：它快到时正好走到路边、走上人行横道
 const pIn=P&&!P.done&&P.z>-RW-.3;if(!pIn&&K.clrT==null)K.clrT=t;const wait=K.clrT==null||t-K.clrT<.8;      // 行人走出人行横道，停一下再走
 let vt=K.u<0?Math.min(14,Math.max(3,-K.u/tA),Math.sqrt(16+3*-K.u)):K.u<RTL?6:12;
 if(wait)vt=Math.min(vt,Math.sqrt(2*2.2*Math.max(0,RTU-K.u)));
 if(K.u<0)R.onc.forEach(o=>{const g=(RTCZ-K.u)-o.z-4.6;if(g>-1&&g<40)vt=Math.min(vt,Math.sqrt(2*3*Math.max(0,g-6)))});
 const mm=[p[0],p[1],p[2],2.3,.95];[2,4].forEach(d=>{const q=rtP(K.u+d);if(obbHit([q[0],q[1],q[2],2.4,1],mm))vt=0});      // 你挡在它前面：停下（不会穿过去）
 if(K.crash)vt=0;
 K.v=K.v>vt?Math.max(vt,K.v-4*dt):Math.min(vt,K.v+2*dt);K.u+=K.v*dt;const q=rtP(K.u);place(K.c,q[0],q[1],q[2],0);
 const on=K.u<RTL&&(t*3|0)%2===0;K.sg.forEach(m=>m.visible=on);
 if(q[0]<-160){K.c.visible=false;K.gone=true}}
if(NOSTOP)window.SITDEF={key:'rt_sit_stop-nostop',item:'hard|',list:['对面直行车流：等空档','对向右转车：它先转，你再左转'],when:()=>DIFF==='hard'&&!window.MOCK};      // 困难的情况：上方标题菜单可以单独选
function turnPath(){if(AW4){const Rr=6.3,zc=R.z,zs=Math.min(Math.max(zc,ZE-Rr),ZE-Rr),pts=[[XL,zc]];if(zs>zc+.3)pts.push([XL,zs]);for(let i=1;i<=24;i++){const a=i/24*Math.PI/2;pts.push([XL+Rr-Rr*Math.cos(a),zs+Rr*Math.sin(a)])}pts.push([160,ZE]);      /* 四面停牌：右转进往东的车道 */
  const P0=path(pts),f=u=>{const a=P0(u),b=P0(Math.max(0,u-1)),c=P0(Math.min(P0.len-.01,u+1));return[a[0],a[1],Math.atan2(c[0]-b[0],c[1]-b[1])]};f.len=P0.len;f.st=zs>zc+.3?zs-zc:0;f.arcEnd=f.st+Rr*Math.PI/2;return f}const zc=R.z,zs=Math.max(zc,-5.2),Rr=ZWB-zs,pts=[[XL,zc]];      /* 直着开到司机肩膀快对齐横路路边才开始转（弧不要太急） */if(zs>zc+.3)pts.push([XL,zs]);
 for(let i=1;i<=24;i++){const a=i/24*Math.PI/2;pts.push([XL-Rr+Rr*Math.cos(a),zs+Rr*Math.sin(a)])}pts.push([-90,ZWB]);
 const P0=path(pts),f=u=>{const a=P0(u),b=P0(Math.max(0,u-1)),c=P0(Math.min(P0.len-.01,u+1));return[a[0],a[1],Math.atan2(c[0]-b[0],c[1]-b[1])]};f.len=P0.len;f.st=zs>zc+.3?zs-zc:0;f.arcEnd=f.st+Rr*Math.PI/2;return f}
// 预测：如果现在开始转，接下来 8 秒会不会和横路的车冲突
//  · 横穿它的车道时：它不减速，开到你刚离开的地方，时间差不到 1.2 秒，就算抢行（不安全）
//  · 并进它的车道、在它前面开时：它要用超过 4 m/s² 的力度刹车才不追尾，就算不安全（它会按实际情况减速跟车）
function predict(){const P=turnPath();let u=0,v=Math.max(R.v,0),res=null;
 const cars=R.cars.map(c=>({o:c,x:c.x,z:c.z,dir:c.dir,v:c.cv,x0:c.x}));
 for(let t=0;t<8&&!res;t+=.1){const vt=u<P.arcEnd?6:11;v=Math.min(vt,v+2.2*.1);u+=v*.1;const q=P(Math.min(u,P.len-.01)),me=[q[0],q[1],q[2],2.3,.95];
  for(const c of cars){const ch=c.dir>0?Math.PI/2:-Math.PI/2,same=Math.sin(q[2])*c.dir>.7,g=(q[0]-c.x)*c.dir-4.6;let bad=false;
   if(same){if(g>-1&&g<45&&Math.abs(q[1]-c.z)<1.6){const ov=v,cl=Math.max(0,c.v-ov),dec=cl*cl/(2*Math.max(.5,g-3));if(dec>4)bad=true;
      const need=ov+Math.sqrt(2*6*Math.max(0,g-3));if(need<c.v)c.v=Math.max(need,c.v-.6)}}
   else{const ext=c.v*1.2;bad=Math.abs(c.x-q[0])<ext+8&&obbHit(me,[c.x+c.dir*ext/2,c.z,ch,2.3+ext/2,.95])}
   if(!bad)bad=Math.abs(c.x-q[0])<6&&obbHit(me,[c.x,c.z,ch,2.3,.95]);
   c.x+=c.dir*c.v*.1;
   if(bad){res={why:c.dir>0?'unsafeL':'unsafeR',x:c.x0,z:c.z,dist:Math.abs(c.x0-XL),kmh:Math.round(c.o.cv*3.6)};break}}}
 return res}
// 横路停牌后的车（要直行横过你这条路）：等你（你没有停牌，路权高）；你转过去、离开了它的路线，它才走。
// 你在路口停下来让它（对面没车、没行人），等一会儿它就先走——这算你不清楚路权
function wStep(dt,p,fz){const W=R.W,t=R.t;
 const oncNear=R.onc.some(c=>c.z>-12&&c.z<50);
 const mine4=bc4([p[0],p[1],p[2],2.3,.95]),inPath=mine4.some(q=>q[1]>ZE-1.6&&q[1]<ZE+1.6&&q[0]>W.x-1&&q[0]<RW+4);
 if(W.st==='app'){const dW=W.xs-W.x;      /* 按你大概几秒后到路口，安排它比你早约 1.2 秒慢慢停下 */
  let tA;if(R.mode==='turn'||R.stopped)tA=dW/6;else{let z=fz,v=R.v,tt=0;while(z<LIM()-1.5&&tt<40){const vt=Math.min(11.1,Math.sqrt(2.8*2.8+2*.6*Math.max(0,LIM()-3-z)));v=v>vt?Math.max(vt,v-2.5*.05):Math.min(vt,v+1.5*.05);z+=Math.max(v,.3)*.05;tt+=.05}tA=Math.max(1.5,tt-1.2)}
  W.v=dW<.05?0:Math.min(14,2*dW/tA,W.v+2*dt);W.x+=W.v*dt;if(dW<.05||W.v<.05&&dW<.6){W.x=W.xs;W.v=0;W.st='wait'}place(W.c,W.x,ZE,Math.PI/2,0);return}
 if(W.st==='wait'){
  const near=R.mode!=='turn'&&fz>SL-45;      /* 你快到路口了：它等你 */
  const gone=R.mode==='turn'&&!inPath&&p[0]<XL-1;      /* 你已经转过去、离开了它的路线 */
  const fNear=R.F&&!R.F.gone&&R.F.z>-50&&R.F.z<6;      /* 后面那辆直行车快到／正在过路口：它先等 */
  if(gone){W.clrT=W.clrT==null?t:W.clrT;if(t-W.clrT>.8&&!oncNear&&!fNear)W.st='go'}
  if(!near&&R.mode!=='turn'&&fz<SL-45&&!oncNear&&t>4&&false)W.st='go'}
 if(W.st==='go'){let vt=8;const ahead=mine4.filter(q=>q[1]>ZE-1.4&&q[1]<ZE+1.4&&q[0]>W.x);if(ahead.length){const g=Math.min(...ahead.map(q=>q[0]))-W.x-2.3;if(g<10)vt=Math.max(0,(g-1.5)*1.2)}
  W.v=W.v>vt?Math.max(vt,W.v-6*dt):Math.min(vt,W.v+2*dt);W.x+=W.v*dt;if(W.x>200){W.c.visible=false;W.st='gone'}}
 place(W.c,W.x,ZE,Math.PI/2,0)}
// 对面直行车：如果现在开始转，它不减速开过来，会不会撞上（它前面留出 1.2 秒的距离）
function predO(P0,u0){if(!NOSTOP)return null;const P=P0||turnPath();let u=u0||0,v=Math.max(R.v,0),res=null;const cs=R.onc.map(c=>({o:c,z:c.z,v:c.cv}));
 for(let t=0;t<8&&!res;t+=.1){const vt=u<P.arcEnd?6:11;v=Math.min(vt,v+2.2*.1);u+=v*.1;const q=P(Math.min(u,P.len-.01)),me=[q[0],q[1],q[2],2.3,.95];
  for(const c of cs){const ext=c.v*1.2;if(Math.abs(c.z-q[1])<ext+10&&obbHit(me,[-XL,c.z-ext/2,Math.PI,2.3+ext/2,.95])){res={x:-XL,z:c.o.z,dist:Math.max(0,c.o.z-(P0?P(Math.min(u0||0,P.len-.01))[1]+FR:front())),kmh:Math.round(c.o.cv*3.6)};break}c.z-=c.v*.1}}
 return res}
// ---------- 按钮 ----------
function cmd(m){if(!R||R.over||!playing)return;
 if(m==='sig'){R.sig=R.sig?null:AW4?'R':'L';if(R.sig){R.sigT=R.t;if(R.sigZ==null)R.sigZ=front();tick(true)}$('sg').style.display=R.sig?'block':'none';mk();return}
 if(m==='lookL'||m==='lookR'){R.mirH=false;R.mir0=null;R.look=m==='lookL'?-1:1;R.lookT=R.t;mk();return}
 if(m==='mirC'){R.look=0;R.mir0=R.t;R.mirH=true;mk();return}      // G：看中镜（按住一直看）
 if(R.mode==='turn'){if(m==='stop'||m==='go'){R.tStop=m==='stop';mk()}return}      /* 已经开始转了也可以停下等（看到行人、来车），再按行驶接着转 */
 if(NOSTOP&&m==='stop'){R.goReq=false;mk();return}      /* 没有停牌：这个键是“取消转弯”——车照样开到路口边停住等 */
 if(NOSTOP&&m==='go'&&front()<LIM()-12){R.goReq=true;R.stopReq=false;R.stopT=null;if(R.stopped)R.stopped=false;mk();return}      /* 离路口还远就按了转弯：开到路口边直接转过去（可以再按“取消转弯”） */
 if(m==='stop'&&S1&&!R.stopReq&&!R.stopped&&!R.creep&&front()<SL-15){flash('离停车线还远，快到时再停');return}      /* 停牌路口：离停车线 15 米以外按停车不管用（系统控制车速，玩家只管停在哪） */
 if(m==='stop'){if(!R.stopReq&&!R.stopped&&!R.creep){const fz=front(),tg=NOSTOP?fz+R.v*R.v/(2*3)+.1:SL-.3,dA=tg-fz;      /* 没有停牌：按了就在原地慢慢停住（不是开到路口才停） */      /* 和红灯停车一样：来得及就正好停在人行横道前，来不及就就地急停 */
   if(S1){R.stopT=fz+R.v*R.v/(2*3);R.stopA=3}else if(dA>R.v*R.v/(2*5)+.2){R.stopT=tg;R.stopA=NOSTOP?3:5}else{R.stopT=fz+R.v*R.v/14;R.stopA=7}}      /* 单面停牌：不再自动对准人行横道，按下时在哪就在那附近停（滑行时约半米） */
  R.stopReq=true;R.creep=false;mk();return}
 if(m==='creep'){if(R.v<.6&&(R.stopped||R.everStop)){if(pedNear())pedEv();R.creep=true;R.stopReq=false;mk()}else if(R.stopReq&&R.v<2.5)R.creepQ=true;else flash('先停车，再前移');return}      /* 正在停：按住前移，车一停稳就开始前移 */      /* 停稳过一次以后：前移、停、再前移都可以（不用等车完全停住；同时按着观察键也行） */
 if(m==='go'){if(NOSTOP&&front()<LIM()-12){if(R.stopReq||R.stopped){R.stopReq=false;R.stopped=false;R.stopT=null;mk()}return}startTurn()}}      /* 没有停牌：离路口还远时按“转弯”只是接着慢慢往前开，到路口边还是会停住，再按一次才转 */      /* 没有停牌：离路口还远时按行驶只是接着慢慢往前开 */
function cmdUp(m){if(!R)return;if(m==='mirC')R.mirH=false;if((m==='lookL'&&R.look<0)||(m==='lookR'&&R.look>0)){R.lookUp=R.t;mk()}if(m==='creep'){R.creepQ=false;if(R.creep){R.creep=false;R.stopReq=true;mk()}}}
addEventListener('keydown',e=>{if(e.repeat)return;const k={ArrowLeft:'lookL',ArrowRight:'lookR',s:'stop',c:'creep',g:'go',l:'sig'}[e.key];if(k)cmd(k)});
addEventListener('keyup',e=>{const k={ArrowLeft:'lookL',ArrowRight:'lookR',c:'creep'}[e.key];if(k)cmdUp(k)});
function lookedLR(){const t0=Math.min(R.stop1!=null?R.stop1-1:R.t,R.t-20);return R.lookL>t0&&R.lookR>t0}      /* 停下来以后（第一次停稳起算，或最近 20 秒内）左、右都看过就算；中途前移、再停不用重新看 */
function startTurn(){const t=R.t;if(pedNear())pedEv();
 if(GLT()){const t1=R.stop1!=null?R.stop1:t;if(!(R.mC1!=null&&R.mC1<=t1+.5))ev('gMirA');if(!(R.lookL>-9))ev('gBlindA')}      // G：停车前（接近时）看中镜；转之前看过左侧（左盲点、左边人行道）
 if(AW4){if(!R.everStop)ev('noStop');if(R.sig!=='R')ev('noSig');if(!lookedLR())ev('noLook');
  if((R.stop1==null?R.A.some(a=>a.tStop!=null&&a.st!=='gone'&&!cleared(a)&&!halfDone(a)):!myTurn())||R.A.some(a=>a.st==='go'&&aIn(a)&&!halfDone(a))){      /* 没停车就滑过去：只有当时已经有车停在路口等，才算没按顺序让 */const a=R.A.find(b=>b.st!=='gone'&&!cleared(b));ev('yield4',a?{focus:a.P(a.u),add:'（红圈是那辆比你先停下的车）'}:{})}
  R.turnP=turnPath();R.u=0;R.mode='turn';R.stopReq=false;R.creep=false;mk();banner('右转','');return}
 if(NOSTOP){if(!R.sig)ev('noSig');const tl=Math.max(-8,t-20);if(!(R.lookL>tl||R.lookR>tl))ev('noLookN');else if(GSTD()&&R.E&&R.E.st!=='gone'&&R.E.x<R.E.xs+40&&!(R.lookR>tl))ev('gLookRN');R.chkO=true;      /* 对面来车：等车真的开始转弯（离开直线）时再判断；横路人行横道上有行人时系统会停在人行横道前等，不算错 */
  R.turnP=turnPath();R.u=0;R.mode='turn';R.stopReq=false;R.creep=false;mk();banner('左转','');return}
 if(!R.everStop)ev('noStop');
 if(!R.sig)ev('noSig');
 const pe=[];if(!lookedLR())pe.push(['noLook']);
 if(blind())pe.push(['blindGo']);
 const pr=predict();if(pr)pe.push([pr.why,{focus:[pr.x,pr.z],add:`（当时这辆车离路口约 ${Math.round(pr.dist)} 米，车速约 ${pr.kmh} km/h，约 ${(pr.dist/Math.max(1,pr.kmh/3.6)).toFixed(1)} 秒就到）`}]);
 R.pendEv=pe;      /* 先记下，车真正开始转弯时才算；还在直行段就又停下来观察＝等于前移，不算 */
 R.turnP=turnPath();R.u=0;R.mode='turn';R.stopReq=false;R.creep=false;mk();banner('左转','')}
// ---------- 每一帧 ----------
function step(dt){if(!playing||R.over)return;R.t+=dt;gt=R.t;const t=R.t;
 if(!R.b0&&t>=.6){R.b0=1;banner(AW4?'考官：前面停牌路口右转':NOSTOP?'考官：前面路口左转（turn left at the next intersection）':'考官：前面停牌路口左转','#ffe27a',1)}
 const fz=front();
 if(NOSTOP&&!window.MOCK&&R.mode!=='turn'){if(!R.h1&&t>4){R.h1=1;banner('你来控制转弯时机','#ffe27a')}}      /* 单项练习才有文字提示；考试里不提示该怎么做 */
 if(R.mode!=='turn'){
  // 车速：平常 40；离人行横道 25 米内自己慢到 20 左右（准备停车）；按停车就停；前移时很慢
  let vt=NOSTOP?Math.min(11.1,Math.sqrt(2.8*2.8+2*.6*Math.max(0,LIM()-3-fz))):vApp(fz);      /* 没有停牌：离路口约 100 米开始均匀减速（约 0.6 m/s²），一直减到路口边才到很慢（约 10 km/h），不在远处慢慢溜 */      /* 没有停牌：指令后系统帮你减到很慢（约 10 km/h），停不停、走不走你来 */
  if(R.stopReq){if(R.stopT!=null){const dS=R.stopT-fz;vt=dS>.05?Math.min(vt,Math.sqrt(2*R.stopA*dS)):0}else vt=0}if(R.creep)vt=1.3;if(R.stopped&&!R.creep)vt=0;
  // 一直不停车：冲过人行横道时算严重错误，系统帮你在路边停下
  if(!NOSTOP&&!R.everStop&&!R.stopReq&&fz>(AW4?SL+.3:CW1+.3)&&R.v>.5&&!R.ns){      /* 单面停牌：车头开过整条人行横道还没按停车，才算没停（在人行横道上按停车，算停了，只是位置不对） */R.ns=1;ev('noStop');if(AW4&&R.A.some(a=>a.tStop!=null&&a.st!=='gone'&&a.st!=='go'))honk();startTurn();return}      /* 没按停车：车不会自己停，照样滑过去转弯（rolling stop）。四面停牌：已经停在路口等的车会按喇叭 */      /* 单面停牌：没按停车，车不会自己停，照样慢慢滑过去左转（rolling stop），停不停、停在哪由你控制 */      /* 按了停车、正在刹车的不算没停：停在哪里再判断位置 */
  const lim=LIM();      // 前移最远到这里（再往前就进了横路的车道）
  if(fz>lim-.2&&(R.creep||!R.stopReq)){vt=0;if(R.creep){R.creep=false;R.stopReq=true;flash('已经到横路边上了，不能再往前');mk()}}
  if(fz>lim-3&&!R.stopReq&&!R.creep&&!R.stopped)vt=Math.min(vt,Math.sqrt(2*4*Math.max(0,lim-fz)));
  if(NOSTOP&&fz>lim-1.5&&!R.stopReq&&!R.creep&&!R.stopped){if(R.goReq){startTurn();return}R.stopReq=true;R.stopT=fz+R.v*R.v/(2*3)+.1;R.stopA=3;mk()}      /* 没有停牌：到路口边没按停车，也不会自己突然转——车在路口边停住，等你按“转弯”才转（考的是什么时候转：抢在直行车前面转就是没让行） */
  const a=R.v>vt?(R.stopReq?(R.stopT!=null?(R.stopA||4)+1:4):2.5):1.5;R.v=R.v>vt?Math.max(vt,R.v-a*dt):Math.min(vt,R.v+a*dt);
  R.z+=R.v*dt;
  // 停稳
  if(R.v<.05&&!R.stopped&&R.stopReq){R.stopT=null;R.stopped=true;if(R.stop1==null)R.stop1=t;R.everStop=true;R.lastStop=t;R.v=0;
   if(R.firstStop){R.firstStop=false;if(NOSTOP){}else if(!R.ns){if(fz>SL+.3){ev('stopOnCross');R.cwStop=1}}      /* 停得离人行横道（停车线）远不算错：驾驶座上看，车头前面几米的地面被引擎盖挡住，很容易停远；之后可以前移 */if(NOSTOP){}else banner(AW4?'你来控制转弯时机':'你来控制前移和转弯时机','#ffe27a')}}
  if(R.creepQ&&R.stopped){R.creepQ=false;if(pedNear())pedEv();R.creep=true;R.stopReq=false;mk()}
  if(R.creep&&R.v>.1)R.stopped=false;
  if(R.sig&&R.sigZ!=null&&!R.ls&&R.sigZ>SL-15){R.ls=1;ev('lateSig')}
  // 有安全空档、看得清、两边都看过，却一直不走
      /* 停在路口：对面没车、没行人，等了 8 秒还不转 */
  if(!AW4&&!NOSTOP&&R.stopped&&((t*4|0)!==(R.lastP||0))){R.lastP=t*4|0;const ok=!pedNear()&&!predict()&&!blind()&&lookedLR();R.safeT=ok?R.safeT+.25:R.safeT;if(R.safeT>5&&!R.ev.some(e=>e.key==='hesitate')){ev('hesitate');honk()}}      /* 该走不走：后车按喇叭，延误交通（严重） */
 }else{const P=R.turnP;if(R.tArc==null&&R.u>=P.arcEnd)R.tArc=t;let vt=R.u<P.arcEnd?6:(AW4&&meIn()?7:11);if(R.tStop)vt=0;if(NOSTOP&&R.chkO&&R.u>=(P.st||0)-.2&&R.v>.3){R.chkO=false;const po=predO(P,R.u);if(rtBlocks()){const q=rtP(R.RT.u);ev('rtYield',{focus:[q[0],q[1]]});honk()}      /* 没让对向右转车：后车按喇叭，严重错误；同时不再另判“对面来车太近” */
   if(po&&!rtBlocks())ev('unsafeO',{focus:[po.x,po.z],add:`（当时那辆车离你约 ${Math.round(po.dist)} 米，车速约 ${po.kmh} km/h）`})}if(NOSTOP&&ped2In()&&!R.p2J&&R.v>.3){const q0=P(Math.min(R.u+2.3,P.len-.01));if(q0[0]<CW1+.3&&q0[0]>CW0-1){R.p2J=1;ev('pedYield',{focus:[PX2,R.ped2.z],add:'（红圈是那位行人）'})}}      /* 横路人行横道上有行人还开进人行横道：没让行人（严重）。系统不替你停车，停不停由你；行人会停下躲开你的车 */
 if(NOSTOP&&R.RT&&!R.RT.gone){const b=rtBox();[2.5,4.5].forEach(d=>{const q=P(Math.min(R.u+d,P.len-.01));if(obbHit([q[0],q[1],q[2],2.4,1],b))vt=0});const p1=me();if(b[0]<p1[0]&&Math.abs(b[1]-p1[1])<1.5&&Math.abs(p1[2]-1.5*Math.PI)<.5)vt=Math.min(vt,Math.max(0,(p1[0]-b[0]-9)*1.2))}      /* 对向右转车挡着／在你前面：停下或跟着（不会穿过去） */
 if(NOSTOP&&R.W&&R.W.st==='go'&&R.W.x>-RW-3&&R.W.x<RW+3){const p0=me(),q=P(Math.min(R.u+4,P.len-.01));if(obbHit([q[0],q[1],q[2],2.4,1],[R.W.x,ZE,Math.PI/2,2.3,.95]))vt=0}      /* 横路的车正横过路口：先停（不会撞上） */if(AW4){const qq=P(Math.min(R.u+2.5,P.len-.01));R.A.forEach(a=>{if(a.st==='gone')return;const q=a.P(a.u);if(obbHit([qq[0],qq[1],qq[2],2.4,1],[q[0],q[1],q[2],2.3,.95]))vt=0})}      /* 你前面有车挡着：先停（不会穿过去） */
  if(R.pendEv){if(R.u>=(P.st||0)-.3){R.pendEv.forEach(e=>ev(e[0],e[1]));R.pendEv=null}
  else if(R.tStop&&R.v<.05){const z=me()[1];R.pendEv=null;R.mode='app';R.z=z;R.turnP=null;R.u=0;R.tStop=false;R.v=0;R.stopped=true;R.stopReq=true;R.lastStop=t;mk();return}}      /* 按了行驶、还没开始转又停下：回到路口前停着的状态（相当于前移），刚才的判断作废，再按行驶时重新判断 */
  R.v=vt<R.v?Math.max(vt,R.v-7*dt):Math.min(vt,R.v+2.2*dt);R.u+=R.v*dt;if(AW4?me()[0]>45:me()[0]<(GLT()?-75:-45)){finish();return}      /* G：转完多开一段，有时间看中镜 */}
 // 看左／看右：按住一直看，点一下也会看一眼（至少 0.6 秒）
 if(R.look&&R.lookUp>=R.lookT&&t-R.lookT>.6){R.look=0;mk()}
 if(R.mir0!=null&&!R.mirH&&t-R.mir0>.9)R.mir0=null;
 {const on=R.mir0!=null,yt=on?MYAW:R.look*1.25,pt=on?MPIT:0;R.noZ=!on;if(on){R.yaw+=(yt-R.yaw)*Math.min(1,dt*5);R.pit=(R.pit||0)+(pt-(R.pit||0))*Math.min(1,dt*5);R.sac=null}else SACC(R,yt,dt,0);      /* 看左／看右：眼睛跳过去、定住，不变焦（不缩头） */if(on&&Math.abs(R.yaw-MYAW)<.08){R.mC=t;if(R.mC1==null)R.mC1=t}}      /* 中镜：看到了就记下时间 */
 const yt=R.yaw;if(R.yaw<-1)R.lookL=t;if(R.yaw>1)R.lookR=t;
 // 横路的车：跟前车；你挡在它车道上就刹车、按喇叭
 // 行人：车头离人行横道 35 米时出现，正好在你停下来前后走到你车前
 if(NOSTOP)ped2Step(dt,fz);if(!AW4)folStep(dt);
 if(!NOSTOP&&R.pedOn&&!R.ped&&R.stop1!=null&&R.t>R.stop1+(R.pedDl||(R.pedDl=.8+Math.random()*1.2))){const dir=Math.random()<.5?1:-1,o=ped(PCOL[Math.random()*5|0]);live.push(o);scene.add(o);R.ped={o,dir,x:-dir*(RW+6.5+Math.random()),v:1.25+Math.random()*.3,ph:0}}      /* 你停稳以后 1～2 秒，行人才从路角的灌木后面走出来，走上人行横道 */
 if(R.ped){const P=R.ped,blk=fz>CW0+.3&&R.mode!=='turn'&&Math.abs(P.x-XL)<4.5;const zt=blk?(fz<-4.8?fz+.9:fz-2*FR-1.1):(CW0+CW1)/2;if(blk&&R.cwStop&&R.v<.3&&!R.pbJ){R.pbJ=1;const k=R.ev.findIndex(e=>e.key==='stopOnCross');if(k>=0)R.ev.splice(k,1);ev('pedBlock',{focus:[P.x,P.z],add:'（红圈是那位行人）'})}      /* 第一次就停在人行横道上、行人只好绕过去：严重错误（替换掉“压到人行横道”这一条小错） */      /* 车停在人行横道上：行人只好从车头前面绕过去（你确实挡住了他）；车已经挪到横路边上时，从车后面绕 */P.z=P.z==null?zt:P.z+Math.max(-1.2*dt,Math.min(1.2*dt,zt-P.z));P.x+=P.dir*P.v*dt;      P.ph+=dt*P.v*4.2;const sw=Math.sin(P.ph)*.5;P.o.userData.l.rotation.x=sw;P.o.userData.r.rotation.x=-sw;P.o.userData.al.rotation.x=-sw*.8;P.o.userData.ar.rotation.x=sw*.8;
  place(P.o,P.x,P.z,P.dir>0?Math.PI/2:-Math.PI/2,.12);if(Math.abs(P.x)>60){scene.remove(P.o);R.ped=null;R.pedOn=false}
  if(R.mode!=='turn'&&R.v>.3&&fz>CW0-.2&&Math.abs(P.x-XL)<2.6&&P.z>fz-1.5)pedEv()}      /* 开着车压到正在你车前走的行人前面 */
 if(AW4)aStep(dt);
 const p=me();
 R.cars.forEach(c=>{if(c.crash){c.cv*=Math.max(0,1-3*dt);c.x+=c.dir*c.cv*dt;return}let vt=c.v;
  R.cars.forEach(o=>{if(o===c||o.dir!==c.dir)return;const g=(o.x-c.x)*c.dir-4.6;if(g>-1&&g<60)vt=Math.min(vt,Math.sqrt(o.cv*o.cv+2*4*Math.max(0,g-Math.max(6,FGAP(o.cv)))))});
  const g=(p[0]-c.x)*c.dir-4.6;if(g>-1&&g<45&&Math.abs(p[1]-c.z)<2.4){const need=Math.sqrt(Math.max(0,2*6*Math.max(0,g-3)));if(need<vt){if((c.cv*c.cv)/(2*Math.max(.5,g-3))>3&&!c.hk){c.hk=true;honk()}vt=need}}
  c.cv=c.cv>vt?Math.max(vt,c.cv-7*dt):Math.min(vt,c.cv+1.8*dt);c.x+=c.dir*c.cv*dt;
  if(c.dir>0&&c.x>240)Object.assign(c,{x:-240-Math.random()*60,hk:false});if(c.dir<0&&c.x<-240)Object.assign(c,{x:240+Math.random()*60,hk:false})});
 if(NOSTOP)rtStep(dt,p,fz);
 if(NOSTOP)idleStep(dt,fz);
 if(NOSTOP&&R.E&&R.E.st!=='gone')eStep(dt,p,fz);
 if(NOSTOP&&R.W&&R.W.st!=='gone')wStep(dt,p,fz);
 if(NOSTOP&&R.F&&!R.F.gone){const F=R.F,cs=bc4([p[0],p[1],p[2],2.3,.95]),inL=cs.filter(q=>Math.abs(q[0]-XL)<1.6);      /* 后面跟的车：保持约 10 米；你转走了它就直行过路口 */
  const g=inL.length?Math.min(...inL.map(q=>q[1]))-F.z-2.3:99,vt=Math.max(0,Math.min(11.1,(inL.length?R.v:11.1)+.5*(g-10)));let v2=vt;if(R.W&&R.W.st==='go'&&R.W.x>-RW-4&&R.W.x<RW+4&&F.z<ZE-3)v2=Math.min(v2,Math.sqrt(2*4*Math.max(0,ZE-7-F.z)));F.v=F.v>v2?Math.max(v2,F.v-4*dt):Math.min(v2,F.v+1.5*dt);if(g<3)F.v=0;F.z+=F.v*dt;place(F.c,XL,F.z,0,0);if(F.z>220){F.gone=1;F.c.visible=false}}
 // 对面直行车：跟前车；你挡在它的车道上就刹车（不会穿过你）
 if(NOSTOP)R.onc.forEach(c=>{if(c.crash){c.cv*=Math.max(0,1-3*dt);c.z-=c.cv*dt;place(c.c,c.x,c.z,Math.PI+(c.spin||0),0);return}let vt=c.v;
  if(R.RT&&!R.RT.gone){const K=R.RT,q=rtP(K.u),rx=q[0]-Math.sin(q[2])*2.2,rz=q[1]-Math.cos(q[2])*2.2;if(rx>-3.4){const g=c.z-rz-2.3;if(g>-1&&g<60)vt=Math.min(vt,Math.sqrt(2*4*Math.max(0,g-6)))}}      /* 前面的右转车停下等行人：后面的车也停 */
  R.onc.forEach(o=>{if(o===c)return;const g=c.z-o.z-4.6;if(g>-1&&g<60)vt=Math.min(vt,Math.sqrt(o.cv*o.cv+2*4*Math.max(0,g-Math.max(6,FGAP(o.cv)))))});
  const cs=bc4([p[0],p[1],p[2],2.3,.95]),inL=cs.filter(q=>q[0]<-XL+1.25+.3&&q[0]>-XL-1.25-.3);if(inL.length){const g=c.z-Math.max(...inL.map(q=>q[1]))-2.3;if(g>-1&&g<45){const need=Math.sqrt(Math.max(0,2*6*Math.max(0,g-2.5)));if(need<vt){if(c.cv*c.cv/(2*Math.max(.5,g-2.5))>3&&!c.hk){c.hk=true;honk()}vt=need}}}
  c.cv=c.cv>vt?Math.max(vt,c.cv-7*dt):Math.min(vt,c.cv+1.8*dt);c.z-=c.cv*dt;if(c.z<-250)Object.assign(c,{z:Math.max(260,...R.onc.map(o=>o.z+30))+Math.random()*80,hk:false});
  place(c.c,c.x,c.z,Math.PI,0);c.c.visible=Math.abs(c.z)<300});
 // 相撞
 if(!R.crash){const mm=[p[0],p[1],p[2],2.3,.95];const H=R.cars.find(c=>Math.abs(c.x-p[0])<8&&Math.abs(c.z-p[1])<6&&obbHit(mm,[c.x,c.z,c.dir>0?Math.PI/2:-Math.PI/2,2.3,.95]))||(R.onc||[]).find(c=>Math.abs(c.z-p[1])<6&&obbHit(mm,[c.x,c.z,Math.PI,2.3,.95]))||(R.W&&R.W.st!=='gone'&&obbHit(mm,[R.W.x,ZE,Math.PI/2,2.3,.95])?R.W:null)||(R.RT&&!R.RT.gone&&obbHit(mm,rtBox())?R.RT:null)||(R.E&&R.E.st!=='gone'&&obbHit(mm,[R.E.x,ZWB,-Math.PI/2,2.3,.95])?R.E:null);
  if(H){if(H.dir||H.x===-XL){H.crash=true;H.spin=.3}R.crash={t};R.v=0;crashSnd();CTIP(TT(TXT.crash[0]),(R.onc||[]).includes(H)?'对面来车，请确认安全车距':H===R.RT?'此处右转车路权更高！':null);ev('crash')}      /* 无停牌：撞上对面直行车／对面右转车 */
  if(AW4&&!R.crash){const A=R.A.find(a=>{if(a.st==='gone')return false;const q=a.P(a.u);return obbHit(mm,[q[0],q[1],q[2],2.3,.95])});if(A){R.crash={t};R.v=0;A.v=0;A.st='gone2';crashSnd();CTIP(TT(TXT.crash[0]),'四面停牌，请按先停先走的顺序');ev('crash')}}}
 if(R.crash){R.v=0;if(t-R.crash.t>2.5){finish();return}}}
function finish(){if(R.over)return;if(GLT()&&R.mode==='turn'&&R.turnP&&!R.crash&&!(R.mC!=null&&R.tArc!=null&&R.mC>=R.tArc-.5))ev('gMirC');R.over=true;R.sig=null;$('sg').style.display='none';const o=$('ov');let h;
 if(!R.ev.length)h='<h2>驾驶总结</h2><div class="st">★★★</div><p>'+(AW4?'在人行横道前完全停车，看了左右，让比你先停下的车先走，轮到你时打着右转灯果断右转，做得很好。':'提前打灯，在人行横道前完全停车，看清左右（看不清时前移再看），找到两边都安全的空档果断左转，做得很好。')+'</p>';
 else h='<h2>驾驶总结</h2><p>这一趟有 '+R.ev.length+' 处需要注意：</p><div class="cards">'+R.ev.map(e=>`<div class="card">${e.img?`<img src="${e.img}">`:''}<b>${e.title}${SER.includes(e.key)?'<span class="tag s">严重</span>':'<span class="tag">扣分项</span>'}</b><span>${e.text}</span></div>`).join('')+'</div>';
 if(NOSTOP&&R.hard&&window.SITUI&&SITUI.cur!=null){SITUI.mark(SITUI.cur);h+=`<p style="color:#666;font-size:13px">${SITUI.curLine()}</p>`;SITUI.refresh()}
 o.innerHTML=`<div class="pn">${h}<br><button id="again">再来一次</button> <button id="home" style="background:#6b7280">返回选择</button></div>`;o.style.display='flex';
 $('again').onclick=()=>{o.style.display='none';newRun(true);playing=true};$('home').onclick=()=>{o.innerHTML=HOME;o.style.display='flex';bindHome()}}
// ================= 渲染循环 =================
let last=0,fovH=FOVD;
MRL.rt.setSize(512,256);MRR.rt.setSize(512,256);
{const vf=h=>2*Math.atan(Math.tan(h/2*Math.PI/180)/2)*180/Math.PI;MRL.c.fov=vf(16);MRL.dir.set(Math.sin(3.6*Math.PI/180),-.03,-1).normalize();MRR.c.fov=vf(24);MRR.dir.set(-Math.sin(7.6*Math.PI/180),-.03,-1).normalize();[MRL,MRR].forEach(m=>m.c.updateProjectionMatrix())}
function placeMine(){const p=me();place(mine,p[0],p[1],p[2],0);mine.userData.bl.forEach(m=>{m.position.x=Math.abs(m.position.x)})}
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0),HY=headS(R,dt);last=ts;step(dt);const bl=Math.sin(ts/1000*15)>0;const p=me();
 R.cars.forEach(c=>{place(c.c,c.x,c.z,(c.dir>0?Math.PI/2:-Math.PI/2)+(c.spin||0),0);c.c.visible=Math.abs(c.x)<260});
 if(AW4)R.A.forEach(a=>{const q=a.P(a.u);place(a.c,q[0],q[1],q[2],0);if(a.st==='gone')a.c.visible=false;if(a.k==='O')a.c.userData.bl.forEach(m=>m.visible=bl&&a.st!=='gone'&&a.u<a.stopAt+16)});
 placeMine();mine.userData.bl.forEach(m=>m.visible=!!R.sig&&bl);
 sunFollow(-p[0],p[1]);if(!sun.target.parent)scene.add(sun.target);
 if(R.sig&&playing&&!R.over){const on=Math.sin(ts/1000*9.4)>0;$('sg').style.opacity=on?1:.15;if(on!==loop.sgOn){loop.sgOn=on;tick(on)}}
 const q=p;
 if(view===1){const h=q[2]+HY.y+yawD,L=10;cam.fov=Math.min(105,2*Math.atan(Math.tan(fovH*Math.PI/360)/cam.aspect)*180/Math.PI);cam.updateProjectionMatrix();
  const ox=.38*Math.cos(q[2]),oz=.38*Math.sin(q[2]),bx0=-q[0]+Math.sin(q[2])*.2,bz0=q[1]-Math.cos(q[2])*.2;const sk=R.crash&&R.t-R.crash.t<.7?(1-(R.t-R.crash.t)/.7)*.12:0;
  cam.position.set(bx0+ox+(Math.random()-.5)*sk,1.25+(Math.random()-.5)*sk,bz0+oz+(Math.random()-.5)*sk);
  cam.lookAt(-q[0]-Math.sin(h)*L+ox,1.25+L*BASEP+HY.p*L,q[1]+Math.cos(h)*L+oz);
  cockpit.visible=true;cockpit.position.set(bx0,1.25,bz0);cockpit.rotation.order='YXZ';cockpit.rotation.y=-q[2];cockpit.rotation.x=0;
  const dh=normA(q[2]-lastH)/Math.max(dt,.001);lastH=q[2];wheel.rotation.z+=((Math.max(-2.6,Math.min(2.6,dh*2.4)))-wheel.rotation.z)*Math.min(1,dt*10)}
 else{cockpit.visible=false;if(cam.fov!==50){cam.fov=50;cam.updateProjectionMatrix()}cam.position.set(0,62,-16);cam.lookAt(0,0,-2)}      /* 俯视：固定在路口上方 */
 $('sp').textContent=Math.round(R.v*3.6);if(cluster)cluster(Math.round(R.v*3.6));
 if(view===1&&((loop.fc=(loop.fc||0)+1)&1)===0){const m=MR[(loop.fc>>1)%MR.length],sa=ren.shadowMap.autoUpdate;cockpit.updateMatrixWorld(true);
  m.c.position.copy(cockpit.localToWorld((m.cp||m.pos).clone()));m.c.lookAt(m.c.position.clone().add(m.dir.clone().transformDirection(cockpit.matrixWorld)));
  cockpit.visible=false;ren.shadowMap.autoUpdate=false;const mv=mine.visible;if(m!==MRI)mine.visible=true;ren.setRenderTarget(m.rt);ren.render(scene,m.c);mine.visible=mv;ren.setRenderTarget(null);ren.shadowMap.autoUpdate=sa;cockpit.visible=true}
 ren.render(scene,cam);requestAnimationFrame(loop)}
rs();newRun(false);setView(1);requestAnimationFrame(loop);
const HOME=$('ov').innerHTML;
function bindHome(){document.querySelectorAll('.md').forEach(b=>b.onclick=()=>{DIFF=b.dataset.diff||'easy';$('ov').style.display='none';newRun(true);playing=true})}
bindHome();
$('hm').onclick=()=>{if(R)R.over=true;playing=false;const o=$('ov');o.innerHTML=HOME;o.style.display='flex';bindHome()};

addEventListener('load',()=>{if(window.SGPAIR)SGPAIR('bstop','bgo',()=>NOSTOP?(R.mode==='turn'?!!R.tStop:!R.goReq):R.mode!=='turn'?(R.stopReq||R.stopped||R.creep):!!R.tStop)});      /* 没有停牌：一上来就是“转弯”，按了以后变成“取消转弯” */      // 停车／行驶合成一个键
