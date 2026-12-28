// ============================================================
// highway-on.js — 项目：进入高速（从匝道弯道开始：系统转弯、你控制车速 → 上坡出弯 → 加速车道提速 → 找空档并入高速）。城市道路那段的代码留着，以后模拟路考连起来用
// ============================================================
// 道路、标线、路边都来自 lib/road2.js（和换线同一条路）；lib/hwy-opt.js 在路的右边加出匝道车道，并在前方挖驶出高速路堑，城市道路平着从上面跨过去
// 路线坐标 (x,z)：x 向右（东）为正，z 向北为正；画到场景里是 (-x, y, z)
const VR=13.9,VF=27.8;      // 50、100 km/h
const H=ROADOPT.hwy,ZDIV=H.ZD,ZA=H.ZA,HY=3.2;      // 高速在 HY 米高的路堤上；匝道在地面，后半程（弯道后半到加速车道开头）上坡到高速的高度
const ZF1=ZA+3.75,ZF2=ZA+7.5,ZF3=ZA+11.25,ZMED=ZA+15.7,ZW1=ZA+20.15,ZW2=ZA+23.9,ZW3=ZA+27.65;      // 高速往东三条车道（右、中、左），中间隔离墙，往西三条
const XL0=8.85,RX=14,RR=55,GP=1.6,AL=1.2*Math.PI/180,XC=RX+RR,ZC=ZA-GP-RR*Math.cos(AL),XE=XC-RR*Math.sin(AL),XJ=XE+GP/Math.tan(AL),XSOL=XJ+30,XEND=XJ+380,XTAP=XEND+80;      /* 出弯时匝道还在高速右边 GP 米外、比高速低；往前 70 米（XJ）一边上坡一边靠过去，和高速连成一片 */      // 匝道车道中心 x=8.85；分出后到 x=14 往北，再右转（半径 55）；加速车道：实线到 XSOL，虚线到 XEND，再 60 米收窄
// 你的路线 P：匝道车道 → 分出匝道 → 弯道（顺着坡往下）→ 加速车道 → 高速右道旁边一直往东。你从右车道出发（P 往左偏 3.6 米），系统自动换进匝道车道
const PP=[[XL0,-700],[XL0,ZDIV],...Array.from({length:60},(_,i)=>{const z=ZDIV+(i+1)/60*50;return[XL0+(RX-XL0)*ss(ZDIV,ZDIV+50,z),z]}),[RX,ZC],
 ...Array.from({length:180},(_,i)=>{const f=(i+1)/180*(Math.PI/2-AL);return[XC-RR*Math.cos(f),ZC+RR*Math.sin(f)]}),[XJ,ZA],[1800,ZA]];      /* 弯道少转 1.2°，出弯后一条直线以很小的角度（1.2°）靠向高速：前方是直的，不会弯来弯去 */
const P0=path(PP),P=u=>{const a=P0(u),b=P0(Math.max(0,u-1.5)),c=P0(Math.min(P0.len-.01,u+1.5));return[a[0],a[1],Math.atan2(c[0]-b[0],c[1]-b[1])]};P.len=P0.len;      // 车头方向用前后 1.5 米的平均：转弯时方向盘平稳
const uAtZ=z=>{for(let u=0;u<P.len;u+=.1)if(P(u)[1]>=z)return u;return P.len},uAtX=x=>{for(let u=0;u<P.len;u+=.1){const q=P(u);if(q[1]>ZC&&q[0]>=x)return u}return P.len};
const UDIV=uAtZ(ZDIV),UARC0=uAtZ(ZC),UARC1=uAtX(XE-.05),UJ=uAtX(XJ);
const yP=u=>u<UDIV?Yart(P(u)[1]):HY*ss(UARC0-40,UARC1,u);      // 你这条路线的高度：匝道前半在地面，弯道前 40 米开始上坡，出弯时已经和高速一样高（出弯后和高速之间只有画线，没有草地）
const ZT=x=>ZA+.3-4.8*ss(XJ,XJ+20,x);      /* 高速路堤顶面右边缘的 z：加速车道之前离右道近，之后让出加速车道和路肩 */
const RS=[],TX0=11.6,TX1=XJ+40;      // 匝道的采样点：地形要贴着匝道两边
const grade=u=>(yP(u+1)-yP(u-1))/2;
const ASP=M(0x6e6e76,{side:T.DoubleSide}),SHO=M(0x8d8d92,{side:T.DoubleSide}),WL=BM(WH),YL=BM(0xf2c12e),CON=M(0xb5b7bb);
// 匝道：左边黄色实线、右边白色实线
{const YF=(x,z,u)=>yP(u),k=u=>ss(UDIV,UDIV+40,u),k2=u=>ss(UJ-40,UJ,u),L=u=>1.7+.55*k(u)-.375*k2(u),Rt=u=>-(1.65+.6*k(u)-.375*k2(u));      /* 弯道结束前 40 米再慢慢收到加速车道的宽度（3.75 米） */      /* 分岔口的匝道宽度和匝道车道一样，40 米内慢慢放宽，路面不会错开 */
 strip(P,UDIV,UJ,Rt,L,.07,ASP,YF);strip(P,UDIV,UARC1,u=>L(u)-.15*k(u)-.05,u=>L(u)+.15*(1-k(u))-.05,.09,YL,YF);strip(P,UARC1,UJ,u=>L(u)-.2,u=>L(u)-.05,.09,WL,YF);      /* 出弯后匝道左边线变成白色实线，和高速右边线慢慢合到一起 */strip(P,UDIV,UJ,u=>Rt(u)+.05,u=>Rt(u)+.2,.09,WL,YF);strip(P,UDIV,UJ,u=>Rt(u)-.3,Rt,.17,M(0xb9bbc0,{side:T.DoubleSide}),YF);
 for(let u=UDIV+20;u<UJ+40;u+=1){const q=P(u),lx=-Math.cos(q[2]),lz=Math.sin(q[2]),l=u<UJ?L(u):1.875,r=u<UJ?Rt(u):-1.875,c=(l+r)/2;RS.push([q[0]+lx*c,q[1]+lz*c,yP(u),(l-r)/2+.35])}}
// 高速（东西向，和地面同一个平面，城市道路从上面的桥跨过去）：往东两条车道 + 加速车道，往西两条车道，路肩，中间隔离墙
{const Y=HY,EL=u=>[u-600,0,Math.PI/2];EL.len=2200;
 const Z=z=>u=>{const q=EL(u);return[q[0],z,q[2]]},o=x=>x+600;
 const band=(z0,z1,mat,y)=>strip(Z((z0+z1)/2),0,2200,-(z1-z0)/2,(z1-z0)/2,Y+y,mat);
 band(ZA+1.875,ZA+13.125,ASP,.03);band(ZA+13.125,ZA+15.1,SHO,.025);band(ZA+16.3,ZA+18.275,SHO,.025);band(ZA+18.275,ZA+29.525,ASP,.03);band(ZA+29.525,ZA+32,SHO,.025);      // 往东三条、左路肩；往西左路肩、三条、右路肩
const zt=ZT;
 strip(Z(ZA),0,2200,u=>zt(u-600)-ZA,1.875,Y+.02,SHO);
 // 路堤：顶面（铺在车道下面）＋两边斜坡到地面
 {const GM=M(0x7fae5a,{side:T.DoubleSide});strip(Z(ZA),0,2200,u=>zt(u-600)-ZA-.6,34,Y-.03,GM);
  const sl=(e,s)=>{const pos=[],idx=[];let k=0;for(let x=-600;x<=1600;x+=x>XJ-40&&x<XJ+40?4:20){if(s<0&&x>TX0&&x<TX1){if(k){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,GM);m.receiveShadow=true;scene.add(m)}pos.length=0;idx.length=0;k=0;continue}const z=e(x);pos.push(-x,Y-.03,z,-x,-.05,z+s*2.4*HY);if(k)idx.push(k-2,k-1,k,k-1,k+1,k);k+=2}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,GM);m.receiveShadow=true;scene.add(m)};
  sl(x=>zt(x)-.6,-1);sl(()=>ZA+34,1)}
// 匝道旁边的地形（高度场）：远处是高速路堤的斜坡（往南 1:2.4 斜到地面），靠近匝道的地方贴着匝道的高度，离开路边再按 1:2.4 往上或往下接回去
{const GM=M(0x7fae5a,{side:T.DoubleSide}),S=2.4,x0=TX0,x1=TX1+2,z0=ZC-20,z1=ZA+.4,dx=1.5,dz=1.5,nx=Math.ceil((x1-x0)/dx),nz=Math.ceil((z1-z0)/dz),pos=[],idx=[];
 const emb=(x,z)=>{const e=ZT(x)-.6;return z>=e?HY-.03:Math.max(-.05,HY-.03-(e-z)/S)};
 const hgt=(x,z)=>{let h=emb(x,z),bd=1e9,b=null;for(const r of RS){const d=(r[0]-x)*(r[0]-x)+(r[1]-z)*(r[1]-z);if(d<bd){bd=d;b=r}}if(!b)return h;const e=Math.max(0,Math.sqrt(bd)-b[3]),yr=b[2]-.04;return Math.min(Math.max(h,yr-e/S),yr+e/S)};
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*dx,z=Math.min(z1,z0+j*dz);pos.push(-x,hgt(x,z),z);if(i&&j){const k=j*(nx+1)+i;idx.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,GM);m.receiveShadow=true;scene.add(m)}
 strip(Z(ZA),o(XJ),o(XEND),-1.875,1.875,Y+.031,ASP);
 strip(Z(ZA),o(XE-1),o(XJ),u=>{const x=u-600;return-GP*(1-Math.min(1,Math.max(0,(x-XE)/(XJ-XE))))+2.25-.375*ss(XJ-40,XJ,x)-.1},1.9,Y+.028,ASP);      // 出弯后匝道和高速之间：铺满路面（两条白线中间），不是草地
 {const T0=o(XEND),T1=o(XTAP);strip(Z(ZA),T0,T1,u=>-1.875+3.75*(u-T0)/(T1-T0),1.875,Y+.032,ASP)}
 strip(line(XEND,ZA-1.8,XTAP,ZA+1.8),0,Math.hypot(XTAP-XEND,3.6),-.08,.08,Y+.06,WL);
 for(let x=-600;x<1600;x+=100){const w=new T.Mesh(new T.BoxGeometry(100,.85,.5),CON);w.position.set(-(x+50),Y+.425,ZMED);scene.add(w)}      // 隔离墙
 // 标线：往东左边黄线、车道之间虚线；加速车道和右道之间：先实线后虚线，虚线一直画到加速车道收窄的尽头
 strip(Z(ZA+13.05),0,2200,-.08,.08,Y+.06,YL);dashes(Z(ZA+5.625),0,2200,0,.2,Y+.06,WL,3,9);dashes(Z(ZA+9.375),0,2200,0,.2,Y+.06,WL,3,9);
 strip(Z(ZA+1.875),0,o(XJ),-.08,.08,Y+.06,WL);strip(Z(ZA+1.875),o(XJ),o(XSOL),-.1,.1,Y+.06,WL);dashes(Z(ZA+1.875),o(XSOL),o(XTAP),0,.2,Y+.06,WL,1.5,3);
 strip(Z(ZA+1.875),o(XTAP),2200,-.08,.08,Y+.06,WL);strip(Z(ZA-1.8),o(XJ),o(XEND),-.08,.08,Y+.06,WL);
 strip(Z(ZA+18.35),0,2200,-.08,.08,Y+.06,YL);dashes(Z(ZA+22.025),0,2200,0,.2,Y+.06,WL,3,9);dashes(Z(ZA+25.775),0,2200,0,.2,Y+.06,WL,3,9);strip(Z(ZA+29.45),0,2200,-.08,.08,Y+.06,WL);
}
// ---------- 标志牌 ----------
function post(x,z,ry,w,hh,tex,y0,yb){const g=new T.Group(),pm=M(0x8a9099);const n=w>1.6?2:1;for(let i=0;i<n;i++)g.add(mesh(new T.CylinderGeometry(.06,.06,y0+hh,8),pm,n>1?(i?w*.3:-w*.3):0,(y0+hh)/2,.06));
 const f=mesh(new T.PlaneGeometry(w,hh),new T.MeshBasicMaterial({map:tex,transparent:true}),0,y0+hh/2,0);f.rotation.y=Math.PI;g.add(f);
 const b=mesh(new T.PlaneGeometry(w,hh),pm,0,y0+hh/2,.01);g.add(b);g.position.set(-x,yb||0,z);g.rotation.y=ry||0;scene.add(g);return g}
// 绿色高速入口指示牌：G1+ 盾牌 + EAST + 箭头
const GUIDE=d=>cv(512,320,(x,w,h)=>{x.fillStyle='#0f6b3a';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=7;x.strokeRect(10,10,w-20,h-20);
 x.save();x.translate(150,150);x.fillStyle='#fff';x.strokeStyle='#111';x.lineWidth=6;x.beginPath();x.moveTo(-80,-70);x.lineTo(80,-70);x.lineTo(80,10);x.quadraticCurveTo(80,80,0,110);x.quadraticCurveTo(-80,80,-80,10);x.closePath();x.fill();x.stroke();
 x.fillStyle='#111';x.beginPath();x.moveTo(-50,-72);x.lineTo(-48,-100);x.lineTo(-26,-84);x.lineTo(0,-108);x.lineTo(26,-84);x.lineTo(48,-100);x.lineTo(50,-72);x.closePath();x.fill();
 x.font='bold 64px Arial';x.textAlign='center';x.fillText('G1+',0,36);x.restore();
 x.fillStyle='#fff';x.font='bold 74px Arial';x.textAlign='left';x.fillText('EAST',270,135);x.font='bold 27px Arial';x.fillText('RoadTest Ready',272,192);
 x.strokeStyle='#fff';x.lineWidth=14;x.beginPath();if(d==='r'){x.moveTo(330,290);x.lineTo(330,250);x.lineTo(420,250)}else{x.moveTo(380,295);x.lineTo(440,235)}x.stroke();x.fillStyle='#fff';x.beginPath();
 if(d==='r'){x.moveTo(450,250);x.lineTo(415,226);x.lineTo(415,274)}else{x.moveTo(462,213);x.lineTo(420,222);x.lineTo(453,255)}x.fill()});
post(12.4,H.L0-60,0,3.4,2.1,GUIDE('u'),2.2);      // 匝道车道出现之前：高速东 入口
post(15.6,ZDIV-25,0,3.4,2.1,GUIDE('r'),2.2);      // 分岔处（匝道车道右边）
// 黄底黑字建议速度 50 km/h（匝道入口左侧）
const ADV=cv(200,300,(x,w,h)=>{const rr=(a,b,ww,hh,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+ww,b,a+ww,b+hh,r);x.arcTo(a+ww,b+hh,a,b+hh,r);x.arcTo(a,b+hh,a,b,r);x.arcTo(a,b,a+ww,b,r);x.closePath()};
 x.clearRect(0,0,w,h);rr(2,2,w-4,h-4,14);x.fillStyle='#f6c71b';x.fill();x.lineWidth=5;x.strokeStyle='#111';rr(9,9,w-18,h-18,10);x.stroke();
 x.fillStyle='#111';x.fillRect(9,h-76,w-18,67);x.textAlign='center';x.font='bold 140px Arial';x.fillText('50',w/2,170);x.fillStyle='#f6c71b';x.font='bold 50px Arial';x.fillText('km/h',w/2,h-24)});      // 建议速度：黄底黑字 50，下面黑底黄字 km/h
post(9.3,ZDIV+35,.15,.6,.9,ADV,1.6,.11);      // 在城市道路和匝道之间的三角地上（匝道左侧）
// 加速车道牌：黄色菱形（车道并入）＋“300 m”
const MRG=cv(256,370,(x,w,h)=>{x.clearRect(0,0,w,h);x.save();x.translate(128,126);x.rotate(Math.PI/4);x.fillStyle='#f6c71b';x.fillRect(-86,-86,172,172);x.strokeStyle='#111';x.lineWidth=6;x.strokeRect(-80,-80,160,160);x.restore();
 x.fillStyle='#111';x.fillRect(84,64,22,124);      // 左边一条直的车道线
 x.beginPath();x.moveTo(132,64);x.lineTo(152,64);x.lineTo(152,98);x.lineTo(172,128);x.lineTo(172,188);x.lineTo(152,188);x.lineTo(152,132);x.lineTo(132,102);x.closePath();x.fill();      // 右边那条线往左收进来（右车道到头）
 for(let k=0;k<3;k++)x.fillRect(128,128+k*22,12,13);      // 中间虚线
 x.fillStyle='#f6c71b';x.fillRect(52,276,152,80);x.strokeStyle='#111';x.lineWidth=5;x.strokeRect(57,281,142,70);x.fillStyle='#111';x.font='bold 48px Arial';x.textAlign='center';x.fillText('300 m',128,334)});      // 右车道到头（加速车道收窄）＋ 下面黄底黑字 300 m
post(XEND-300,ZA-5.4,-Math.PI/2,1.2,1.7,MRG,1.2,HY);
// 高速限速牌：白底黑字 MAXIMUM 110，下面黑底白字 km/h
{const t=cv(200,300,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='#111';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#111';x.textAlign='center';x.font='bold 40px Arial';x.fillText('MAXIMUM',w/2,62);
  x.font='bold 120px Arial';x.fillText('110',w/2,190);x.fillRect(8,h-70,w-16,62);x.fillStyle='#fff';x.font='bold 46px Arial';x.fillText('km/h',w/2,h-22)});
 [480,1000].forEach(x=>post(x,ZA-5.2,-Math.PI/2,1.0,1.5,t,1.6,HY))}
BB1.visible=BB2.visible=false;      // 这个场景不放广告牌
// ---------- 状态 ----------
const mine=car(C[0]);
let R=null,round=0,playing=false,gt=0,view=1,yawD=0,az=2.4,el=.85,drag=false,lx=0,ly=0,DIFF='easy';
const live=[];
const TXT={
 noSig:["换线（并线）前没有打转向灯","换线和并入高速都要先打转向灯（Signal），让旁边车道和后面的车知道你要过去，再看后视镜、回头看盲点，最后才动。"],
 wrongSig:["转向灯打错了方向","你要往哪边换线、并线，就打哪边的转向灯。"],
 sigShort:["转向灯打得太晚","转向灯要提前打，至少闪 3 秒左右再开始换线或并线，给别人反应的时间。"],
 gMir5:["高速上没有经常看中镜","G 牌路考：在高速上正常行驶时，大约每 5～10 秒要看一次中镜（按“中镜”），随时掌握后面车流的情况。超过 12 秒一次都没看，考官会扣分（换线过程中的时间不算）。"],
 noMirror:["换线（并线）前没有看后视镜","打灯后要看中间后视镜和要过去那一侧的外后视镜，看清后面和旁边车道的车流。"],
 noShoulder:["没有回头看盲点","后视镜看不到车身侧后方的盲区。换线、并入高速前一定要回头看一眼要过去那一侧的盲点。"],
 oldShoulder:["看完盲点隔太久才动","看盲点要在动之前的最后一刻做，看完马上换线（并线）。隔了几秒，盲区里可能已经有车开进来了。"],
 unsafeN:["换线时离目标车道的前车太近","要换过去的车道上，那辆车在你斜前方，离你太近。换过去会紧贴在它车尾后面，它一刹车就会追尾。要等它开远一些、留出安全距离再换。"],
 unsafeB:["旁边车道的车就在你旁边（盲区里）还换线","要过去的车道上有车和你并排或在你侧后方的盲区里，过去就会撞上它。确认旁边没车再动。"],
 unsafeR:["后面的车开过来太近还过去，逼它刹车","要过去的车道上，后面有车比你快、离你又不够远，你过去它就得刹车让你。要等它过去，或者等它离你足够远再动。"],
 unsafeF:["插到前车后面太近","要过去的车道上，前面的车比你慢、离你太近。要等它和你拉开距离再过去。"],
 sigOn:["换线（并线）后没有关转向灯","完成换线、并入高速后要马上关掉转向灯（最晚 5 秒内）。"],
 missRamp:["没有换进匝道车道，错过了高速入口","去高速的匝道车道是右边多出来的那条车道。看到它出现后，要按 SMOG 尽早换进去；到了分岔口还在原来的车道，就错过了入口。"],
 solidX:["在实线处就并入高速","加速车道开头一段和高速之间是实线，不能并线。要开到虚线的地方，一边提速一边找空档再并入。"],
 rampFast:["匝道弯道上太快","匝道弯道的建议速度是 50。弯道里可以慢慢提速，出弯看到加速车道以后再用力加速。"],
 slowA:["高速车很少，却没加到限速就并入","右车道车很少、空档很大，也不能一到虚线就慢慢并进去。要在加速车道里先把车速加到限速 110 左右，再并入。"],
 slowB:["车速比车流慢太多就并入","右车道车多、车流约 85 时，并入时车速要接近车流。为了让开旁边的车先减一点速没问题，但并进去的时候要已经加回来（低于约 72 就太慢），不然后面的车只能急刹。"],
 onShoulder:["收窄段车身压到了路肩","加速车道最后一段慢慢收窄，在这里并线是可以的，但车身不能越过右边的白线进到路肩。走到收窄段还没并进去，就要尽快找空档并线，不要让车被挤到线外。"],
 slowF:["并入后车速太低","高速车流约 110，并入后要保持在限速附近，跟上车流。"],
 tooClose:["并入后跟前车太近","并入后要和前车保持约 2 秒的距离；刚并进时近一点可以，但要在几秒内拉开。"],
 hardBrake:["并入后冲到前车后面，只能急刹","比车流快很多并入不是问题，前提是前面的空档够大。如果并进去以后要急刹才不撞前车，说明速度太快或空档太小。"],
 noMerge:["加速车道走完了还没并入","加速车道约 380 米，要一边提速一边看后视镜和盲点，看到合适的空档就果断并入。走到尽头只能停车，非常危险。"],
 crash:["和旁边的车相撞","换线、并线前一定要看后视镜和回头看盲点，确认有足够的空档。"],
 lowSpd:["车流顺畅时开得太慢","高速上前面车距很充足（3 秒以上）时，车速不要长时间（8 秒以上）比能开的速度低 15% 以上：前面没车就按限速 110，前面有车就按前车的速度（比如车流 100，你一直开 85 以下就太慢）。开得太慢，后面的车只能急刹或频繁换线。"],
 cutSlow:["车速太慢就换线，后车很快逼近（抢了后车的路权）","换进去的时候车速比这条车道的车流慢，后车很快追到你后面不到 2 秒的距离，只能刹车让你。换线前要先把车速调到和目标车道差不多，换过去后后车离你至少 2 秒。（如果前面的车本来就慢、你只是跟着前车的速度，不算你的错。）"],
 noLC:["没有按考官指令换到左车道","考官让你换线后，要在安全的时候尽快完成：观察、打灯、找空档、换过去。等太久也算没完成指令。"],
 ciConflict:["没注意到隔一条车道的车也在并入同一空档","多车道道路上换线，要留意隔一条车道的车也可能同时并入你的目标空档。看到它打灯或开始靠过来，就先放弃，等它进去再换。"],
 speedF:["高速上超速","这段高速限速 110。并入以后跟上车流就可以，不要超过限速。"]};
const SER=['ciConflict','unsafeN','unsafeB','unsafeR','unsafeF','crash','missRamp','noMerge'];
// 其他车：road A＝城市道路（往北，s＝z，lane＝x），F＝高速往东（s＝x，lane＝z），W＝高速往西
function carPos(c){if(c.road==='A')return[c.lane,c.s,c.lane<0?Math.PI:0];if(c.road==='F')return[c.s,c.lane,Math.PI/2];return[c.s,c.lane,-Math.PI/2]}
function sigLR(g){const ms=[];[[-.78,-2.36],[-.72,2.3]].forEach(([x,z])=>{const m=mesh(new T.BoxGeometry(.14,.14,.16),new T.MeshBasicMaterial({color:0xffa31a}),x,.82,z);m.visible=false;g.add(m);ms.push(m)});return ms}      // 右转向灯（车身右侧前后各一个）
function brakeL(g){const ms=[];[-1,1].forEach(sx=>{const m=mesh(new T.BoxGeometry(.36,.17,.06),new T.MeshBasicMaterial({color:0xff1a1a}),sx*.6,.86,-2.39);m.visible=false;g.add(m);ms.push(m);
 const h=mesh(new T.PlaneGeometry(.85,.5),new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.55,depthWrite:false}),sx*.6,.86,-2.46);h.rotation.y=Math.PI;h.visible=false;g.add(h);ms.push(h)});return ms}      // 刹车灯（和驶出高速一样）
function add(road,lane,s,v,o){const c=car(C[1+Math.random()*8|0]);live.push(c);const k=Object.assign({c,road,lane,s,vd:v,cv:Math.abs(v),bk:road==='F'?brakeL(c):null,sg:road==='F'?sigLR(c):null},o||{});R.cars.push(k);return k}
function newRun(inc){live.forEach(o=>{scene.remove(o);freeObj(o)});live.length=0;if(inc)round++;{const b=document.getElementById('bmc');if(b)b.style.display='none'}R0KEY=null;      /* 只有一个镜子键：换线时是“中、侧镜”，换完线变成“中镜” */
 const Z0=120,u0=uAtZ(Z0),mode=MODEQ||(DIFF==='hard'?'B':'A');if(window.SITUI&&DIFF==='hard'){SITUI.begin();SITUI.refresh()}const SC=window.SITUI&&typeof SITUI.cur==='number'&&SITDEF.when()?SITUI.cur:'mix';      /* 困难：上方菜单可以选只练某一种情况；“综合”和模拟考：几种一起（堵空档、中间车道并入不是每局都有） */
 R={mode,hard:DIFF==='hard',sc:SC,pcP:SC==='mix'||SC===0,clP:SC==='mix'?Math.random()<.65:SC===1,ciP:false,lcm:SC===2,fbP:SC==='mix'||SC===3,t:0,u:UARC0+40,d:0,v:16.1,ph:2,lane1:1,sig:null,sigT:-9,mT:{},oT:{},look:null,yaw:0,pit:0,ev:[],over:false,cars:[],lc:null,lastDone:-9,q:[],on:'A',hd:0};
 // 城市道路（和换线一样的两条车道）：你在右车道；左车道的车稍快，右车道前后有车，速度和你一样
 const z0=Z0;[12,48,90,140].forEach(d=>add('A',1.75,z0+d+Math.random()*6,18.06));[-20,-55].forEach(d=>add('A',1.75,z0+d,18.06));
 [55,105].forEach(d=>add('A',5.25,z0+d,V0));[-24,-62].forEach(d=>add('A',5.25,z0+d,V0));
 for(let k=0;k<12;k++)add('A',-1.75-(k%2)*3.5,z0-150+k*60,-V0);      // 对面往南的车
 // 高速往东左道、往西两条：背景车流
 for(let k=0;k<26;k++)add('F',k%2?ZF2:ZF3,-550+k*80+Math.random()*30,(mode==='A'?(k%2?30.5:32):(k%2?26:28))+Math.random()*2);
 for(let k=0;k<30;k++)add('W',[ZW1,ZW2,ZW3][k%3],-550+k*100+Math.random()*40,-(29+Math.random()*3));
 for(let k=0;k<5;k++)add('F',ZF1,700+k*140,29.5);      // 远处前方的右道车
 mine.visible=view===2;setSig(null);banner('匝道','');mk();$('sp').textContent='50';PED.mount();PED.reset();PED.show(true);spawnF1();if(R.lcm)lcmSetup()}      /* 从匝道弯道里开始：弯道由系统转，车速由你控制 */
const MODEQ=((typeof location!=='undefined'?location.search:'').match(/mode=([AB])/)||[])[1];
// 进入匝道时，按你接下来的车速，在很远的地方（看不到）安排高速右道的车流：先有 1～3 辆从你旁边过去，然后一个空档，再后面又有车
const accN=v=>Math.max(.6,2.37-.045*v);      /* 普通汽油车正常（不是一脚到底）踩油门的加速度：50 km/h 时约 1.7 m/s²，越快越小；50→100 约 10 秒、210 米，50→110 约 12.6 秒、290 米 */
function spawnF1(){let u=R.u,v=R.v,t=0,tA=null;const xs=[];for(let i=0;i<900;i++){const dt=.05;let vt=u<UARC0?Math.max(VR,V0-(u-UDIV)*.08):u<UARC1?VR:VF;v=v>vt?Math.max(vt,v-3*dt):Math.min(vt,v+(u>=UARC1?2.2:1.5)*dt);u+=v*dt;t+=dt;
  if(tA==null&&u>=UARC1)tA=t;if(tA!=null&&i%2===0)xs.push([t-tA,P(u)[0]])}
 const xA=P(UARC1)[0],at=(xr,vc)=>add('F',ZF1,xA+xr-vc*tA,vc);      /* xr：你刚到加速车道起点时，这辆车在你前面（＋）／后面（－）多少米 */
 if(R.mode==='A'){at(-5-Math.random()*20,31.5);at(-650,30.6);at(650,30.6)}      /* 情况 1：右道车很少（约 110）：先有一辆从旁边过去，后面空空 */
 else{const hd=()=>{const r=Math.random();return R.hard?(r<.2?1.1+Math.random()*.4:r<.75?2+Math.random()*1.4:3.6+Math.random()*1.6):(r<.6?2.2+Math.random()*1.2:3.6+Math.random()*1.4)};const hdm=()=>hd()*23.6+4.6;      /* 情况 2：右道车多、约 85：车距大多 2～3.5 秒，不时有 4～5 秒的大空档（几个都能选）；困难时还夹着 1.1～1.5 秒的紧车距 */
    let x=(Math.random()-.5)*60;while(x<560){at(x,23.6);x+=hdm()}x=-hdm()+(Math.random()-.5)*10;while(x>-460){at(x,23.6);x-=hdm()}}}
function banner(t,col,big){const b=$('bn');b.textContent=t;b.style.color=col||'';if(big){const e=$('cf');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}}
function flash(t){const f=$('fl');f.textContent=t;f.style.opacity=1;clearTimeout(flash.h);flash.h=setTimeout(()=>f.style.opacity=0,1800)}
function setSig(s){R.sig=s;R.sigT=R.t;const e=$('sg');e.style.display=s?'block':'none';e.textContent=s==='L'?'⬅':'➡';if(s)tick(true);mk()}
function mk(){const on={acc:!!R.acc,dec:!!R.dec,sigL:R.sig==='L',sigR:R.sig==='R',mir:(R.look&&R.look.k==='M')||R.q.includes('mir'),sho:(R.look&&R.look.k==='O')||R.q.includes('sho'),mirC:(R.look&&R.look.k==='C')||R.q.includes('mirC'),obs:!!R.look||R.q.includes('sho'),go:!!R.lc||R.q.includes('go')};const lb=(id,c)=>{const b=document.getElementById(id);if(!b)return;const h=c?'取消换线<small>Cancel</small>':R.q.includes('go')?'换线<small>已按 · 稍等</small>':'换线<small>Go</small>';if(b.innerHTML!==h)b.innerHTML=h};lb('bgo',R.lc&&!R.lc.cancel&&!R.lc.cross&&!R.lc.auto);document.querySelectorAll('.b').forEach(b=>b.classList.toggle('on',!!on[b.dataset.m]))}
// 你的位置：沿路线 P 的 u，再往左偏 d 米
function HBY(){return R&&R.ph===3&&!R.merged&&R.u>UARC1+5&&!(R.lc&&!R.lc.cancel&&(R.t-R.lc.t0)/R.lc.T>=.5)?-.36:0}      /* 并线过半就转回正前方 */      // 加速车道里头往左偏约 20°（像左转待转那样）：左镜和左边主路都在视野里，也不会被左边按键挡住
function me(){if(R.mz!=null)return[R.mx,R.mz,0];const q=P(R.u),lx=-Math.cos(q[2]),lz=Math.sin(q[2]);return[q[0]+lx*R.d,q[1]+lz*R.d,q[2]+R.hd]}
const myY=()=>R.mz!=null?Yart(R.mz):yP(R.u);
const carY=c=>c.road==='A'?Yart(c.s):HY;      // 城市道路过了匝道以后升高（立交桥）
const onArt=()=>R.u<UDIV+2,onAcc=()=>R.u>=UARC1;
const other=()=>onArt()?'R':'L';
let SNC=null;
function snap(ah){try{ah=ah||0;{const sz=ren.getSize(new T.Vector2());ren.setScissorTest(false);ren.setViewport(0,0,sz.x,sz.y)}const cvs=ren.domElement,W=360,H=240;if(!cvs.width)return null;if(!SNC)SNC=new T.PerspectiveCamera(45,1,1,500);SNC.aspect=cvs.width/cvs.height;SNC.updateProjectionMatrix();
 const p0=me(),cx=p0[0]+Math.sin(p0[2])*ah/2,cz=p0[1]+Math.cos(p0[2])*ah/2,hh=Math.max(55,(ah/2+9)/.414),p=[cx,cz,p0[2]];SNC.position.set(-p[0],hh+myY(),p[1]);SNC.up.set(Math.sin(p[2])*-1,0,Math.cos(p[2]));SNC.lookAt(-p[0],myY(),p[1]);const vc=cockpit.visible,vm=mine.visible;cockpit.visible=false;mine.visible=true;placeMine();ren.render(scene,SNC);cockpit.visible=vc;mine.visible=vm;
 const c2=document.createElement('canvas');c2.width=W;c2.height=H;const sw=Math.min(cvs.width,cvs.height*W/H),sh=sw*H/W;c2.getContext('2d').drawImage(cvs,(cvs.width-sw)/2,(cvs.height-sh)/2,sw,sh,0,0,W,H);return c2.toDataURL('image/jpeg',.82)}catch(e){return null}}
function ev(key,o){o=o||{};if(R.ev.some(e=>e.key===key))return;const t=TXT[key];R.ev.push({key,title:TT(t[0]),text:t[1]+(o.add||''),img:snap(o.ah)});coachFlash(TT(t[0]))}
// ---------- 按钮 ----------
function cmd(m){if((m==='mir'||m==='sho')&&R){R.hk=m;R.hkT=R.t}if(!R||R.over||!playing)return;
 if(m==='acc'||m==='dec'){if(R.ph<2||R.ph===9)return;R[m]=true;R[m==='acc'?'dec':'acc']=false;mk();return}      // 加速／减速：按住才起作用，松开保持车速
 if(m==='sigL'||m==='sigR'){/* 转向灯：自己打，再按一下关掉 */const s=m==='sigL'?'L':'R';setSig(R.sig===s?null:s);return}
 if(m==='go'&&R.lc){cancelLC();return}      // 换线中再按一下：取消
 if((m==='mir'||m==='mirC')&&R.lc&&R.look&&R.look.k!=='O'){R.look=null;R.q=R.q.filter(x=>x==='go');doAct(m);return}      /* 换线中再按镜子：马上重新看（不排队），按当时车身位置看哪一侧 */
 if(m==='obs'){if(R.look||R.q.length)return;doAct('mir');R.q.push('sho');return}      // 左侧观察一个键：中镜、左镜，接着回头看左盲点
 if(m==='mirC'){if(R.look||R.q.length){if(R.q.length<3&&!R.q.includes('mirC'))R.q.push(m);mk();return}doAct(m);return}      // G 牌高速：只看中镜
 if(m==='mir'||m==='sho'||m==='go'){if(R.look||R.q.length){if(R.q.length<3&&!(m==='go'&&R.q.includes('go')))R.q.push(m);mk();return}      /* 换线键只记一次：多按也不会变成“取消换线” */doAct(m)}}
// 看完盲点：在加速车道的虚线段，系统马上并线（SMOG 的 G）；还在实线段只是看一眼
function afterShoulder(){if(!onAcc()||R.merged||R.lc||R.over)return;const x=me()[0];if(x<XJ-5)return;if(x<XSOL){flash('这里还是实线，到虚线再并');return}startChange()}
function doAct(m){if(m==='go'){if(!R.lc)startChange();else cancelLC();return}if(m==='mir'&&R.lc&&!R.lc.cancel&&(R.t-R.lc.t0)/R.lc.T>=.5)m='mirC';      /* 换线过了一半：按镜子键只看中镜（不再看另一侧的外后视镜） */R.look={k:m==='mirC'?'C':m==='mir'?'M':'O',t:0,side:R.lc?lcSide():other()};      /* 换线中（G2、G 都一样）：车身过半之前看要去的那一侧，过半以后看原来那一侧 */mk()}
const GSTD=()=>{if(window.MOCK)return MOCK.level==='g';if(window.LIC)return LIC==='g';try{const q=new URLSearchParams(location.search).get('lic');if(q)return q==='g';return localStorage.getItem('rt_lic')==='g'}catch(e){return false}};
function lcSide(){const L=R.lc;return L&&!L.cancel&&(R.t-L.t0)/L.T>=.5?(L.to==='L'?'R':'L'):L?L.to:other()}
function nextAct(){while(R.q.length&&!R.look){const m=R.q.shift();doAct(m)}mk()}      /* 排着的动作一个接一个做完（“换线”不是转头动作，做完要接着做下一个，否则后面的键会一直亮着、按什么都没反应） */
function cmdUp(m){if(!R)return;if((m==='mir'||m==='mirC'||m==='sho')&&(R.hk===m||(m==='mirC'&&R.hk==='mir')))R.hk=null;      /* 按下时是“中、侧镜”、松手时已变成“中镜”：也要松开，头不会卡在镜子上 */if(m==='acc'||m==='dec'){R[m]=false;mk()}}
addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='ArrowUp')cmd('acc');if(e.key==='ArrowDown')cmd('dec')});addEventListener('keyup',e=>{if(e.key==='ArrowUp')cmdUp('acc');if(e.key==='ArrowDown')cmdUp('dec')});
// 空档：L＝目标车道上其他车 [{s,cv}]，s 是沿车道的位置；S＝你的位置
function gapWhy(L,S){let w=null;L.forEach(c=>{if(w)return;const dz=c.s-S,dv=c.cv-R.v;
  if(dz>=1.5&&dz<5.6)w='unsafeN';else if(dz<1.5&&dz>-12)w='unsafeB';      /* 那辆车大半在你前面（斜前方）：离前车太近；并排或在侧后方：盲区 */
  else if(dz<0){const g=-dz-4.6;if(g<Math.max(6,.6*c.cv)+Math.max(0,dv)**2/4)w='unsafeR'}
  else{const g=dz-4.6+dv*2;if(g<Math.max(3,.2*R.v))w='unsafeF'}});return w}
function targetCars(to){const p=me();if(onArt())return{L:R.cars.filter(c=>c.road==='Q'),S:p[1]};if(R.lcm&&R.merged)return{L:R.cars.filter(c=>c.road==='F'&&(c.lane===ZF2||(c.ci&&c.ci.t0))),S:p[0]};return{L:R.cars.filter(c=>c.road==='F'&&(c.lane===ZF1||(c.ci&&c.ci.t0))),S:p[0]}}      /* 正从中间车道换进右车道的车也算目标车道上的车 */
function startChange(){if(onArt()&&(me()[1]<H.L0+30||R.d<1.8))return;if(!onArt()&&!onAcc())return;if(onAcc()&&me()[0]<XJ-5){flash('还没到加速车道');return}      // 城市道路上：匝道车道出现以后，从右车道换进去；匝道弯道上不能换；加速车道上并入高速
 if(onAcc()&&R.d>1&&!(R.lcm&&R.d<5))return;      // 已经并进高速了（“高速上换到左车道”那一种除外）
 const to=other(),t=R.t;
 if(!R.sig)ev('noSig');else if(R.sig!==to)ev('wrongSig');else if(t-R.sigT<3)ev('sigShort');
 if(!(R.mT[to]!=null&&t-R.mT[to]<10))ev('noMirror');
 if(!(R.oT[to]!=null&&t-R.oT[to]<10))ev('noShoulder');else if(t-R.oT[to]>2.5)ev('oldShoulder');
 if(onAcc()){if(me()[0]<XSOL)ev('solidX')}      /* 车速在并线完成时再判断：并线过程中可以一边并一边把车速调到车流速度 */
 const d1=onArt()?0:R.lcm&&R.d>1?7.5:3.75;R.vM=R.v*3.6;R.lc={to,d0:R.d,d1,t0:t,T:R.merged?4:onAcc()?3:4,merge:onAcc()&&!R.merged};      /* 横向并过去约 3 秒 */mk()}      /* 空档等压线那一刻再判 */
function cancelLC(){const L=R.lc;if(!L||L.cancel||L.cross||L.auto)return;R.lc={to:L.to,d0:R.d,d1:L.d0,t0:R.t,T:1.6,cancel:true};flash('取消换线，回到原车道');mk()}
window.SITDEF={key:'rt_sit_highway-on',item:'hard|',list:['盲点里的车','前半段车速还慢：后车加速不让','高速上换线：再左边车道的车也并进同一空档','并入后前车突然减速'],when:()=>DIFF==='hard'&&!window.MOCK};      // 困难的几种情况：上方标题菜单里可以单独选（和绿灯左转一样）
// 困难 · 第 3 种（单独的一局）：开局就在高速最右车道（100 km/h），考官让你换到左边车道；你观察时，再左边一条车道有车很快地打着右灯并进你想去的空档——要放弃这次换线，让它进来，再观察、再换
function lcmSetup(){R.cars.filter(c=>c.road==='F').forEach(c=>{scene.remove(c.c);freeObj(c.c)});R.cars=R.cars.filter(c=>c.road!=='F');
 Object.assign(R,{u:uAtX(XTAP+30),d:3.75,v:27.8,ph:4,p4:0,merged:true,mgT:-99,on:'F'});const x0=me()[0];
 [62,120,185,250,-55,-120,-190].forEach(d=>add('F',ZF1,x0+d+Math.random()*8,27.8));      /* 最右车道：100 */
 [170,250,-75,-140,-210].forEach(d=>add('F',ZF2,x0+d+Math.random()*8,29.5));      /* 左边车道：约 106，你旁边和前面留一大段空档（那辆快车换进来后前面没车，不用刹车） */
 [40,120,200,-90,-170,-260].forEach(d=>add('F',ZF3,x0+d+Math.random()*10,31));add('F',ZF3,x0-24,27.8,{cin:1});      /* 再左边一条：约 112；有一辆一直跟在你左后方约 24 米（左镜里看得到） */
 banner('高速最右车道 · 保持车速','');PED.g=.6;$('sp').textContent='100'}
function lcmStep(p,t){if(!R.lcm)return;
 if(!R.lcmCmd&&t>2){R.lcmCmd=1;banner('考官：请换到左边车道','#ffe27a',true)}
 const c=R.cars.find(c=>c.cin);if(!c)return;let rel=c.s-p[0];const bl=(t*1.6%1)<.55,lk=R.look&&R.look.side==='L'?R.look.k:'';
 if(!c.ph){c.vd=Math.max(20,Math.min(34,R.v+.6*(-14-rel)));if(c.sg)c.sg.forEach(m=>m.visible=R.lcmCmd&&bl);      /* 等着：在再左边一条车道、你左后方约 14 米跟着车流（左镜里看得到）；考官下指令后它也打右灯 */
  if(R.lcmCmd){c.ph=1;R.ciS=1;c.vref=Math.min(36,c.cv+2.5)}return}      /* 指令一下：它按自己的速度（比你稍快约 9 km/h）往前开，不看你在做什么 */
 if(c.ph===1){if(c.sg)c.sg.forEach(m=>m.visible=bl);c.vd=c.vref;
  const busy=Math.abs(me()[1]-ZF2)<2&&Math.abs(rel)<15;      // 你已经在中间车道它旁边：它不换（真实司机也会放弃）
  if(rel>-4&&!busy){c.ph=2;c.ci={t0:t}}else if(rel>20){c.ph=3;c.vd=c.v0||c.vd;if(c.sg)c.sg.forEach(m=>m.visible=false)}return}      /* 开到和你差不多并排时开始往中间车道换 */
 if(c.ph===2){const k=Math.min(1,(t-c.ci.t0)/3),e=k*k*(3-2*k);c.lane=ZF3+(ZF2-ZF3)*e;c.vd=c.vref;if(c.sg)c.sg.forEach(m=>m.visible=k<1&&bl);
  if(k>=1){c.lane=ZF2;c.ci=null;c.ph=3;c.vd=c.vref}return}      /* 换进你前方后不刹车，继续快速开远 */
 c.vd=Math.max(36,R.v+7)}
// 加速车道后半段、你车速合适（不低于车流约 8 km/h）并且打了左灯：旁边后面那辆车按规矩稍微松油门让你（不用急刹的前提下）
function yieldStep(p,t){if(R.ph!==3||R.merged||R.sig!=='L'||t-R.sigT<.8||p[0]<(XE+XEND)/2||R.v<20.5)return;
 R.cars.forEach(c=>{if(c.road!=='F'||c.lane!==ZF1||c.cls||c.pace||c.yd)return;const rel=c.s-p[0];if(rel<-45||rel>-2)return;const g=-rel-4.6;if(g<4)return;      /* 已经贴得太近的不算（那是你自己没选好空档） */
  if(c.yn)return;c.yd=t;c.yn=1;c.v0y=c.vd;c.vd=Math.max(15,Math.min(c.vd,R.v)-2.5)})}      /* 每辆车只让一次，松油门约 9 km/h */
// 困难模式的几种真实麻烦（每局都有盲点车；堵空档约 2/3 的局有；前车减速每局都有）
function hardEv(p,t){const F1=R.cars.filter(c=>c.road==='F'&&c.lane===ZF1);
 if(R.pcP&&R.ph===3&&!R.pcS&&!R.merged&&p[0]>XJ+10&&R.v>15){      /* 车速到 65 左右、快到虚线：后面来一辆车，开到你左后方的盲点里，跟着你的车速 */
  const c=F1.filter(c=>c.s-p[0]<-12&&c.s-p[0]>-70).sort((a,b)=>b.s-a.s)[0];if(c){R.pcS=1;Object.assign(c,{pace:1,pT:t,po:-7,v0:c.vd})}}      /* 从后面已有的车里挑一辆（不凭空出现） */
 const half=p[0]<(XE+XEND)/2,slow=R.v<21;      /* 加速车道前半段、你车速还没加起来（低于约 75）：后车才可能不让 */
 if(R.ph===3&&R.clP&&!R.clS&&!R.merged&&R.sig==='L'&&t-R.sigT>.6&&half&&slow){const c=F1.filter(c=>!c.pace&&!c.ci&&c.s-p[0]>-120&&c.s-p[0]<2).sort((a,b)=>b.s-a.s)[0];if(c){R.clS=1;c.cls=t;c.v0=c.vd;c.vd=Math.min(35,Math.max(c.cv,R.v)+8);c.tg=1}}      /* 你打左灯后：旁边空档后面那辆车明显加速（比你快约 30 km/h），紧贴着前车把空档堵上；在后视镜里看到它冲上来，就等它过去再并 */      
 if(R.ph===3&&R.ciP&&!R.ciE){R.ciE=1;if(!R.cars.some(c=>c.road==='F'&&c.lane===ZF2&&c.s-p[0]>-90&&c.s-p[0]<-10)){const xs=p[0]-50;R.cars=R.cars.filter(c=>{const k=c.road==='F'&&c.lane===ZF2&&Math.abs(c.s-xs)<30;if(k){scene.remove(c.c);freeObj(c.c)}return!k});add('F',ZF2,xs,R.v+10)}}      /* 刚进加速车道：中间车道你左后方 10～90 米没车的话，在 50 米外安排一辆（比你快约 35 km/h 追上来） */
 if(R.ph===3&&R.ph3T==null)R.ph3T=t;
 if(R.ph===3&&R.ciP&&!R.ciS&&!R.merged&&t-R.ph3T>1.5&&R.v>16){      /* 开上加速车道 1.5 秒后（不看你打没打灯） */      /* 中间车道（从加速车道数是第 3 道）的车比你稍快、早早打着右转灯，从你左后方开上来，超过你一段后才慢慢换进右车道——正好占了你想并入的位置；你要稍微慢一点让出距离，再观察、再并 */
  const c=R.cars.filter(c=>c.road==='F'&&c.lane===ZF2&&c.s-p[0]>-110&&c.s-p[0]<30).sort((a,b)=>Math.abs(a.s-p[0]+15)-Math.abs(b.s-p[0]+15))[0];      /* 挑离你左后方 15 米最近的那辆（最远 110 米） */
  if(c){R.ciS=1;Object.assign(c,{ci:{t0:0,tA:t,vr:Math.min(36,Math.max(c.cv,R.v+4))},v0:c.vd})}}      /* 它按自己的车速开（比当时的你快约 15 km/h），之后不再跟着你变速 */
 R.cars.forEach(c=>{if(!c.ci)return;const L=c.ci,bl=(t*1.6%1)<.55;
  if(!L.t0){c.vd=L.vr;      /* 离你远时先追上来，到你左后方约 20 米后只比你快约 15 km/h */if(c.sg)c.sg.forEach(m=>m.visible=bl);      /* 一直打着右灯 */
   if(c.s-p[0]>12&&!F1.some(o=>Math.abs(o.s-c.s)<9.5)&&!(R.merged&&c.s-p[0]<20))L.t0=t;      /* 你已经并进右车道、离它不远：它不往你身上换 */else if(t-L.tA>25){c.ci=null;c.vd=c.v0;if(c.sg)c.sg.forEach(m=>m.visible=false)}return}      /* 车头超过你 12 米以上、右车道那里有空，才开始往右挪 */
  const k=Math.min(1,(t-L.t0)/4),e=k*k*(3-2*k);c.lane=ZF2+(ZF1-ZF2)*e;c.vd=L.vr;if(c.sg)c.sg.forEach(m=>m.visible=k<1&&bl);      /* 用 4 秒平稳地换过去 */
  if(k>=1){c.lane=ZF1;c.ci=null;c.vd=c.v0}});
 if(R.fbP&&R.merged&&!R.fbS&&t-R.mgT>3){const c=F1.filter(c=>c.s>p[0]&&c.s-p[0]<85).sort((a,b)=>a.s-b.s)[0];if(c){R.fbS=1;c.fb=t;c.v0=c.vd;c.vd=19.4}}}      /* 并入 3 秒后：前车突然减速到 70（刹车灯亮），要松油门、点刹车保持车距 */
// ---------- 每一帧 ----------
function occ(c){const p=me();if(c.road==='A')return onArt()||R.u<UDIV+30?Math.abs(p[0]-c.lane)<2.7&&c.lane>0:false;if(c.road==='F')return onAcc()&&Math.abs(p[1]-c.lane)<2.7;return false}
let R0KEY=null;function mirKey(){const lp=R.lc&&!R.lc.cancel?(R.t-R.lc.t0)/R.lc.T:0,nl=lp>=.5&&(R.lc.merge||(R.lcm&&R.lc.d1>5));      /* 换线过了一半（车身基本进了新车道）就算换完 */
 const k=(R.ph>=4&&!R.lc&&(!R.lcm||R.d>5.6)&&!(R.lcm&&R.sig&&R.sigT>(R.lastDone||0)))||nl?'mirC':'mir';      /* 高速上换线（并入）一完成，镜子键就变成“中镜” */if(k===R0KEY)return;R0KEY=k;if(R.hk==='mir')R.hk=null;const b=document.getElementById('bmi');if(!b)return;b.dataset.m=k;b.innerHTML=k==='mirC'?TT('中镜')+'<small>Centre mirror</small>':TT('中、侧镜')+'<small>Mirrors</small>';try{mk()}catch(e){}}
function step(dt){if(!playing||R.over)return;R.t+=dt;gt=R.t;const t=R.t;mirKey();
 // 指令和阶段
 if(R.ph===2&&!R.b0&&t>=.6){R.b0=1;banner('考官：上高速往东','#ffe27a',1)}
 if(R.ph===0&&t>=2){R.ph=1;banner('考官：前方上高速往东','#ffe27a',1)}
 if(R.ph===1&&!R.lane1&&me()[1]>=H.L0+30){R.lane1=1;banner('你来控制车速和换线时机','#ffe27a')}      /* 匝道车道出现：由你按 SMOG 换进去 */
 if(R.ph<=1&&R.u>=UDIV){if(R.d>1.8&&!(R.lc&&R.lc.d1<1)){ev('missRamp');R.ph=9;R.miss=t;const q=me();R.mx=q[0];R.mz=q[1];R.lc=null;R.hd=0}else{R.ph=2;banner('匝道','');spawnF1()}}
 if(R.ph===9&&t>R.miss+3){finish();return}
 if(R.ph===2&&R.u>=UARC1){R.ph=3}      /* 进加速车道（不再弹提示字） */
 if(R.ph===3&&R.merged){R.ph=4;R.p4=t;{const p=me();placeBB(BB2,p[0]+175,ZA-9,Math.PI/2,HY-.6);BB2.fadeT=R.t;BB2.children.forEach(m=>{m.material.transparent=true;m.material.opacity=0})}}      /* 并进去以后：前面 160 米、右边路外慢慢出现一块广告牌 */      /* 并进去以后：前面右边出现一块广告牌 */
 if(R.ph===4&&GSTD()&&!R.lc)R.g5m=Math.max(R.g5m||0,t-Math.max(R.mCt||0,R.p4,R.mgT||0,R.lastDone||0));      /* 只算换线完成后正常行驶的时间（换线期间不算） */      /* G 牌：并入高速后一路记着最长多久没看中镜，快结束时再判（每 5 秒左右一次，多给 2.5 秒反应） */      /* G 牌：并入高速后，每 5 秒左右要看一次中镜（多给 2.5 秒反应） */
 if(R.lcm){if(R.lastDone>0&&R.d>5&&t>R.lastDone+6){finish();return}if((t>45||me()[0]>1420)&&!R.lc){if(R.d<5)ev('noLC');finish();return}}
 else if(R.ph===4&&t>R.p4+(GSTD()?22:R.hard?12:8)){finish();return}      /* G2：并入后再开 8 秒（困难 12 秒：前车可能突然减速），看车速和车距 */      /* G 牌：并入后在高速上多开 22 秒（要定时看中镜）；G2 并入 4 秒后结束 */      /* 并入 4 秒后结束：广告牌还在前面 */
 if(R.ph>=3&&me()[0]>1450&&!R.over){if(R.lcm&&R.d<5)ev('noLC');finish();return}      /* 高速这段路只建到约 1600 米：任何情况下开到 1450 米前都要结束，不会开出路的尽头 */
 {const q=me();if(R.ph===3&&!R.merged&&q[0]>XEND&&q[1]-.95<ZA-1.8+3.6*Math.min(1,(q[0]-XEND)/(XTAP-XEND)))ev('onShoulder')}      /* 收窄段可以并线，但车身右边不能压过右边线进到路肩 */
 if(R.ph===3&&!R.lc&&me()[0]>XTAP-24){if(R.v<.2&&!R.stopT)R.stopT=t;if(R.stopT&&t>R.stopT+1.5){ev('noMerge');finish();return}}
 // 你的车速：城市道路 60（前面有车跟车）；匝道减到 50；加速车道提速到 100；没并进去就在加速车道尽头停下
 // 车速由你用踏板控制：按住油门加速，按住刹车减速，都不按就保持现在的车速
 const p=me();let vt=99;
 if(R.hard&&!R.lcm)hardEv(p,t);if(!R.lcm)yieldStep(p,t);if(R.lcm)lcmStep(p,t);      /* 困难：盲点里跟着你的车、打灯后加速堵空档的车、并入后突然减速的前车 */
 /* 不再自动帮你和前车保持距离：车距由你自己用油门、刹车控制（追尾就算撞车） */
 if(onAcc()&&!R.merged&&!(R.lc&&R.lc.merge))vt=Math.min(vt,Math.sqrt(2*7*Math.max(0,XTAP-9-p[0])));      /* 加速车道快到头还没并进去：只能刹车停下 */
 if(R.crash)vt=0;
 const v0=R.v;
 if(R.ph<2||R.ph===9){const vs=R.mz!=null||R.u<UDIV?V0:R.u<UARC0?Math.max(VR,V0-(R.u-UDIV)*.08):VR;R.v=R.v>vs?Math.max(vs,R.v-3*dt):Math.min(vs,R.v+1.5*dt)}      /* 匝道结束前：系统控制车速（城市 60 → 匝道 50） */
 else{PED.step(dt);R.v=Math.max(0,Math.min(70,R.v+PED.acc(R.v,grade(R.u))*dt));if(PED.b>.05&&R.v<.3)R.v=0}      /* 匝道起：你用油门、刹车踏板控制；不踩油门车速会慢慢掉 */
 if(R.crash)R.v=R.crash.c?Math.min(R.crash.c.cv,Math.max(0,v0-6*dt)):0;else if(R.v>vt)R.v=Math.max(vt,Math.min(R.v,v0)-8*dt);      /* 前面车太近、加速车道到头：系统帮你刹车（防止追尾） */
 // 并入后（或并线后半段）的前车：车距 FG 米、前车速度 FV
 let FG=1e9,FV=0;if(R.merged||(R.lc&&R.lc.merge&&t-R.lc.t0>1.5)){const myL=R.lcm?(R.d>5.6?ZF2:ZF1):ZF1;R.cars.forEach(c=>{if(c.road==='F'&&Math.abs(c.lane-myL)<1.6&&c.s>p[0]&&c.s-p[0]-4.6<FG){FG=c.s-p[0]-4.6;FV=c.cv}})}      /* 前车：你所在车道里最近的那辆（换线的车压过来一半也算） */
 // 像真人开车一样：两个键都没按、正在追近前车时，自动松油门／轻点刹车（最多 1.5 m/s²），把车距保持在约 2 秒；一直按着加速往前冲，就不帮你
 window.GAPS=R.merged&&FG<150&&R.v>3?FG/R.v:null;
 if(R.lcm&&R.d>5.6&&R.lastDone>0&&t-R.lastDone<6&&!R.ev.some(e=>e.key==='unsafeR'||e.key==='ciConflict'||e.key==='hardBrake'||e.key==='crash')){const bk=R.cars.filter(c=>c.road==='F'&&Math.abs(c.lane-ZF2)<1.6&&c.s<p[0]).sort((a,b)=>b.s-a.s)[0];if(bk){const g=p[0]-bk.s-4.6,h=g/Math.max(1,bk.cv);if(h<2&&bk.cv-R.v>2&&g/(bk.cv-R.v)<8&&!(FG<120&&R.v>=FV-1.5))ev('cutSlow',{add:`（你 ${Math.round(R.v*3.6)} km/h，后车 ${Math.round(bk.cv*3.6)} km/h，只隔 ${h.toFixed(1)} 秒）`})}}      /* 换进左车道后 6 秒内：后车比你快、追到你后面不到 2 秒 */
 {const zl=R.merged?ZF2:ZF1,hit=c=>{if(c.road!=='F'||c.crash)return false;const rel=c.s-p[0],dv=c.cv-R.v;return rel>-11&&rel<1.5||(rel<=-11&&rel>-45&&dv>1.5&&(-rel-4.6)/dv<4)};      /* 盲点监测：左边车道（并入前是右车道，并入后是中间车道）在你车旁到后面约 11 米有车，或后车很快逼近（3.5 秒内到），左镜的灯就亮；往那边打灯时闪 */
  const zl2=R.lcm&&R.d>5?ZF3:zl,L=R.cars.some(c=>Math.abs(c.lane-zl2)<1.2&&hit(c));window.BSM={L:L?(R.sig==='L'?2:1):0,R:0}}
 // 车速判断：城市道路限速 60、匝道建议 50、高速限速 110
 const kmh=R.v*3.6;R.rf=R.u<UARC1-8&&kmh>65?(R.rf||0)+dt:0;if(R.rf>1)ev('rampFast');      /* 弯道上太快 */
 if(R.merged){R.spF=kmh>122?(R.spF||0)+dt:0;if(R.spF>2)ev('speedF');
  {const fv=FG<150?Math.min(FV,30.56):30.56,safe=FG>=3*R.v||FG>=150;R.sF=t-R.mgT>5&&safe&&!R.lc&&R.v<.85*fv?(R.sF||0)+dt:0;if(R.sF>8)ev('lowSpd',{add:`（你 ${Math.round(kmh)} km/h，${FG<150?'前车':'限速'}约 ${Math.round(fv*3.6)} km/h，低于 ${Math.round(fv*3.6*.85)} 并持续 8 秒就算慢）`})}      /* 车距够时，比能开的速度（前车速度或限速 110）低 10% 以上，持续 4 秒 */
  if(t-R.mgT<6&&!R.ev.some(e=>e.key==='unsafeR'||e.key==='hardBrake'||e.key==='crash')){      /* 并入太快、急刹以后车速掉下来：后车逼近是急刹的结果，不再另判“太慢” */const bk=R.cars.filter(c=>c.road==='F'&&c.lane===ZF1&&c.s<p[0]).sort((a,b)=>b.s-a.s)[0];if(bk){const g=p[0]-bk.s-4.6,h=g/Math.max(1,bk.cv);if(h<2&&bk.cv-R.v>2&&g/(bk.cv-R.v)<8&&!(FG<120&&R.v>=FV-1.5))ev('cutSlow',{ah:-g-4.6,add:`（你 ${Math.round(kmh)} km/h，后车 ${Math.round(bk.cv*3.6)} km/h，只隔 ${h.toFixed(1)} 秒）`})}}      /* 并入后 6 秒内：后车比你快、追到你后面不到 2 秒 */
  }
 if(R.merged||(R.lc&&R.lc.merge&&t-R.lc.t0>1.5)){const g=FG,lv=FV;      /* 前车：g＝车距（米），车距÷你的车速＝几秒 */
  if(R.v>lv+.5&&(R.v*R.v-lv*lv)/(2*Math.max(1,g-4))>4.5)ev('hardBrake',{ah:g+4.6,add:`（当时你 ${Math.round(R.v*3.6)} km/h，前车 ${Math.round(lv*3.6)} km/h，车距约 ${Math.max(0,Math.round(g))} 米）`});      /* 要比 3.5 m/s² 更猛地刹车才不撞：算急刹 */
  const h=g/Math.max(1,R.v);R.tc=R.merged&&t-R.mgT>4&&h<.7?(R.tc||0)+dt:0;R.tc2=h<.45?(R.tc2||0)+dt:0;if((R.tc>3||R.tc2>1)&&!R.crash)ev('tooClose',{ah:g+4.6,add:`（当时你 ${Math.round(R.v*3.6)} km/h，离前车约 ${Math.max(0,Math.round(g))} 米，只有 ${h.toFixed(1)} 秒；2 秒应该约 ${Math.round(R.v*2)} 米）`})}      /* 并入 4 秒后还不到 1 秒、持续 3 秒；或任何时候不到 0.6 秒 */
 if(R.mz!=null)R.mz+=R.v*dt;else R.u+=R.v*dt;
 if(R.lc){const L=R.lc,k=Math.min(1,(t-L.t0)/L.T),s=k*k*k*(10-15*k+6*k*k),dd=(L.d1-L.d0)*30*k*k*(1-k)*(1-k)/L.T;R.d=L.d0+(L.d1-L.d0)*s;R.hd=-Math.atan2(dd,Math.max(1,R.v));
  if(!L.cancel&&!L.auto&&!L.cross&&Math.abs(R.d-L.d0)>.8){L.cross=1;const T2=targetCars(L.to),why=gapWhy(T2.L,T2.S);{const q0=me()[0],cc=R.cars.find(c=>(c.ci||c.vref!=null&&c.ph>=1&&c.ph<3)&&!c.gone&&Math.abs(c.s-q0)<20);if(cc)ev('ciConflict');else if(why)ev(why)}mk()}      /* 隔一条车道的车正打灯靠过来（或已经在换）、离你不到 20 米：判没注意到它 */      /* 车轮压到车道线：判空档，之后不能取消 */
  if(k>=1&&L.cancel){R.lc=null;R.hd=0;R.d=L.d1;mk()}else
  if(k>=1){R.lc=null;R.hd=0;R.d=L.d1;if(L.auto)setSig(null);else{R.lastDone=t;if(R.lcm)setSig(null)}if(L.merge){R.merged=true;R.mgT=t;setSig(null);const kh=R.v*3.6;if(R.mode==='A'){if(kh<94)ev('slowA')}else if(kh<72)ev('slowB')}mk()}}
 if(!R.lc&&R.sig&&R.lastDone>0&&t-R.lastDone>5&&R.sigT<R.lastDone)ev('sigOn');
 // 看后视镜／看盲点
 if(!R.look){const by=HBY();R.yaw+=(by-R.yaw)*Math.min(1,dt*3)}      /* 平时：在加速车道里头偏左（看得到左镜和左边的主路车流），并入后慢慢转回正前方 */
 if(R.look){const L=R.look,k9=Math.min(1,dt*12),sd=L.side==='L'?-1:1;if(R.hk&&R.t-(R.hkT||0)>4)R.hk=null;L.t+=dt*LOOKK*1.7*(L.k==='M'&&L.t<1.35?MSLOW:1);      /* 高速上观察是快速一瞥（比低速场景快约 1.7 倍：看镜子约 1.4 秒、回头约 1.1 秒） */if(L.k==='M'&&R.hk==='mir'&&L.t>1.2)L.t=1.2;if(L.k==='O'&&R.hk==='sho'&&L.t>.9)L.t=.9;      /* 按住“中、侧镜”：头停在中镜和侧镜之间，两面镜子都看得到；按住“盲点”：一直回头看着 */
  if((L.k==='M'||L.k==='C')&&L.t>.3)R.mCt=t;      // 看到中镜的时间（G 牌高速：每 5 秒左右看一次）
  if(L.k==='C'){if(L.t<.55){R.yaw+=(MYAW-R.yaw)*k9;R.pit+=(MPIT-R.pit)*k9}else{R.yaw+=(HBY()-R.yaw)*k9;R.pit+=(0-R.pit)*k9;if(L.t>.95){R.look=null;R.yaw=HBY();R.pit=0;mk();nextAct()}}}
  else if(L.k==='M'){if(R.lc&&!R.lc.cancel&&L.t<.55&&(R.t-R.lc.t0)/R.lc.T>=.5)L.k='C';      /* 换线过了一半还没转到侧镜：这次就只看中镜（不再转去看另一侧的外后视镜） */if(L.t<.55){R.yaw+=(MYAW-R.yaw)*k9;R.pit+=(MPIT-R.pit)*k9}else if(L.t<1.35){{const hm=R.hk==='mir'&&L.t>=1.1,ty=sd<0?MLYAW:MRYAW,tp=sd<0?MLPIT:MRPIT;R.yaw+=((hm?(ty+MYAW)/2:ty)-R.yaw)*k9;R.pit+=((hm?(tp+MPIT)/2:tp)-R.pit)*k9}      /* 左侧观察：中镜、左镜、左盲点都转得少一点，总的转动量和右侧观察一样 */if(L.t>1)R.mT[L.side]=t}
   else if(R.q[0]==='sho'){R.look=null;mk();nextAct()}      /* 侧面观察：看完外后视镜直接转头看盲点，中间不回到前方 */
   else{R.yaw+=(HBY()-R.yaw)*k9;R.pit+=(0-R.pit)*k9;if(L.t>1.7){R.look=null;R.yaw=HBY();R.pit=0;mk();nextAct()}}}
  else{if(L.t<.95){R.yaw+=((sd<0?-2.2:2.25)-R.yaw)*Math.min(1,dt*10);R.pit+=(-.03-R.pit)*k9;if(L.t>.6)R.oT[L.side]=t}
   else{R.yaw+=(HBY()-R.yaw)*Math.min(1,dt*12);R.pit+=(0-R.pit)*k9;if(L.t>1.3){R.oT[L.side]=t;R.look=null;R.yaw=HBY();R.pit=0;mk();nextAct()}}}}
 // 其他车：保持速度、跟前车；你在它车道上时把你当前车；你切到它前面太近时它刹车、按喇叭
 R.cars.forEach(c=>{if(c.crash){c.cv=Math.max(0,c.cv-6*dt);c.s+=c.cv*dt;return}
  const sg=Math.sign(c.vd)||1;let vt=Math.abs(c.vd);
  R.cars.forEach(o=>{if(o===c||o.road!==c.road||Math.abs(o.lane-c.lane)>(o.ci||c.ci?3.2:.1))return;const g=(o.s-c.s)*sg-4.6;      /* 正在换线的车：两条车道上的车都会跟它保持距离 */if(g>-1&&g<80)vt=Math.min(vt,Math.sqrt(o.cv*o.cv+2*2.5*Math.max(0,g-(c.tg?6:Math.max(7,FGAP(o.cv))))))});
  if(occ(c)){const g=((c.road==='A'?p[1]:p[0])-c.s)-4.6;if(g>-1&&g<80){const need=Math.sqrt(R.v*R.v+2*4*Math.max(0,g-6));if(need<vt){vt=need;if(c.cv-R.v>.5&&(c.cv*c.cv-R.v*R.v)/(2*Math.max(.5,g-2))>3.2&&!c.hk&&(R.lc||t-R.lastDone<3)){c.hk=true;honk()}}}}
  if(c.pace){const e=(c.s-p[0])-c.po;if(Math.abs(e)<3)c.got=1;if((c.got&&Math.abs(e)>10)||t-c.pT>16||R.merged||(R.lc&&R.lc.cross)){c.pace=0;c.vd=c.v0}      /* 盲点里的车：跟着你的车速，一直待在你左后方盲点；你明显加速或减速把它甩开（差 10 米），或 16 秒后，它才恢复自己的车速 */
   else{vt=Math.min(vt,Math.max(15,Math.min(32,R.v-.6*e)));const pv=c.cv;c.cv=c.cv>vt?Math.max(vt,c.cv-(c.got?1.2:4)*dt):Math.min(vt,c.cv+(c.got?.8:2)*dt);      /* 开过来时正常加减速；到了盲点以后跟着你的车速（变速慢一些） */c.bOn=pv-c.cv>.7*dt;c.s+=c.cv*dt;return}}
  if(c.cls&&(t-c.cls>14||c.s>me()[0]+12)){c.vd=c.v0;c.cls=0;c.tg=0}if(c.yd&&t-c.yd>8){c.vd=c.v0y;c.yd=0}      /* 让了 8 秒后恢复车速 */if(c.fb&&t-c.fb>4){c.vd=c.v0;c.fb=0}      /* 加速堵空档的车 7 秒后、突然减速的前车 4 秒后恢复 */
  {const pv=c.cv;c.cv=c.cv>vt?Math.max(vt,c.cv-(c.cv-vt>4?6:2.5)*dt):Math.min(vt,c.cv+1.2*dt);      /* 别的车：加减速都比较均匀（一般减速约 2.5、加速约 1.2 m/s²，只有快撞上才急刹） */const de=(pv-c.cv)/Math.max(dt,1e-3);c.bOn=de>.7||(c.bOn&&de>.15)}c.s+=c.cv*sg*dt;      /* 在减速：刹车灯亮 */
  {const s0=c.s;if(c.road==='A'&&c.vd<0&&c.s<-300)c.s+=1000;if(c.road==='W'&&c.s<-550)c.s+=2100;if(c.road==='F'&&c.lane!==ZF1&&c.s>1550)c.s-=2100;
   if(c.s!==s0){const d=Math.sign(c.s-s0);for(let k=0;k<30&&R.cars.some(o=>o!==c&&o.road===c.road&&o.lane===c.lane&&Math.abs(o.s-c.s)<14);k++)c.s+=d*15}}});      /* 车流循环回到远处时，不会刚好叠在别的车上 */
 // 相撞
 if(!R.crash){const mm=[p[0],p[1],p[2],2.3,.95];const H=R.cars.find(c=>{if(c.gone)return false;const q=carPos(c);if(Math.abs(q[0]-p[0])>8||Math.abs(q[1]-p[1])>8)return false;if(Math.abs(carY(c)-myY())>2)return false;return obbHit(mm,[q[0],q[1],q[2],2.3,.95])});
  if(H){H.crash=true;H.spin=.3;R.crash={t,c:H};{const vm=(R.v+H.cv)/2;R.v=vm;H.cv=vm}{const q=carPos(H),dx=(H.road==='P'?H.s-R.u:H.road==='F'?q[0]-p[0]:-1);if(dx>0&&dx<5.4)(H.s+=5.4-dx)}R.lc=null;R.hd=0;      /* 追尾时把前车挪到刚好贴着你的车头（不嵌进去）；撞上：两车速度合在一起、一起减速停下，不会穿过去；换线也停在原地 */crashSnd();if(H.ci||H.vref!=null){ev('ciConflict');CTIP(TT(TXT.crash[0]),'多车道换线，要留意隔一条车道的车')}ev('crash')}}
 if(R.crash&&t-R.crash.t>3){finish();return}}
function finish(){if(R.over)return;if(GSTD()&&!R.g5&&(R.g5m||0)>12){R.g5=1;ev('gMir5')}R.over=true;setSig(null);const o=$('ov');let h;
 if(!R.ev.length)h='<h2>驾驶总结</h2><div class="st">★★★</div><p>提前换到右车道进入匝道，在加速车道里提速、找空档，打灯、看后视镜、看盲点后顺利并入高速，做得很好。</p>';
 else h='<h2>驾驶总结</h2><p>这一趟有 '+R.ev.length+' 处需要注意：</p><div class="cards">'+R.ev.map(e=>`<div class="card">${e.img?`<img src="${e.img}">`:''}<b>${e.title}${SER.includes(e.key)?'<span class="tag s">严重</span>':'<span class="tag">扣分项</span>'}</b><span>${e.text}</span></div>`).join('')+'</div>';
 if(R.hard&&window.SITUI&&SITUI.cur!=null){SITUI.mark(SITUI.cur);h+=`<p style="color:#666;font-size:13px">${SITUI.curLine()}</p>`;SITUI.refresh()}
 o.innerHTML=`<div class="pn">${h}<br><button id="again">再来一次</button> <button id="home" style="background:#6b7280">返回选择</button></div>`;o.style.display='flex';
 $('again').onclick=()=>{o.style.display='none';newRun(true);playing=true};$('home').onclick=()=>{o.innerHTML=HOME;o.style.display='flex';bindHome()}}
// ================= 渲染循环 =================
let last=0,fovH=FOVD;
MRL.rt.setSize(512,256);MRR.rt.setSize(512,256);
{const vf=h=>2*Math.atan(Math.tan(h/2*Math.PI/180)/2)*180/Math.PI;MRL.c.fov=vf(16);MRL.dir.set(Math.sin(3.6*Math.PI/180),-.03,-1).normalize();MRR.c.fov=vf(24);MRR.dir.set(-Math.sin(7.6*Math.PI/180),-.03,-1).normalize();[MRL,MRR].forEach(m=>m.c.updateProjectionMatrix())}      // 外后视镜：左镜平面镜约 16°，右镜约 24°（有盲区）
function placeMine(){const p=me();place(mine,p[0],p[1],p[2],myY());mine.userData.bl.forEach(m=>{m.position.x=(R.sig==='R'?-1:1)*Math.abs(m.position.x)})}
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0),HY=headS(R,dt);last=ts;step(dt);const bl=Math.sin(ts/1000*15)>0;const p=me();
 R.cars.forEach(c=>{const q=carPos(c);place(c.c,q[0],q[1],q[2]+(c.spin||0),carY(c));c.c.visible=!c.gone&&Math.hypot(q[0]-p[0],q[1]-p[1])<420;if(c.bk)c.bk.forEach(m=>m.visible=!!c.bOn)});
 placeMine();mine.userData.bl.forEach(m=>m.visible=!!R.sig&&bl);fadeBB(BB2);
 sunFollow(p[1]+10,-p[0]);
 if(R.sig&&playing&&!R.over){const on=Math.sin(ts/1000*9.4)>0;$('sg').style.opacity=on?1:.15;if(on!==loop.sgOn){loop.sgOn=on;tick(on)}}
 const q=p;
 if(view===1){const h=q[2]+HY.y+yawD,L=R.look?6:10,fT=FOVD;      /* 观察时不放大画面，只转头 */fovH+=(fT-fovH)*Math.min(1,dt*3.5);{const sz=ren.getSize(new T.Vector2());cam.aspect=sz.x/sz.y}cam.fov=Math.min(105,2*Math.atan(Math.tan(fovH*Math.PI/360)/cam.aspect)*180/Math.PI);cam.updateProjectionMatrix();
  const ox=.38*Math.cos(q[2]),oz=.38*Math.sin(q[2]),bx0=-q[0]+Math.sin(q[2])*.2,bz0=q[1]-Math.cos(q[2])*.2;const sk=R.crash&&R.t-R.crash.t<.7?(1-(R.t-R.crash.t)/.7)*.12:0;
  const Y=myY();cam.position.set(bx0+ox+(Math.random()-.5)*sk,Y+1.25+(Math.random()-.5)*sk,bz0+oz+(Math.random()-.5)*sk);
  const gr=R.mz!=null?0:grade(R.u);cam.lookAt(-q[0]-Math.sin(h)*L+ox,Y+1.25+L*BASEP+HY.p*L+gr*L*Math.cos(HY.y),q[1]+Math.cos(h)*L+oz);      /* 上坡时视线跟着往上 */
  cockpit.visible=true;cockpit.position.set(bx0,Y+1.25,bz0);cockpit.rotation.order='YXZ';cockpit.rotation.y=-q[2];cockpit.rotation.x=-Math.atan(gr);
  const dh=normA(q[2]-lastH)/Math.max(dt,.001);lastH=q[2];wheel.rotation.z+=((Math.max(-2.6,Math.min(2.6,dh*2.4)))-wheel.rotation.z)*Math.min(1,dt*10)}
 else{cockpit.visible=false;if(cam.fov!==62){cam.fov=62;cam.updateProjectionMatrix()}const h=q[2];cam.position.set(-q[0]+Math.sin(h)*26,42+myY(),q[1]-Math.cos(h)*26);cam.lookAt(-q[0]-Math.sin(h)*14,myY(),q[1]+Math.cos(h)*14)}      /* 俯视：跟着你的车，从后上方往前看 */
 $('sp').textContent=Math.round(R.v*3.6);if(cluster)cluster(Math.round(R.v*3.6));
 if(view===1&&((loop.fc=(loop.fc||0)+1)&1)===0){const m=MR[(loop.fc>>1)%MR.length],sa=ren.shadowMap.autoUpdate;cockpit.updateMatrixWorld(true);
  m.c.position.copy(cockpit.localToWorld((m.cp||m.pos).clone()));m.c.lookAt(m.c.position.clone().add(m.dir.clone().transformDirection(cockpit.matrixWorld)));
  cockpit.visible=false;ren.shadowMap.autoUpdate=false;const mv=mine.visible;if(m!==MRI)mine.visible=true;ren.setRenderTarget(m.rt);ren.render(scene,m.c);mine.visible=mv;ren.setRenderTarget(null);ren.shadowMap.autoUpdate=sa;cockpit.visible=true}
 mine.visible=false;ren.render(scene,cam);      /* 只有驾驶视角（不分屏） */
 requestAnimationFrame(loop)}
rs();newRun(false);setView(1);requestAnimationFrame(loop);
const HOME=$('ov').innerHTML;
function bindHome(){document.querySelectorAll('.md').forEach(b=>b.onclick=()=>{DIFF=b.dataset.diff||'easy';$('ov').style.display='none';newRun(true);playing=true})}
bindHome();
$('hm').onclick=()=>{if(R)R.over=true;playing=false;const o=$('ov');o.innerHTML=HOME;o.style.display='flex';bindHome()};
