// ============================================================
// highway-off.js — 项目：驶出高速（高速往东，你在右数第二条车道，车流约 80 → 换一次线进最右车道（出口专用道，前面直接分出去变匝道）→ 离出口还远，跟上车流加速到 110 左右 → 快到出口再减速 → 开到匝道弯道结束）
// ============================================================
// 道路来自 lib/road2.js（城市道路，和换线、进入高速同一条路），高速在路堤上，城市道路从桥上跨过去。出口在城市道路西边（桥前）
// 路线坐标 (x,z)：x 向东为正，z 向北为正；画到场景里是 (-x, y, z)
const H=ROADOPT.hwy,ZA=H.ZA,HY=3.2;
const ZF1=ZA+3.75,ZF2=ZA+7.5,ZF3=ZA+11.25,ZMED=ZA+15.7,ZW1=ZA+20.15,ZW2=ZA+23.9,ZW3=ZA+27.65;      // 高速往东：最右是出口专用道（中心 z=ZA），再往左三条车道；中间隔离墙，往西三条
const XW=-1800,XLEN=3400;      // 高速从 x=-1800 画到 1600
// 出口：ZA 是出口减速车道的中心线。XT0 开始渐宽（70 米），XT1 起全宽，XG 分岔（虚线结束）；匝道先直 AA 米，右弯 60°（半径 RE），斜着往东南 DD 米，再左弯 60°，最后往东 BB 米到停车线 XS
const RE=130,TH=Math.PI/3,AA=7.5,BB=22,ZEND=470,XS=-14;
const DD=(ZA-ZEND-2*RE*(1-Math.cos(TH)))/Math.sin(TH),XG=XS-BB-AA-2*RE*Math.sin(TH)-DD*Math.cos(TH),XT0=XG-370,XT1=XT0+70;      // 出口减速车道约 370 米（从 110 换进来还有足够的距离减速）
const X0=-1420;      // 你出发的位置（右数第二条车道）
// 紧急车辆（highway-pol.html）：你在最右车道，前方路肩上警车截停了一辆车（闪灯、不鸣笛）。要提前换到左边一条车道、和警车隔开一条车道开过去，超过后再回右道
const POL=!!window.HPOL,XPOL=-1240,XP0=XPOL-450,XPEND=XPOL+500;
// 你的路线 P：沿出口车道的中心线（高速部分在 z=ZA），分岔后是匝道，过了停车线再往东一点
const PP=(()=>{const pts=[[XW,ZA]];let x=XG,z=ZA,h=Math.PI/2;pts.push([x,z]);
 const seg=(len,k)=>{const n=Math.ceil(len);for(let i=0;i<n;i++){const ds=len/n;h+=k*ds/2;x+=Math.sin(h)*ds;z+=Math.cos(h)*ds;h+=k*ds/2;pts.push([x,z])}};
 seg(AA,0);seg(RE*TH,1/RE);seg(DD,0);seg(RE*TH,-1/RE);seg(BB+40,0);return pts})();
const P0=path(PP),P=u=>{const a=P0(u),b=P0(Math.max(0,u-1.5)),c=P0(Math.min(P0.len-.01,u+1.5));return[a[0],a[1],Math.atan2(c[0]-b[0],c[1]-b[1])]};P.len=P0.len;
const uAtX=x=>{for(let u=0;u<P.len;u+=.1)if(P(u)[0]>=x)return u;return P.len};
const UG=uAtX(XG),UC1=UG+AA,UC2=UC1+RE*TH,UC3=UC2+DD,UC4=UC3+RE*TH,US=uAtX(XS),UCR=uAtX(-7.2);      // 分岔、第一个弯、斜直段、第二个弯、停车线、匝道接上城市道路
const yP=u=>u<UG?HY:HY*(1-ss(UG+40,UG+300,u));      // 匝道从分岔后 40 米开始下坡，到城市道路时回到地面
const grade=u=>(yP(u+1)-yP(u-1))/2;
const ZT=x=>ZA+.3-4.8*(1-ss(XG,XG+20,x));      // 高速路堤顶面右边缘：分岔口之前有出口专用道和路肩
const RS=[],TX0=XG-12,TX1=-11.6;      // 匝道的采样点：地形要贴着匝道两边
const Lw=u=>1.875+.125*ss(UG,UG+40,u);      // 匝道半宽：分岔后 40 米从 3.75 慢慢放宽到 4 米
const ASP=M(0x6e6e76,{side:T.DoubleSide}),SHO=M(0x8d8d92,{side:T.DoubleSide}),WL=BM(WH),YL=BM(0xf2c12e),CON=M(0xb5b7bb);
// 匝道：分岔后先是白线（和高速右边线一起分开），之后左边黄线、右边白线，右边有路肩
{const YF=(x,z,u)=>yP(u),L=Lw,Rt=u=>-Lw(u);
 strip(P,UG,UCR,Rt,L,.07,ASP,YF);
 strip(P,UG,UG+50,u=>L(u)-.2,u=>L(u)-.05,.09,WL,YF);strip(P,UG+50,UCR-6,u=>L(u)-.2,u=>L(u)-.05,.09,YL,YF);strip(P,UG,UCR-6,u=>Rt(u)+.05,u=>Rt(u)+.2,.09,WL,YF);
 strip(P,UG,UCR-12,u=>Rt(u)-1.5,Rt,.065,SHO,YF);
 // 分岔口：高速右边线和匝道左边线之间铺满路面（两条白线中间）
 strip(P,UG,UG+40,L,u=>{const q=P(u),zl=q[1]+Math.sin(q[2])*L(u);return L(u)+Math.max(0,(ZA+1.875-zl)/Math.max(.5,Math.sin(q[2])))},.066,ASP,YF);
 // 停车线
 strip(P,US-.25,US+.25,Rt,L,.1,WL,YF);
 for(let u=UG;u<UCR+6;u+=1){const q=P(u),lx=-Math.cos(q[2]),lz=Math.sin(q[2]);RS.push([q[0],q[1],yP(u),Lw(u)+(u<UCR-12?1.5:0)+.35])}}
// 高速（东西向，在 HY 米高的路堤上，城市道路从桥上跨过去）：往东三条车道 + 出口减速车道，往西三条车道，路肩，中间隔离墙
{const Y=HY,EL=u=>[u+XW,0,Math.PI/2];EL.len=XLEN;
 const Z=z=>u=>{const q=EL(u);return[q[0],z,q[2]]},o=x=>x-XW;
 const band=(z0,z1,mat,y)=>strip(Z((z0+z1)/2),0,XLEN,-(z1-z0)/2,(z1-z0)/2,Y+y,mat);
 band(ZA+1.875,ZA+13.125,ASP,.03);band(ZA+13.125,ZA+15.1,SHO,.025);band(ZA+16.3,ZA+18.275,SHO,.025);band(ZA+18.275,ZA+29.525,ASP,.03);band(ZA+29.525,ZA+32,SHO,.025);
 strip(Z(ZA),0,XLEN,u=>ZT(u+XW)-ZA,1.875,Y+.02,SHO);
 // 路堤：顶面（铺在车道下面）＋两边斜坡到地面；匝道旁边那一段用下面的高度场
 {const GM=M(0x7fae5a,{side:T.DoubleSide});strip(Z(ZA),0,XLEN,u=>ZT(u+XW)-ZA-.6,34,Y-.03,GM);
  const sl=(e,s)=>{let pos=[],idx=[],k=0;const out=()=>{if(k>1){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,GM);m.receiveShadow=true;scene.add(m)}pos=[];idx=[];k=0};
   for(let x=XW;x<=XW+XLEN;x+=x>XT0-60&&x<XG+60?4:20){if(s<0&&x>TX0&&x<TX1){out();continue}const z=e(x);pos.push(-x,Y-.03,z,-x,-.05,z+s*2.4*HY);if(k)idx.push(k-2,k-1,k,k-1,k+1,k);k+=2}out()};
  sl(x=>ZT(x)-.6,-1);sl(()=>ZA+34,1)}
 // 最右的出口专用道：一直全宽，到分岔口直接分出去变成匝道
 strip(Z(ZA),0,o(XG),-1.875,1.875,Y+.031,ASP);strip(Z(ZA-1.8),0,o(XG),-.08,.08,Y+.06,WL);
 for(let x=XW;x<XW+XLEN;x+=100){const w=new T.Mesh(new T.BoxGeometry(100,.85,.5),CON);w.position.set(-(x+50),Y+.425,ZMED);scene.add(w)}      // 隔离墙
 // 标线：往东左边黄线、车道之间虚线；右车道和出口车道之间是虚线（短虚线），到分岔口为止；其他地方是高速右边的白实线
 strip(Z(ZA+13.05),0,XLEN,-.08,.08,Y+.06,YL);dashes(Z(ZA+5.625),0,XLEN,0,.2,Y+.06,WL,3,9);dashes(Z(ZA+9.375),0,XLEN,0,.2,Y+.06,WL,3,9);
 dashes(Z(ZA+1.875),0,o(XT0),0,.2,Y+.06,WL,3,9);dashes(Z(ZA+1.875),o(XT0),o(XG),0,.32,Y+.06,WL,1.5,3);strip(Z(ZA+1.875),o(XG),XLEN,-.08,.08,Y+.06,WL);
 strip(Z(ZA+18.35),0,XLEN,-.08,.08,Y+.06,YL);dashes(Z(ZA+22.025),0,XLEN,0,.2,Y+.06,WL,3,9);dashes(Z(ZA+25.775),0,XLEN,0,.2,Y+.06,WL,3,9);strip(Z(ZA+29.45),0,XLEN,-.08,.08,Y+.06,WL)}
// 匝道旁边的地形（高度场）：远处是高速路堤的斜坡，靠近匝道的地方贴着匝道的高度，离开路边再按 1:2.4 接回去
{const GM=M(0x7fae5a,{side:T.DoubleSide}),S=2.4,x0=TX0,x1=TX1,z0=ZEND-30,z1=ZA+.4,dx=1.5,dz=1.5,nx=Math.ceil((x1-x0)/dx),nz=Math.ceil((z1-z0)/dz),pos=[],idx=[];
 const emb=(x,z)=>{const e=ZT(x)-.6;return z>=e?HY-.03:Math.max(-.05,HY-.03-(e-z)/S)};
 const hgt=(x,z)=>{let h=emb(x,z),bd=1e9,b=null;for(const r of RS){const d=(r[0]-x)*(r[0]-x)+(r[1]-z)*(r[1]-z);if(d<bd){bd=d;b=r}}if(!b)return h;const e=Math.max(0,Math.sqrt(bd)-b[3]),yr=b[2]-.04;return Math.min(Math.max(h,yr-e/S),yr+e/S)};
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=Math.min(x1,x0+i*dx),z=Math.min(z1,z0+j*dz);pos.push(-x,hgt(x,z),z);if(i&&j){const k=j*(nx+1)+i;idx.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,GM);m.receiveShadow=true;scene.add(m)}
// 高速西边更远的地方也铺上草地（lib/road2.js 只铺到 x=-600）
for(let x=XW-100;x<-600;x+=100){const m=new T.Mesh(new T.BoxGeometry(100,.1,800),R2M.g);m.position.set(-(x+50),-.06,ZA);m.receiveShadow=true;scene.add(m)}
// 城市道路西边的树：挡在匝道上的不要
TREES.forEach(t=>{const p=t.g.position,x=-p.x,z=p.z;if(RS.some(r=>Math.hypot(r[0]-x,r[1]-z)<r[3]+4))t.g.visible=false});
// ---------- 标志牌 ----------
function post(x,z,ry,w,hh,tex,y0,yb){const g=new T.Group(),pm=M(0x8a9099);const n=w>1.6?2:1;for(let i=0;i<n;i++)g.add(mesh(new T.CylinderGeometry(.06,.06,y0+hh,8),pm,n>1?(i?w*.3:-w*.3):0,(y0+hh)/2,.06));
 const f=mesh(new T.PlaneGeometry(w,hh),new T.MeshBasicMaterial({map:tex,transparent:true}),0,y0+hh/2,0);f.rotation.y=Math.PI;g.add(f);
 const b=mesh(new T.PlaneGeometry(w,hh),pm,0,y0+hh/2,.01);g.add(b);g.position.set(-x,yb||0,z);g.rotation.y=ry||0;scene.add(g);return g}
// 绿色出口预告牌：上面黄色 EXIT 342 小牌，下面 G One Plus Rd，再下面距离或斜箭头
const EXS=dist=>cv(512,360,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f6c71b';x.fillRect(250,0,250,64);x.fillStyle='#111';x.font='bold 46px Arial';x.textAlign='center';x.fillText('EXIT 342',375,48);
 x.fillStyle='#0f6b3a';x.fillRect(0,64,w,h-64);x.strokeStyle='#fff';x.lineWidth=7;x.strokeRect(10,74,w-20,h-84);x.fillStyle='#fff';x.font='bold 66px Arial';x.fillText('G One Plus Rd',w/2,186);
 if(dist){x.font='bold 64px Arial';x.fillText(dist,w/2,300)}else{x.strokeStyle='#fff';x.lineWidth=16;x.beginPath();x.moveTo(220,320);x.lineTo(290,250);x.stroke();x.beginPath();x.moveTo(310,228);x.lineTo(262,236);x.lineTo(302,276);x.closePath();x.fill()}});
post(-1180,ZA-5.7,-Math.PI/2,3.4,2.4,EXS('1 km'),2.0,HY-.3);post(XT0-40,ZA-5.7,-Math.PI/2,3.4,2.4,EXS(null),2.0,HY-.3);      /* 立在路肩外面的草地上 */
// 分岔口的 EXIT 小牌（绿底白字＋斜箭头）
{const t=cv(256,180,(x,w,h)=>{x.fillStyle='#0f6b3a';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#fff';x.font='bold 64px Arial';x.textAlign='center';x.fillText('EXIT',w/2,82);
  x.strokeStyle='#fff';x.lineWidth=12;x.beginPath();x.moveTo(100,160);x.lineTo(150,110);x.stroke();x.beginPath();x.moveTo(166,92);x.lineTo(128,98);x.lineTo(160,130);x.closePath();x.fill()});
 const q=P(UG+34);post(q[0]+1,(q[1]+ZA+1.9)/2+.6,-Math.PI/2,1.0,.7,t,1.4,HY)}
// 黄底黑字建议速度 60 km/h（匝道右边，第一个弯之前）
const ADV=cv(200,300,(x,w,h)=>{const rr=(a,b,ww,hh,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+ww,b,a+ww,b+hh,r);x.arcTo(a+ww,b+hh,a,b+hh,r);x.arcTo(a,b+hh,a,b,r);x.arcTo(a,b,a+ww,b,r);x.closePath()};
 x.clearRect(0,0,w,h);rr(2,2,w-4,h-4,14);x.fillStyle='#f6c71b';x.fill();x.lineWidth=5;x.strokeStyle='#111';rr(9,9,w-18,h-18,10);x.stroke();
 x.fillStyle='#111';x.fillRect(9,h-76,w-18,67);x.textAlign='center';x.font='bold 140px Arial';x.fillText('60',w/2,170);x.fillStyle='#f6c71b';x.font='bold 50px Arial';x.fillText('km/h',w/2,h-24)});
{const u=UG+12,q=P(u),rx=Math.cos(q[2]),rz=-Math.sin(q[2]),o=Lw(u)+2.2;post(q[0]+rx*o,q[1]+rz*o,-q[2],.6,.9,ADV,1.6,yP(u))}
// 停车标志（红色八角形 STOP），在停车线右边
{const t=cv(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.save();x.translate(128,128);x.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;x.lineTo(Math.cos(a)*124,Math.sin(a)*124)}x.closePath();x.fillStyle='#fff';x.fill();
  x.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;x.lineTo(Math.cos(a)*112,Math.sin(a)*112)}x.closePath();x.fillStyle='#c8102e';x.fill();x.fillStyle='#fff';x.font='bold 70px Arial';x.textAlign='center';x.fillText('STOP',0,25);x.restore()});
 const q=P(US),rx=Math.cos(q[2]),rz=-Math.sin(q[2]),o=Lw(US)+1.4;post(q[0]+rx*o+.5,q[1]+rz*o,-q[2],.75,.75,t,1.6,0)}
// 高速限速牌 MAXIMUM 110
{const t=cv(200,300,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='#111';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#111';x.textAlign='center';x.font='bold 40px Arial';x.fillText('MAXIMUM',w/2,62);
  x.font='bold 120px Arial';x.fillText('110',w/2,190);x.fillRect(8,h-70,w-16,62);x.fillStyle='#fff';x.font='bold 46px Arial';x.fillText('km/h',w/2,h-22)});
 [-1600,-1000].forEach(x=>post(x,ZA-5.5,-Math.PI/2,1.0,1.5,t,1.6,HY-.28))}
BB2.visible=false;BB1.add(mesh(new T.BoxGeometry(.5,3,.5),M(0x3a3f47),0,-1.5,0));{const q=P(UC1+45),h=q[2];placeBB(BB1,q[0]+Math.cos(h)*11,q[1]-Math.sin(h)*11,Math.PI/2+.5,0)}      /* 匝道弯道里边、前方约 45 米：开到弯道（结束前 2～3 秒）正好在前面 */      /* 快到出口、离弯道不远的地方，右边路堤下面一块高一些的广告牌（立柱加长 3 米） */
// ---------- 状态 ----------
const mine=car(C[0]);
let R=null,round=0,playing=false,gt=0,view=1,yawD=0,az=2.4,el=.85,drag=false,lx=0,ly=0,DIFF='easy';
const live=[];
const TXT={
 wrongSig:["转向灯打错了方向","出口在右边，要换进右边的出口车道就打右转灯。"],
 noSig:["换线前没有打转向灯","换线和进出口车道都要先打转向灯，让旁边车道和后面的车知道你要过去。"],
 sigShort:["转向灯打得太晚","转向灯要提前打，至少闪 3 秒左右再换线（打灯、看后视镜、看盲点，做完正好 3 秒左右）。"],
 gMir5:["高速上没有经常看中镜","G 牌路考：在高速上正常行驶时，大约每 5～10 秒要看一次中镜（按“中镜”），随时掌握后面车流的情况。超过 12 秒一次都没看，考官会扣分（换线过程中的时间不算）。"],
 noMirror:["换线前没有看后视镜","换线前要看中间后视镜和右边的外后视镜，看清后面和右边车道的车流。"],
 noShoulder:["没有回头看盲点","后视镜看不到车身右后方的盲区。换线、进入出口车道前一定要回头看一眼右边的盲点。"],
 oldShoulder:["看完盲点隔太久才动","看盲点要在动之前的最后一刻做，看完马上换线。隔了几秒，盲区里可能已经有车开进来了。"],
 unsafeN:["换线时离目标车道的前车太近","要换过去的车道上，那辆车在你斜前方，离你太近。换过去会紧贴在它车尾后面，它一刹车就会追尾。要等它开远一些、留出安全距离再换。"],
 unsafeB:["旁边车道的车就在你旁边（盲区里）还换线","要过去的车道上有车和你并排或在你侧后方的盲区里，过去就会撞上它。确认旁边没车再动。"],
 unsafeR:["后面的车开过来太近还过去，逼它刹车","要过去的车道上，后面有车比你快、离你又不够远，你过去它就得刹车让你。要等它过去，或者等它离你足够远再动。"],
 unsafeF:["插到前车后面太近","要过去的车道上，前面的车比你慢、离你太近。要等它和你拉开距离再过去。"],
 lateRight:["快到出口才换到最右车道","看到出口预告牌（1 km）以后，就要找机会提早换到最右车道（出口专用道），不要拖到快到出口了还在主路车道上。"],
 missExit:["错过了出口","要提早按 后视镜 → 看盲点 → 换线 换进最右车道，这条车道前面直接分出去就是出口匝道。过了分岔口还在主路上，就只能开到下一个出口。"],
 slowHwy:["还在高速主路上就开始减速","驶出高速要先换进最右的出口车道，快到出口时再在出口车道和匝道上减速。在主路上就减速，后面的车只能跟着急刹，非常危险。"],
 rampFast:["匝道弯道上太快","出口匝道弯道的建议速度是 60 km/h。快到出口时就在出口车道里把车速降下来，进弯前降到 60 左右。"],
 tooClose:["跟前车太近","高速上要和前车保持约 2 秒的距离。一直贴得很近（不到 0.7 秒，比如 100 km/h 时不到 20 米）就扣分。"],
 hardBrake:["冲到前车后面，只能急刹","和前车的车速差太大、距离又近，只能急刹才不撞上。要提早松开加速、点减速。"],
 crash:["和别的车相撞","换线前一定要看后视镜和回头看盲点，确认有足够的空档。"],
 speedF:["高速上超速","这段高速限速 110，不要超过限速。"],
 lowSpd:["车流顺畅时开得太慢","高速上前面车距很充足（3 秒以上）时，车速不要长时间（8 秒以上）比能开的速度低 15% 以上：前面没车就按限速 110，前面有车就按前车的速度。开得太慢，后面的车只能急刹或频繁换线。"],
 cutSlow:["车速太慢就换线，后车很快逼近（抢了后车的路权）","换进去的时候车速比这条车道的车流慢，后车很快追到你后面不到 2 秒的距离，只能刹车让你。换线前要先把车速调到和目标车道差不多，换过去后后车离你至少 2 秒。（如果前面的车本来就慢、你只是跟着前车的速度，不算你的错。）"],
 stay80:["换到最右车道后一直只开 80","原来的车道车多才开 80；换进最右车道时离出口还很远，前面也没有慢车，应该跟上车流加速到 110 左右，快到出口（看到带箭头的 EXIT 牌）再减速。一直只开 80，后面的车只能跟着你或者急着超你。"],
noMove:["经过路边停着的警车时没有隔开一条车道","安省法规（Slow Down, Move Over）：路肩上停着闪灯的警车、救护车、消防车、拖车（2027 年 1 月 1 日起还包括闪黄灯的公路养护车、公用事业车、垃圾车、道路救援车）时，要减速、小心经过；条件允许时要安全地换到旁边一条车道，和它隔开一整条车道再经过。警察、工作人员可能就站在车旁边。"],
 lateMove:["离警车太近才换道","远远看到路肩上闪灯的警车，就要提早准备、安全时换到左边一条车道。离得太近才动，换道过程中还是贴着警车开过去。"],
 earlyBack:["还没完全超过警车就换回右道","要等整辆车都超过警车、在后视镜里能看到它，再安全地换回右道。"],
 noBack:["超过警车后没有回到右车道","超过路边的警车以后，没有需要就回到右车道（靠右行驶，左道用来超车）。"],
 rampFastC:["进匝道弯道时车速太快","匝道弯道建议 60 km/h。快到出口时就要在出口车道里把车速降下来，进弯前降到 60 左右。"]};
const SER=['unsafeN','unsafeB','unsafeR','unsafeF','crash','missExit','noStop','noMove'];
// 其他车：road A＝城市道路（往北，s＝z，lane＝x），F＝高速往东（s＝x，lane＝z），W＝高速往西，P＝最右的出口专用道（沿你的路线 P，s＝u，分岔后走匝道）
function carPos(c){if(c.road==='P'){const q=P(c.s);return[q[0],q[1],q[2]]}if(c.road==='A')return[c.lane,c.s,c.lane<0?Math.PI:0];if(c.road==='F')return[c.s,c.lane,Math.PI/2];return[c.s,c.lane,-Math.PI/2]}
// 刹车灯：车尾两个红灯＋光晕，车在减速时亮
function brakeL(g){const ms=[];[-1,1].forEach(sx=>{const m=mesh(new T.BoxGeometry(.36,.17,.06),new T.MeshBasicMaterial({color:0xff1a1a}),sx*.6,.86,-2.39);m.visible=false;g.add(m);ms.push(m);
 const h=mesh(new T.PlaneGeometry(.85,.5),new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:.55,depthWrite:false}),sx*.6,.86,-2.46);h.rotation.y=Math.PI;h.visible=false;g.add(h);ms.push(h)});return ms}
function add(road,lane,s,v,o){const c=car(C[1+Math.random()*8|0]);live.push(c);const k=Object.assign({c,road,lane,s,vd:v,cv:Math.abs(v),bk:brakeL(c)},o||{});R.cars.push(k);return k}
function newRun(inc){live.forEach(o=>{scene.remove(o);freeObj(o)});live.length=0;if(inc)round++;{const b=document.getElementById('bmc');if(b)b.style.display='none'}R0KEY=null;      /* 只有一个镜子键：换线时是“中、侧镜”，换完线变成“中镜” */
 if(POL)return polRun();
 R={hard:DIFF==='hard',t:0,u:uAtX(X0),d:3.75,v:22.2,ph:1,sig:null,sigT:-9,mT:{},oT:{},look:null,yaw:0,pit:0,ev:[],over:false,cars:[],lc:null,lastDone:-9,q:[],hd:0};
 // 城市道路：两个方向都有车
 for(let k=0;k<10;k++)add('A',[1.75,5.25][k%2],200+k*70+Math.random()*20,V0);for(let k=0;k<10;k++)add('A',-1.75-(k%2)*3.5,250+k*70+Math.random()*20,-V0);
 // 你的车道（右数第二条）：前后各有车，速度和你差不多
 [55,100,150,205,260].forEach(d=>add('F',ZF1,X0+d+Math.random()*8,22.2));[-40,-85].forEach(d=>add('F',ZF1,X0+d,22.2));      // 这条车道车多，大家都只开 80 左右
 for(let k=0;k<34;k++)add('F',ZF2,XW+k*100+Math.random()*30,27+Math.random()*2);      // 左边一条车道开 100 左右
 // 最右的出口专用道：一团一团的车（2～3 辆、间距 33～38 米），团和团之间 120～160 米的空档；车速约 108，比你快：一团车从后面超过去以后，就有空档可以换过去，换过去要马上加速跟上。它们到出口都走匝道
 {const VR1=30,uX=x=>x-XW,c0=X0+15+Math.random()*20,gp=()=>R.hard?85+Math.random()*30:125+Math.random()*35,sp=()=>R.hard?38+Math.random()*10:33+Math.random()*5;      /* 困难：空档小一些、不等距 */let x=c0+gp()/2,k=0,n=2+(Math.random()*2|0);
  while(x<XG-150){add('P',0,uX(x),VR1);if(++k===n){x+=gp();k=0;n=2+(Math.random()*2|0)}else x+=sp()}
  x=c0-55-Math.random()*10;k=0;n=2+(Math.random()*2|0);while(x>X0-900){add('P',0,uX(x),VR1);if(++k===n){x-=gp();k=0;n=2+(Math.random()*2|0)}else x-=sp()}}
 for(let k=0;k<30;k++)add('F',ZF3,XW+k*115+Math.random()*30,30.5+Math.random()*2);      // 左车道快一些
 for(let k=0;k<36;k++)add('W',[ZW1,ZW2,ZW3][k%3],XW+k*95+Math.random()*40,-(29+Math.random()*3));
 if(window.PED){PED.mount();PED.reset();PED.show(true)}      /* 开局油门停在保持 80 的位置 */
 mine.visible=false;setSig(null);banner('高速往东','');mk();$('sp').textContent='80'}
const accN=v=>Math.max(.6,2.37-.045*v);      // 和进入高速一样：50→100 约 10 秒
function banner(t,col,big){const b=$('bn');b.textContent=t;b.style.color=col||'';if(big){const e=$('cf');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}}
function flash(t){const f=$('fl');f.textContent=t;f.style.opacity=1;clearTimeout(flash.h);flash.h=setTimeout(()=>f.style.opacity=0,1800)}
function setSig(s){R.sig=s;R.sigT=R.t;const e=$('sg');e.style.display=s?'block':'none';e.textContent=s==='L'?'⬅':'➡';if(s)tick(true);mk()}
function mk(){const on={acc:!!R.acc,dec:!!R.dec,mir:(R.look&&R.look.k==='M')||R.q.includes('mir'),sho:(R.look&&R.look.k==='O')||R.q.includes('sho'),mirC:(R.look&&R.look.k==='C')||R.q.includes('mirC'),obs:!!R.look||R.q.includes('sho'),sigR:!!R.sig,go:!!R.lc||R.q.includes('go')};{const b=$('bgo'),h=R.q.includes('go')&&!R.lc?'换线<small>已按 · 稍等</small>':'换线<small>Go</small>';if(b&&b.innerHTML!==h)b.innerHTML=h}document.querySelectorAll('.b').forEach(b=>b.classList.toggle('on',!!on[b.dataset.m]))}
// 你的位置：沿路线 P 的 u，再往左偏 d 米（d＝7.5 中间车道，3.75 右车道，0 出口车道）
function me(){if(R.mz!=null)return[R.mx,R.mz,Math.PI/2];const q=P(R.u),lx=-Math.cos(q[2]),lz=Math.sin(q[2]);return[q[0]+lx*R.d,q[1]+lz*R.d,q[2]+R.hd]}
const myY=()=>R.mz!=null?HY:yP(R.u);
const carY=c=>c.road==='A'?Yart(c.s):c.road==='P'?yP(c.s):HY;
const onHwy=()=>R.mz!=null||R.u<UG;
let SNC=null;
function snap(ah){try{ah=ah||0;{const sz=ren.getSize(new T.Vector2());ren.setScissorTest(false);ren.setViewport(0,0,sz.x,sz.y)}const cvs=ren.domElement,W=360,H=240;if(!cvs.width)return null;if(!SNC)SNC=new T.PerspectiveCamera(45,1,1,500);SNC.aspect=cvs.width/cvs.height;SNC.updateProjectionMatrix();
 const p0=me(),cx=p0[0]+Math.sin(p0[2])*ah/2,cz=p0[1]+Math.cos(p0[2])*ah/2,hh=Math.max(55,(ah/2+9)/.414),p=[cx,cz,p0[2]];SNC.position.set(-p[0],hh+myY(),p[1]);SNC.up.set(Math.sin(p[2])*-1,0,Math.cos(p[2]));SNC.lookAt(-p[0],myY(),p[1]);const vc=cockpit.visible,vm=mine.visible;cockpit.visible=false;mine.visible=true;placeMine();ren.render(scene,SNC);cockpit.visible=vc;mine.visible=vm;
 const c2=document.createElement('canvas');c2.width=W;c2.height=H;const sw=Math.min(cvs.width,cvs.height*W/H),sh=sw*H/W;c2.getContext('2d').drawImage(cvs,(cvs.width-sw)/2,(cvs.height-sh)/2,sw,sh,0,0,W,H);return c2.toDataURL('image/jpeg',.82)}catch(e){return null}}
function ev(key,o){o=o||{};if(R.ev.some(e=>e.key===key))return;const t=TXT[key];R.ev.push({key,title:TT(t[0]),text:t[1]+(o.add||''),img:snap(o.ah)});coachFlash(TT(t[0]))}
// ---------- 按钮 ----------
// 左边：右转灯（自己打）、右侧观察（中镜 → 右镜 → 右盲点）；换完线转向灯自动关
function canRight(){return onHwy()&&!R.lc&&R.d>1&&R.ph<9}
function cmd(m){if((m==='mir'||m==='sho')&&R){R.hk=m;R.hkT=R.t}if(!R||R.over||!playing)return;
 if(m==='pl'){polCmd();return}
 if(m==='kl'){if(!R.pend&&!R.lc){R.keep=true;polKey()}return}      // 保持本车道行驶（不换道）
 if(m==='sigL'){setSig(R.sig==='L'?null:'L');return}      // 左转灯（出口在右边，打左灯算打错）
 if(m==='acc'||m==='dec'){R[m]=true;R[m==='acc'?'dec':'acc']=false;mk();return}
 if(m==='sigR'){setSig(R.sig==='R'?null:'R');return}      // 右转灯：自己打，再按一下关掉
 if((m==='mir'||m==='mirC')&&R.lc&&!POL&&R.look&&R.look.k!=='O'){R.look=null;R.q=R.q.filter(x=>x==='go');doAct(m);return}      /* 换线中再按镜子：马上重新看（不排队），按当时车身位置看哪一侧 */
 if(m==='obs'){if(R.look||R.q.length)return;doAct('mir');R.q.push('sho');return}      // 右侧观察：中镜＋右镜，再回头看右盲点
 if(m==='mirC'){if(R.look||R.q.length){if(R.q.length<3&&!R.q.includes('mirC'))R.q.push(m);mk();return}doAct(m);return}      // G 牌高速：只看中镜
 if(m==='mir'||m==='sho'||m==='go'){if(R.look||R.q.length){if(R.q.length<3&&!(m==='go'&&R.q.includes('go')))R.q.push(m);mk();return}      /* 换线键只记一次，按下后显示“已按 · 稍等” */doAct(m)}}
function doAct(m){if(m==='go'){if(!R.lc)startChange();return}if(m==='mir'&&R.lc&&!R.lc.cancel&&(R.t-R.lc.t0)/R.lc.T>=.5)m='mirC';      /* 换线过了一半：按镜子键只看中镜（不再看另一侧的外后视镜） */R.look={k:m==='mirC'?'C':m==='mir'?'M':'O',t:0,side:POL&&R.pend?R.pend.to:lcSide()};      /* 换线中（G2、G 都一样）：车身过半之前看要去的那一侧，过半以后看原来那一侧 */mk()}
const GSTD=()=>{if(window.MOCK)return MOCK.level==='g';if(window.LIC)return LIC==='g';try{const q=new URLSearchParams(location.search).get('lic');if(q)return q==='g';return localStorage.getItem('rt_lic')==='g'}catch(e){return false}};
function lcSide(){const L=R.lc;if(!L)return 'R';return !L.cancel&&(R.t-L.t0)/L.T>=.5?(L.to==='L'?'R':'L'):L.to}
function nextAct(){while(R.q.length&&!R.look){const m=R.q.shift();doAct(m)}mk()}      /* 排着的动作一个接一个做完（“换线”不是转头动作，做完要接着做下一个，否则后面的键会一直亮着、按什么都没反应） */
function cmdUp(m){if(!R)return;if((m==='mir'||m==='mirC'||m==='sho')&&(R.hk===m||(m==='mirC'&&R.hk==='mir')))R.hk=null;if(m==='acc'||m==='dec'){R[m]=false;mk()}}
addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='ArrowUp')cmd('acc');if(e.key==='ArrowDown')cmd('dec')});addEventListener('keyup',e=>{if(e.key==='ArrowUp')cmdUp('acc');if(e.key==='ArrowDown')cmdUp('dec')});
// 空档：L＝目标车道上其他车 [{s,cv}]，s 是沿车道的位置；S＝你的位置
function gapWhy(L,S){let w=null;L.forEach(c=>{if(w)return;const dz=c.s-S,dv=c.cv-R.v;
  if(dz>=1.5&&dz<5.6)w='unsafeN';else if(dz<1.5&&dz>-12)w='unsafeB';      /* 那辆车大半在你前面（斜前方）：离前车太近；并排或在侧后方：盲区 */
  else if(dz<0){const g=-dz-4.6;if(g<Math.max(6,.6*c.cv)+Math.max(0,dv)**2/4)w='unsafeR'}
  else{const g=dz-4.6+dv*2;if(g<Math.max(3,.2*R.v))w='unsafeF'}});return w}
function startChange(){if(!canRight())return;const x=me()[0],t=R.t,toExit=R.d<5;
 if(toExit&&x>XG-12){flash('已经到分岔口，来不及了');return}
 if(!R.sig)ev('noSig');else if(R.sig!=='R')ev('wrongSig');else if(t-R.sigT<3)ev('sigShort');
 if(!(R.mT.R!=null&&t-R.mT.R<10))ev('noMirror');
 if(!(R.oT.R!=null&&t-R.oT.R<10))ev('noShoulder');else if(t-R.oT.R>2.5)ev('oldShoulder');
 const tz=ZA+R.d-3.75,why=gapWhy(R.cars.filter(c=>c.road==='P'?tz<ZA+.5&&!c.gone:c.road==='F'&&Math.abs(c.lane-tz)<.5).map(c=>({s:carPos(c)[0],cv:c.cv})),x);if(why)ev(why);
 R.lc={to:'R',d0:R.d,d1:R.d-3.75,t0:t,T:4};mk()}      /* 横向换过去约 4 秒 */
// ---------- 紧急车辆（POL） ----------
let PCAR=null;
function polRun(){
 R={t:0,u:uAtX(XP0),d:0,v:30.6,ph:1,sig:null,sigT:-9,mT:{},oT:{},look:null,yaw:0,pit:0,ev:[],over:false,cars:[],lc:null,lastDone:-9,q:[],hd:0,pend:null};
 for(let k=0;k<10;k++)add('A',[1.75,5.25][k%2],200+k*70+Math.random()*20,V0);for(let k=0;k<10;k++)add('A',-1.75-(k%2)*3.5,250+k*70+Math.random()*20,-V0);
 {const uX=x=>x-XW;add('P',0,uX(XP0-80),30.6);add('P',0,uX(XPOL+280),31);add('P',0,uX(XPOL+360),31)}      // 你这条（最右）车道：后面一辆，警车前面远处两辆
 {let x=XP0-260+Math.random()*60;while(x<XPEND+400){if(Math.abs(x-XP0)>50)add('F',ZF1,x,30.6+Math.random());x+=180+Math.random()*90}}      // 左边一条车道：车少，空档大
 for(let k=0;k<30;k++)add('F',ZF2,XW+k*115+Math.random()*30,30+Math.random()*2);for(let k=0;k<26;k++)add('F',ZF3,XW+k*130+Math.random()*30,32+Math.random()*2);
 for(let k=0;k<36;k++)add('W',[ZW1,ZW2,ZW3][k%3],XW+k*95+Math.random()*40,-(29+Math.random()*3));
 // 路肩上：警车（闪灯、不鸣笛）截停了一辆车（警车在后面）
 if(!PCAR){const pc=car(0x101114),L=polDeco(pc),sc=car(C[2]);const gl=c=>{const t=cv(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,c);g.addColorStop(.45,c.replace(',1)',',.55)'));g.addColorStop(1,c.replace(',1)',',0)'));x.fillStyle=g;x.fillRect(0,0,w,h)});const sp=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));sp.scale.set(3.2,3.2,1);return sp};
  const sr=gl('rgba(255,40,40,1)'),sb=gl('rgba(60,110,255,1)');sr.position.set(.45,1.75,-.2);sb.position.set(-.45,1.75,-.2);pc.add(sr,sb);PCAR={pc,rd:L.rd,bu:L.bu,sc,sr,sb}}      /* 警灯外面加一圈很亮的光晕，远远就能看到在闪 */
 place(PCAR.pc,XPOL,ZA-3.25,Math.PI/2,HY);place(PCAR.sc,XPOL+9,ZA-3.3,Math.PI/2,HY);
 if(!PCAR.bb){PCAR.bb=billboard('highway-pol')}placeBB(PCAR.bb,XPOL+400,ZA-14,me()[2],0);      // 路边广告牌：在超过警车后那块限速牌（XPOL+240）之后
 mine.visible=false;setSig(null);banner('高速往东 · 最右车道','');polKey();mk();$('sp').textContent='110'}
function polKey(){const b=$('bpl');if(!b||!R)return;const L=R.d<1.9;b.innerHTML=TT(L?'安全换到左道':'安全换到右道')+'<small>'+(L?'Move left':'Move right')+'</small>';b.classList.toggle('on',!!R.pend||!!R.lc);const k=$('bkl');if(k)k.classList.toggle('on',!!R.keep&&!R.pend&&!R.lc)}
// 按“安全换到左／右道”：系统自己打灯、看镜子，等目标车道有足够空档再换（你只决定什么时候换）
function polCmd(){if(R.pend||R.lc)return;R.keep=false;const to=R.d<1.9?'L':'R',x=me()[0];
 if(to==='R'&&x<XPOL+10)R.eb=1;      // 还没完全超过警车就要回右道
 R.pend={to,t:R.t,x};setSig(to);R.look={k:'M',t:0,side:to};R.q=['sho'];polKey()}      /* 系统自己观察：中镜 → 那一侧的外后视镜 → 回头看那一侧的盲点 */
function polStep(t,p,dt){const x=p[0];
 if(R.pend){const P0=R.pend;if(t-P0.t>3.2&&!R.look){const tz=P0.to==='L'?ZF1:ZA,why=gapWhy(R.cars.filter(c=>c.road==='P'?tz<ZA+.5&&!c.gone:c.road==='F'&&Math.abs(c.lane-tz)<.5).map(c=>({s:carPos(c)[0],cv:c.cv})),x);
   if(!why){if(P0.to==='L'&&x>XPOL-100&&!R.lm){R.lm=1;ev('lateMove')}if(P0.to==='R'&&R.eb&&x<XPOL+8)ev('earlyBack');R.lc={to:P0.to,d0:R.d,d1:P0.to==='L'?3.75:0,t0:t,T:5};R.pend=null;polKey()}}}
 if(!R.lc&&!R.pend)polKey();
 if(!R.pp&&x>=XPOL){R.pp=1;if(R.d<1.9)ev('noMove',{ah:6})}      // 开到警车旁边时还在右道（或刚开始换）
 if(R.pp&&!R.nb&&x>XPOL+330&&R.d>1.9&&!(R.lc&&R.lc.to==='R')&&!(R.pend&&R.pend.to==='R')){R.nb=1;ev('noBack')}
 if(R.lc&&R.lc.d1>1&&R.keep)R.keep=false;
 if(x>=XPEND&&!R.lc)finish()}
// ---------- 每一帧 ----------
function occ(c){const p=me();if(c.road==='P')return R.mz==null&&!c.gone&&Math.abs(R.d)<2.7;if(c.road==='F')return onHwy()&&Math.abs(p[1]-c.lane)<2.7;if(c.road==='A')return R.u>US-5&&Math.abs(p[0]-c.lane)<2.7;return false}
let R0KEY=null;function mirKey(){const lp=R.lc&&!R.lc.cancel&&!POL?(R.t-R.lc.t0)/R.lc.T:0;const k=POL||R.ph>=2&&!R.lc||lp>=.5?'mirC':'mir';      /* 换线过了一半也算换完 */      /* 换进出口车道一完成，镜子键就变成“中镜” */if(k===R0KEY)return;R0KEY=k;if(R.hk==='mir')R.hk=null;const b=document.getElementById('bmi');if(!b)return;b.dataset.m=k;b.innerHTML=k==='mirC'?TT('中镜')+'<small>Centre mirror</small>':TT('中、侧镜')+'<small>Mirrors</small>';try{mk()}catch(e){}}
function step(dt){if(!playing||R.over)return;R.t+=dt;gt=R.t;const t=R.t;mirKey();const p=me();
 // 指令和阶段
 if(POL)polStep(t,p,dt);
 if(!POL&&!R.b0&&t>=.6){R.b0=1;banner('考官：从下一个出口（342 G One Plus Rd）驶出高速','#ffe27a',1)}
 /* 转向灯自己打（左边的转向灯键） */      /* 听完指令系统自动打右转灯（和进入高速一样，转向灯不用你管） */
 if(!POL&&R.ph===1&&R.d<.5&&!R.lc){R.ph=2;R.p2=t;banner('你来控制车速和减速时机','#ffe27a')}
 if(!POL&&R.ph===1&&!R.lr&&R.d>1.8&&!(R.lc&&R.lc.d1<1)&&p[0]>XG-450){R.lr=1;ev('lateRight')}
 if(!POL&&R.ph<=2&&p[0]>=XG-300&&(R.ph===2||R.d<.5)){R.ph=3;0}
 if(!POL&&R.ph<=3&&R.u>=UG){if(R.d>1.8&&!(R.lc&&R.lc.d1<1)){ev('missExit');R.ph=9;R.miss=t;R.mx=p[0];R.mz=p[1];R.lc=null;R.hd=0;setSig(null)}else{R.ph=4;0}}
 if(R.ph===4&&R.u>=UC1+2){if(R.v*3.6>76)ev('rampFastC',{add:'（进弯时 '+Math.round(R.v*3.6)+' km/h）'});R.ph=5;R.p5=t;banner('驶出高速完成','')}      /* 开到匝道第一个弯就结束（后面接城市道路） */
 if(!POL&&R.ph===2&&GSTD()&&!R.lc)R.g5m=Math.max(R.g5m||0,t-Math.max(R.mCt||0,R.p2,R.lastDone||0));      /* 只算换线完成后正常行驶的时间（换线期间不算） */if(R.ph>=3&&GSTD()&&!R.g5&&(R.g5m||0)>12){R.g5=1;ev('gMir5')}      /* G 牌：换进出口车道后、往前开的这段，每 5 秒左右看一次中镜；快到出口时再判 */      /* G 牌：在高速上行驶（出口前），每 5 秒左右要看一次中镜 */
 if(R.ph===9&&t>R.miss+3){finish();return}
 // 停车线：车头＝车中心往前 2.3 米
 if(false){const front=R.u+2.3,dist=US-front;/* 已停用（匝道停车线不判），对应的文字已删 */
  if(R.v<.15&&dist>-.5){R.stT=(R.stT||0)+dt;if(R.stT>.6){if(dist>6)ev('farStop');R.ph=5;R.p5=t;banner('停稳了','')}}else R.stT=0;
  if(dist<-.8&&R.v>.5){ev('noStop');R.ph=5;R.p5=t}}
 if(R.ph===5&&t>R.p5+1){finish();return}
 // 车速：你用加速／减速按钮控制（按住起作用，松开保持车速）
 let vt=99;
 R.cars.forEach(c=>{if(!occ(c))return;const q=carPos(c),g=(c.road==='A'?Math.abs(q[1]-p[1]):c.road==='P'?c.s-R.u:q[0]-p[0])-4.6;if(POL&&(c.road==='F'||c.road==='P')&&(g>-2&&g<60))vt=Math.min(vt,Math.sqrt(c.cv*c.cv+2*4*Math.max(0,g-Math.max(8,FGAP(c.cv)))))});
 if(R.crash)vt=0;
 const v0=R.v,PD=!POL&&window.PED;if(PD){PD.step(dt);R.v=Math.max(0,Math.min(70,R.v+PD.acc(R.v,grade(R.u))*dt));if(PD.b>.05&&R.v<.3)R.v=0}      /* 油门、刹车踏板：不踩油门车速会慢慢掉 */
 else{const aT=R.acc?accN(R.v)-9.8*grade(R.u)*.6:R.dec?-3.5:-9.8*grade(R.u)*.3;R.a=(R.a||0)+(aT-(R.a||0))*Math.min(1,dt*4);R.v=Math.max(0,Math.min(36,R.v+R.a*dt));if(R.dec&&R.v<.3)R.v=0}
 if(R.crash)R.v=R.crash.c?Math.min(R.crash.c.cv,Math.max(0,v0-6*dt)):0;else if(R.v>vt)R.v=Math.max(vt,Math.min(R.v,v0)-8*dt);      // 快撞上前车：系统帮你刹车
 // 前车（你现在这条车道）：两个键都没按、正在追近前车时，像真人一样松油门／轻点刹车，保持约 2 秒
 let FG=1e9,FV=0;if(R.mz==null&&!R.lc&&R.d<.5)R.cars.forEach(c=>{if(c.road==='P'&&!c.gone&&c.s>R.u&&c.s-R.u-4.6<FG){FG=c.s-R.u-4.6;FV=c.cv}});if(onHwy()&&!R.lc)R.cars.forEach(c=>{if(c.road==='F'&&Math.abs(c.lane-p[1])<1.9&&c.s>p[0]&&c.s-p[0]-4.6<FG){FG=c.s-p[0]-4.6;FV=c.cv}});
 if(POL){if(FG<200&&!R.acc&&!R.dec&&!R.crash){const want=Math.max(FV-2.5,FV+(FG-2*R.v)/4);if(R.v>want)R.v=Math.max(want,R.v-1.5*dt)}}      /* 警车场景：车速还是系统帮你跟车 */
 window.GAPS=!POL&&FG<150&&R.v>3?FG/R.v:null;
 if(!POL){const inP=R.d<1.8,hit=(rel,cv)=>{const dv=cv-R.v;return rel>-11&&rel<1.5||(rel<=-11&&rel>-45&&dv>1.5&&(-rel-4.6)/dv<4)};      /* 盲点监测：左右车道在你车旁到后面约 11 米有车，或后车很快逼近，对应那边镜子上的灯亮；往那边打灯时闪 */
  const L=R.cars.some(c=>c.road==='F'&&!c.gone&&!c.crash&&c.lane===(inP?ZF1:ZF2)&&hit(c.s-p[0],c.cv)),Rt=!inP&&R.cars.some(c=>c.road==='P'&&!c.gone&&!c.crash&&hit(c.s-R.u,c.cv));
  window.BSM={L:L?(R.sig==='L'?2:1):0,R:Rt?(R.sig==='R'?2:1):0}}
 if(!POL&&R.ph===1&&R.d>1.8&&!R.lc&&t>8){const fv=FG<150?Math.min(FV,30.56):30.56;R.sL=(FG>=3*R.v||FG>=150)&&R.v<.85*fv?(R.sL||0)+dt:0;if(R.sL>8)ev('lowSpd',{add:`（你 ${Math.round(R.v*3.6)} km/h，${FG<150?'前车':'限速'}约 ${Math.round(fv*3.6)} km/h）`})}      /* 还在主路上：车距够却比能开的速度低 10% 以上 */
 if(!POL&&R.lastDone>0&&t-R.lastDone<6&&R.d<.5&&!R.ev.some(e=>e.key==='unsafeR')){const bk=R.cars.filter(c=>c.road==='P'&&!c.gone&&c.s<R.u).sort((a,b)=>b.s-a.s)[0];if(bk){const g=R.u-bk.s-4.6,h=g/Math.max(1,bk.cv);if(h<2&&bk.cv-R.v>2&&g/(bk.cv-R.v)<8&&!(FG<120&&R.v>=FV-1.5))ev('cutSlow',{add:`（你 ${Math.round(R.v*3.6)} km/h，后车 ${Math.round(bk.cv*3.6)} km/h，只隔 ${h.toFixed(1)} 秒）`})}}      /* 换进出口车道后 6 秒内：后车比你快、追到你后面不到 2 秒 */
 if(!POL&&R.hard&&!R.pcS&&R.ph===1&&t>3&&!R.lc){const c=R.cars.filter(c=>c.road==='P'&&!c.gone&&c.s-R.u<-12&&c.s-R.u>-90).sort((a,b)=>b.s-a.s)[0];if(c){R.pcS=1;Object.assign(c,{pace:1,pT:t,po:-7,v0:c.vd})}}      /* 从出口车道后面已有的车里挑一辆（不凭空出现） */      /* 困难：出口车道上一辆车开到你右后方盲点里，跟着你的车速 */
 // 车速判断
 const kmh=R.v*3.6;
 if(!POL&&onHwy()&&R.ph<9){R.sH=R.d>1.8&&kmh<72&&!(FG<45&&FV*3.6<80)?(R.sH||0)+dt:0;if(R.sH>2)ev('slowHwy')}      /* 主路上（还没进出口车道）就减速；前车慢逼你慢的不算 */
 {const inR=!POL&&Math.abs(R.d)<.4&&!R.lc&&R.ph<9,far=p[0]<XG-300,fv=FG<150?Math.min(FV,30.56):30.56,free=FG>=3*R.v||FG>=150;R.s80=inR&&far&&free&&R.v<.85*fv?(R.s80||0)+dt:0;if(R.s80>7)ev('stay80')}      /* 在最右车道、离分岔口还有 300 米以上、前面没有慢车：7 秒还没加速到 96 以上 */
 R.spF=onHwy()&&kmh>122?(R.spF||0)+dt:0;if(R.spF>2)ev('speedF');
 R.rf=R.ph<5&&((R.u>UC1+5&&R.u<UC2)||(R.u>UC3+5&&R.u<UC4))&&kmh>73?(R.rf||0)+dt:0;if(R.rf>1)ev('rampFast');
 if(FG<200&&t-R.lastDone>4&&!R.lc){const g=FG,lv=FV,h=g/Math.max(1,R.v);
  if(R.v>lv+.5&&(R.v*R.v-lv*lv)/(2*Math.max(1,g-4))>4.5)ev('hardBrake',{ah:g+4.6,add:`（当时你 ${Math.round(kmh)} km/h，前车 ${Math.round(lv*3.6)} km/h，车距约 ${Math.max(0,Math.round(g))} 米）`});
  R.tc=h<.7?(R.tc||0)+dt:0;R.tc2=h<.45?(R.tc2||0)+dt:0;if(R.tc>3||R.tc2>1)ev('tooClose',{ah:g+4.6,add:`（当时你 ${Math.round(kmh)} km/h，离前车约 ${Math.max(0,Math.round(g))} 米，只有 ${h.toFixed(1)} 秒；2 秒应该约 ${Math.round(R.v*2)} 米）`})}
 if(R.mz!=null)R.mx+=R.v*dt;else R.u+=R.v*dt;
 if(R.lc){const L=R.lc,k=Math.min(1,(t-L.t0)/L.T),s=k*k*k*(10-15*k+6*k*k),dd=(L.d1-L.d0)*30*k*k*(1-k)*(1-k)/L.T;R.d=L.d0+(L.d1-L.d0)*s;R.hd=-Math.atan2(dd,Math.max(1,R.v));
  if(k>=1){R.lc=null;R.hd=0;R.d=L.d1;R.lastDone=t;setSig(null);mk()}}
 // 看后视镜／看盲点（右边）
 if(R.look){const L=R.look,k9=Math.min(1,dt*12),sd=L.side==='L'?-1:1;if(R.hk&&R.t-(R.hkT||0)>4)R.hk=null;L.t+=dt*LOOKK*(POL?1:1.7)*(L.k==='M'&&L.t<1.35?MSLOW:1);      /* 高速上观察是快速一瞥 */if(L.k==='M'&&R.hk==='mir'&&L.t>1.2)L.t=1.2;if(L.k==='O'&&R.hk==='sho'&&L.t>.9)L.t=.9;      /* 按住“中、侧镜”：头停在中镜和侧镜之间，两面镜子都看得到；按住“盲点”：一直回头看着 */
  if((L.k==='M'||L.k==='C')&&L.t>.3)R.mCt=t;      // 看到中镜的时间（G 牌高速：每 5 秒左右看一次）
  if(L.k==='C'){if(L.t<.55){R.yaw+=(MYAW-R.yaw)*k9;R.pit+=(MPIT-R.pit)*k9}else{R.yaw+=(0-R.yaw)*k9;R.pit+=(0-R.pit)*k9;if(L.t>.95){R.look=null;R.yaw=0;R.pit=0;mk();nextAct()}}}
  else if(L.k==='M'){if(R.lc&&!R.pend&&!R.lc.cancel&&L.t<.55&&(R.t-R.lc.t0)/R.lc.T>=.5)L.k='C';if(L.t<.55){R.yaw+=(MYAW-R.yaw)*k9;R.pit+=(MPIT-R.pit)*k9}else if(L.t<1.35){const hm=R.hk==='mir'&&L.t>=1.1,ty=L.side==='L'?MLYAW:MRYAW,tp=L.side==='L'?MLPIT:MRPIT;R.yaw+=((hm?(ty+MYAW)/2:ty)-R.yaw)*k9;R.pit+=((hm?(tp+MPIT)/2:tp)-R.pit)*k9;if(L.t>1&&L.side!=='L')R.mT.R=t}
   else if(R.q[0]==='sho'){R.look=null;mk();nextAct()}      /* 侧面观察：看完外后视镜直接转头看盲点，中间不回到前方 */
   else{R.yaw+=(0-R.yaw)*k9;R.pit+=(0-R.pit)*k9;if(L.t>1.7){R.look=null;R.yaw=0;R.pit=0;mk();nextAct()}}}
  else{if(L.t<.95){R.yaw+=((sd<0?-2.2:2.25)-R.yaw)*Math.min(1,dt*10);R.pit+=(-.03-R.pit)*k9;if(L.t>.6)R.oT.R=t}
   else{R.yaw+=(0-R.yaw)*Math.min(1,dt*12);R.pit+=(0-R.pit)*k9;if(L.t>1.3){R.oT.R=t;R.look=null;R.yaw=0;R.pit=0;mk();nextAct()}}}}
 // 其他车：保持速度、跟前车；你在它车道上时把你当前车；你切到它前面太近时它刹车、按喇叭
 R.cars.forEach(c=>{if(c.gone)return;if(c.crash){c.cv=Math.max(0,c.cv-6*dt);c.s+=c.cv*dt;return}
  const sg=Math.sign(c.vd)||1;let vt=Math.abs(c.vd);
  if(c.road==='P'){if(c.s>UC2+40&&(c.s>P.len-5||!(q=>inView(q[0],q[1]))(carPos(c)))){c.gone=true;return}      /* 只在你看不到它的时候才去掉 */if(c.s>UG-320)vt=Math.min(vt,Math.sqrt(16.5*16.5+2*2.2*Math.max(0,UC1-c.s)));      /* 出口车道的车：快到出口减速，匝道弯道约 50 */
   if(R.mz==null&&Math.abs(R.d)<2.7){const g=R.u-c.s-4.6;if(g>-1&&g<80){const need=Math.sqrt(R.v*R.v+2*4*Math.max(0,g-6));if(need<vt){vt=need;if(c.cv-R.v>.5&&(c.cv*c.cv-R.v*R.v)/(2*Math.max(.5,g-2))>3.2&&!c.hk&&(R.lc||t-R.lastDone<3)){c.hk=true;honk()}}}}}
  R.cars.forEach(o=>{if(o===c||o.gone||o.road!==c.road||o.lane!==c.lane)return;const g=(o.s-c.s)*sg-4.6;if(g>-1&&g<80)vt=Math.min(vt,Math.sqrt(o.cv*o.cv+2*2.5*Math.max(0,g-Math.max(7,FGAP(o.cv)))))});
  if(c.road==='F'&&onHwy()&&Math.abs(p[1]-c.lane)<2.7){const g=(p[0]-c.s)-4.6;if(g>-1&&g<80){const need=Math.sqrt(R.v*R.v+2*4*Math.max(0,g-6));if(need<vt){vt=need;if(c.cv-R.v>.5&&(c.cv*c.cv-R.v*R.v)/(2*Math.max(.5,g-2))>3.2&&!c.hk&&(R.lc||t-R.lastDone<3)){c.hk=true;honk()}}}}
  if(!POL&&c.road==='P'&&!R.cty&&R.sig==='R'&&t-R.sigT>4&&R.d>1.5&&!R.lc&&R.ph===1){const rel=c.s-R.u,ah=R.cars.filter(o=>o.road==='P'&&!o.gone&&o.s>R.u).map(o=>o.s-R.u-4.6);if(rel<3&&rel>-30&&!R.cars.some(o=>o!==c&&o.road==='P'&&!o.gone&&o.s-R.u>rel&&o.s-R.u<3)&&(!ah.length||Math.min(...ah)>14)){R.cty=c;c.ctyT=t}}      /* 你打右转灯够久、前面有空档：右后方最近的那辆车收一点油，让你进来（不急刹） */
  if(R.cty===c){const rel=c.s-R.u;if(R.d<1||R.ph>=3||t-c.ctyT>10||c.gone){R.cty=null;R.ctyDone=1}else{c.pace=0;const tg=rel>-22?R.v-2.5:R.v;vt=Math.min(vt,Math.max(tg,c.cv-3))}}
  if(c.pace){const e=(c.s-R.u)-c.po;if(Math.abs(e)<3&&!c.got){c.got=1;c.gotT=t}if((c.got&&Math.abs(e)>10)||t-c.pT>10||(c.got&&t-c.gotT>4)||(R.sig==='R'&&t-R.sigT>4)||R.d<1||R.ph>=3||(R.lc&&R.lc.cross)){c.pace=0;c.vd=c.v0}      /* 盲点里的车：你明显加速或减速甩开它（差 10 米），或 16 秒后，才恢复自己的车速 */
   else{vt=Math.min(vt,Math.max(15,Math.min(32,R.v-.6*e)));const pv=c.cv;c.cv=c.cv>vt?Math.max(vt,c.cv-(c.got?1.2:4)*dt):Math.min(vt,c.cv+(c.got?.8:2)*dt);      /* 开过来时正常加减速；到了盲点以后跟着你的车速（变速慢一些） */c.bOn=pv-c.cv>.7*dt;c.s+=c.cv*dt;return}}
  {const pv=c.cv;c.cv=c.cv>vt?Math.max(vt,c.cv-(c.cv-vt>4?6:2.5)*dt):Math.min(vt,c.cv+1.2*dt);      /* 别的车：加减速都比较均匀，只有快撞上才急刹 */const de=(pv-c.cv)/Math.max(dt,1e-3);c.bOn=de>.7||(c.bOn&&de>.15)}c.s+=c.cv*sg*dt;      /* 在减速：刹车灯亮 */
  {const s0=c.s;if(c.road==='A'){if(c.vd<0&&c.s<-300)c.s+=1000;if(c.vd>0&&c.s>1400)c.s-=1000}if(c.road==='W'&&c.s<XW)c.s+=XLEN;if(c.road==='F'&&c.s>XW+XLEN)c.s-=XLEN;
   if(c.s!==s0){const d=Math.sign(c.s-s0);for(let k=0;k<30&&R.cars.some(o=>o!==c&&o.road===c.road&&o.lane===c.lane&&Math.abs(o.s-c.s)<14);k++)c.s+=d*15}}});      /* 车流循环回到远处时，不会刚好叠在别的车上 */
 // 相撞
 if(!R.crash){const mm=[p[0],p[1],p[2],2.3,.95];const Hh=R.cars.find(c=>{if(c.gone)return false;const q=carPos(c);if(Math.abs(q[0]-p[0])>8||Math.abs(q[1]-p[1])>8)return false;if(Math.abs(carY(c)-myY())>2)return false;return obbHit(mm,[q[0],q[1],q[2],2.3,.95])});
  if(Hh){const q0=carPos(Hh),ahead=(q0[0]-p[0])*Math.sin(p[2])+(q0[1]-p[1])*Math.cos(p[2]);CTIP(TT(TXT.crash[0]),R.lc?'换线前请确认盲点和空档':ahead>2?'请注意和前车的距离':ahead<-2?'主路上减速太多，后车会追尾':'换线前请确认盲点和空档');      /* 换线时撞上／追尾前车／减速太多被后车追尾 */
   Hh.crash=true;Hh.spin=.3;R.crash={t,c:Hh};{const vm=(R.v+Hh.cv)/2;R.v=vm;Hh.cv=vm}{const q=carPos(Hh),dx=(Hh.road==='P'?Hh.s-R.u:Hh.road==='F'?q[0]-p[0]:-1);if(dx>0&&dx<5.4)(Hh.s+=5.4-dx)}R.lc=null;R.hd=0;      /* 追尾时把前车挪到刚好贴着你的车头（不嵌进去）；撞上：两车速度合在一起、一起减速停下，不会穿过去；换线也停在原地 */crashSnd();ev('crash')}}
 if(R.crash&&t-R.crash.t>3){finish();return}}
function finish(){if(R.over)return;R.over=true;setSig(null);const o=$('ov');let h;
 if(!R.ev.length&&POL)h='<h2>驾驶总结</h2><div class="st">★★★</div><p>提早换到左道、和路边的警车隔开一条车道经过，超过后又回到右道，做得很好。</p>';
 else if(!R.ev.length)h='<h2>驾驶总结</h2><div class="st">★★★</div><p>提早换进最右的出口车道，换过去后跟上车流加速，快到出口才减速，进匝道弯道时车速合适，做得很好。</p>';
 else h='<h2>驾驶总结</h2><p>这一趟有 '+R.ev.length+' 处需要注意：</p><div class="cards">'+R.ev.map(e=>`<div class="card">${e.img?`<img src="${e.img}">`:''}<b>${e.title}${SER.includes(e.key)?'<span class="tag s">严重</span>':'<span class="tag">扣分项</span>'}</b><span>${e.text}</span></div>`).join('')+'</div>';
 o.innerHTML=`<div class="pn">${h}<br><button id="again">再来一次</button> <button id="home" style="background:#6b7280">返回选择</button></div>`;o.style.display='flex';
 $('again').onclick=()=>{o.style.display='none';newRun(true);playing=true};$('home').onclick=()=>{o.innerHTML=HOME;o.style.display='flex';bindHome()}}
// ================= 渲染循环 =================
let last=0,fovH=FOVD;
MRL.rt.setSize(512,256);MRR.rt.setSize(512,256);
{const vf=h=>2*Math.atan(Math.tan(h/2*Math.PI/180)/2)*180/Math.PI;MRL.c.fov=vf(16);MRL.dir.set(Math.sin(3.6*Math.PI/180),-.03,-1).normalize();MRR.c.fov=vf(24);MRR.dir.set(-Math.sin(7.6*Math.PI/180),-.03,-1).normalize();[MRL,MRR].forEach(m=>m.c.updateProjectionMatrix())}
function placeMine(){const p=me();place(mine,p[0],p[1],p[2],myY());mine.userData.bl.forEach(m=>{m.position.x=(R.sig==='R'?-1:1)*Math.abs(m.position.x)})}
let TOPC=null;
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0),HY=headS(R,dt);last=ts;step(dt);if(POL&&PCAR){const ph=(ts/1000*3.2)%1,b=ph<.5,on=(ph%.5)<.12||((ph%.5)>.2&&(ph%.5)<.32);PCAR.rd.visible=b;PCAR.bu.visible=!b;PCAR.sr.visible=b&&on;PCAR.sb.visible=!b&&on;const d=Math.max(1,Math.abs(me()[0]-XPOL)),k=Math.min(6,1+d/80);PCAR.sr.scale.set(3.2*k,3.2*k,1);PCAR.sb.scale.set(3.2*k,3.2*k,1)}      /* 红蓝交替、每次快闪两下；离得越远光晕越大，远处也看得清 */      /* 警车闪灯 */const bl=Math.sin(ts/1000*15)>0;const p=me();
 R.cars.forEach(c=>{const q=carPos(c);place(c.c,q[0],q[1],q[2]+(c.spin||0),carY(c));c.c.visible=!c.gone&&Math.hypot(q[0]-p[0],q[1]-p[1])<420;if(c.bk)c.bk.forEach(m=>m.visible=!!c.bOn)});
 placeMine();mine.userData.bl.forEach(m=>m.visible=!!R.sig&&bl);
 sunFollow(p[1]+10,-p[0]);
 if(R.sig&&playing&&!R.over){const on=Math.sin(ts/1000*9.4)>0;$('sg').style.opacity=on?1:.15;if(on!==loop.sgOn){loop.sgOn=on;tick(on)}}
 const q=p;
 {const h=q[2]+HY.y+yawD,L=R.look?6:10,fT=FOVD;      /* 观察时不放大画面，只转头 */fovH+=(fT-fovH)*Math.min(1,dt*3.5);{const sz=ren.getSize(new T.Vector2());cam.aspect=sz.x/sz.y}cam.fov=Math.min(105,2*Math.atan(Math.tan(fovH*Math.PI/360)/cam.aspect)*180/Math.PI);cam.updateProjectionMatrix();
  const ox=.38*Math.cos(q[2]),oz=.38*Math.sin(q[2]),bx0=-q[0]+Math.sin(q[2])*.2,bz0=q[1]-Math.cos(q[2])*.2;const sk=R.crash&&R.t-R.crash.t<.7?(1-(R.t-R.crash.t)/.7)*.12:0;
  const Y=myY();cam.position.set(bx0+ox+(Math.random()-.5)*sk,Y+1.25+(Math.random()-.5)*sk,bz0+oz+(Math.random()-.5)*sk);
  const gr=R.mz!=null?0:grade(R.u);cam.lookAt(-q[0]-Math.sin(h)*L+ox,Y+1.25+L*BASEP+HY.p*L+gr*L*Math.cos(HY.y),q[1]+Math.cos(h)*L+oz);
  cockpit.visible=true;cockpit.position.set(bx0,Y+1.25,bz0);cockpit.rotation.order='YXZ';cockpit.rotation.y=-q[2];cockpit.rotation.x=-Math.atan(gr);
  const dh=normA(q[2]-lastH)/Math.max(dt,.001);lastH=q[2];wheel.rotation.z+=((Math.max(-2.6,Math.min(2.6,dh*2.4)))-wheel.rotation.z)*Math.min(1,dt*10)}
 $('sp').textContent=Math.round(R.v*3.6);if(cluster)cluster(Math.round(R.v*3.6));
 if(((loop.fc=(loop.fc||0)+1)&1)===0){const m=MR[(loop.fc>>1)%MR.length],sa=ren.shadowMap.autoUpdate;cockpit.updateMatrixWorld(true);
  m.c.position.copy(cockpit.localToWorld((m.cp||m.pos).clone()));m.c.lookAt(m.c.position.clone().add(m.dir.clone().transformDirection(cockpit.matrixWorld)));
  cockpit.visible=false;ren.shadowMap.autoUpdate=false;const mv=mine.visible;if(m!==MRI)mine.visible=true;ren.setRenderTarget(m.rt);ren.render(scene,m.c);mine.visible=mv;ren.setRenderTarget(null);ren.shadowMap.autoUpdate=sa;cockpit.visible=true}
 {const sz=ren.getSize(new T.Vector2());ren.setScissorTest(false);ren.setViewport(0,0,sz.x,sz.y);mine.visible=false;cockpit.visible=true;ren.render(scene,cam)}      /* 全屏驾驶视角 */
 requestAnimationFrame(loop)}
rs();newRun(false);setView(1);requestAnimationFrame(loop);
const HOME=$('ov').innerHTML;
function bindHome(){document.querySelectorAll('.md').forEach(b=>b.onclick=()=>{DIFF=b.dataset.diff||'easy';$('ov').style.display='none';newRun(true);playing=true})}
bindHome();
$('hm').onclick=()=>{if(R)R.over=true;playing=false;const o=$('ov');o.innerHTML=HOME;o.style.display='flex';bindHome()};
