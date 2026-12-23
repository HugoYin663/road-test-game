// ============================================================
// exit.js — 项目：出车位、出停车场、上大路左转
//  · 车尾朝里停在车位里（挂 P、拉着手刹）。考官：开出车位，左转
//  · 出车位（PROCEDURE FOR LEAVING）：挂 D、放手刹；看镜、打左转灯、看左边盲点；慢慢往前挪，
//    车头出到车道边先左右看车道；司机过了旁边那辆车，往左打，转进车道
//  · 进了车道以后系统帮你开（很慢）；看到行人过车道、有车倒车出来，点“停车”让，再点“行驶”
//  · 车道尽头右转（打右转灯），往出口开；考官：前面左转上大路
//  · 出口没有停牌，但大路是主路，你没有路权（让牌的走法）：车头停到大路边上（不然看不远），
//    左右看，两个方向都有安全的空档再左转上去
// ============================================================
// 路线坐标：x 向东（右）为正，z 向北为正。停车场的车道南北走向；车道南头是一条东西向的通道，往西通到出口和大路
const EX_TXT={
 noLookL:["起步前没有看左边","出车位前：看后视镜、打左转灯、转头看左边（按左侧观察），确认没有车和行人再起步。"],
 noSigOut:["出车位没有打左转灯","起步之前就要打好转向灯（要往哪边转就打哪边）。"],
 noScanAisle:["车头出到车道前没有左右看","按住前移慢慢往前挪，车头出到车道边时停一下，左侧观察、右侧观察看清车道，确认没有车、没有人再点行驶。"],
 noYieldCar:["车道上有车过来时没有停下让它","出车位时车道上有车开过来，它有路权：先停住让它过去，再出来。"],
 noSeeCar:["没有发现车道上过来的车","那辆车过去时你正好停着，但它过来之前你没有左右看车道。出车位前一定要左右看。"],
 noYieldPed:["没有让过车道的行人","停车场里行人常常从车中间走出来横过车道：看到就停下让他走过去。"],
 noYieldBack:["有车倒车出来时没有停下","看到车尾的白色倒车灯亮了、车在往外倒，就要停下等它倒出来。它倒车时很难看到你。它还没倒进你要走的车道、或者停下来等你时，你可以慢慢开过去；它正往你前面的车道里倒，你还往前开，就算没有让行。"],
 noSigR:["车道尽头右转没有打右转灯","听到考官说右转，就要自己打右转灯，转完再关。"],
 noScanEnd:["车道尽头转弯前没有左右看","车道尽头接上横着的通道：转弯前左侧观察、右侧观察（按住左侧观察、右侧观察）。通道上有车过来就停下让它；没有车就慢慢转过去，不用停。"],
 noSigL2:["上大路左转前没有打左转灯","往出口开的时候就要打好左转灯。"],
 noYieldOC:["左转上大路没有让对面的右转车","对面经销店出口有车在等着右转上大路，它要转进的就是你左转要进的那条车道：左转要让右转，等它转完开走了你再转。"],
 noYieldEC:["车道尽头没有让通道上开过来的车","车道尽头接上横着的通道：左边（商铺前面）开过来的车在通道上直行，你要转进去，先停下让它过去。转弯前左侧观察、右侧观察。"],
 noPedE:["没有让人行道上的行人","出口要横过人行道：有行人在走，停在人行道前面让他先过。"],
 stopFar:["停得离大路太远，看不远","出口没有停牌，但你没有路权：车头要停到大路边上（靠近路边石的位置），两边才看得远。停得太靠后，要再往前挪一点、停住再看。"],
 noScan:["上大路前没有做路口观察（左-右-左）","车头停到大路边以后，做左-右-左观察：看左边、看右边、再看一眼左边，确认两个方向都有足够的空档再转。"],
 cutOff:["大路上的车没有安全空档就开出去了","你没有路权：要等两个方向都有足够的空档。左边过来的车（你要横过它的车道）至少要 3 秒以上，右边过来的车（你要并进它的车道）要更远。"]};
{const g=billboard('exit-left');placeBB(g,XW-6,-100,Math.PI)}      // 上了大路往南开，右手边的广告牌
// 停着的车：右边一排 k＝-8～22（你在第 0 个），左边一排 k＝-7～22；右边第 -5 个可能是要倒车出来的车
const KB=-7;      /* 倒车的车放远一点：你出了车位、系统开始帮你开时，它离你还有 8～12 米，有时间看到、停下 */
function buildParks(withB){const P=[];P.extra=new Set();{const n=1+(Math.random()<.5?1:0);for(let i=0;i<n;i++){const s=Math.random()<.5?1:-1,k=[-3,3,5,8,11,14][Math.random()*6|0];P.extra.add(s+'_'+k)}}
 for(let k=-8;k<=22;k++)[1,-1].forEach(s=>{if(s>0&&k===0)return;if(s<0&&k<-7)return;if(s>0&&(k===KB||k===KB+1)&&withB)return;      /* 倒车出来的车北边那个车位空着：它倒车往右打时车头会往北摆，不然会扫到旁边的车 */
  const near=s>0&&Math.abs(k)<=1,pedHide=s<0&&(k===-5||k===-6);if(!near&&!pedHide&&!P.extra.has(s+'_'+k))return;      /* 出车位：只要你左右两边有车；对面挡住行人的车；其他零星一两辆 */
  const nose=Math.random()<.7,h=(s>0)===nose?Math.PI/2:-Math.PI/2;
  P.push([s*PCX,ZS(k)+(near?0:(Math.random()-.5)*.25),h+(near?0:(Math.random()-.5)*.05),PCOLS[Math.random()*PCOLS.length|0]])});return P}
// ---------------- 系统开的路线 ----------------
function mkPath(fromStall){const P=[],seg=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5);for(let i=0;i<n;i++)P.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])},
 arc=(cx,cz,r,a0,a1)=>{const n=Math.ceil(Math.abs(a1-a0)*r/.5);for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n;P.push([cx+r*Math.cos(a),cz+r*Math.sin(a)])}};
 const RT=4.5,zc=ZL+RT,RL=4.55,xl=SX+RL;let iS=0;
 // 路线是后轴走的线。出车位：先直着往西挪出来，司机过了旁边的车（车头出到车道约 3 米），往左转进车道，再并到车道右边
 if(fromStall){seg([PCX+LW.TX,0],[4.4,0]);arc(4.4,-4,4,Math.PI/2,Math.PI);seg([.4,-4],[LANE,-9]);iS=P.length;seg([LANE,-9],[LANE,zc])}else seg([LANE,40],[LANE,zc]);
 const i1=P.length;arc(LANE-RT,zc,RT,0,-Math.PI/2);const i2=P.length;      // 车道往南，尽头右转往西
 seg([LANE-RT,ZL],[xl,ZL]);const i3=P.length;arc(xl,ZL-RL,RL,Math.PI/2,Math.PI);const i4=P.length;      // 往西到大路，左转往南
 seg([SX,ZL-RL],[SX,-400]);P.push([SX,-400]);
 const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 return{P,L,iS,i1,i2,i3,i4}}
const PATH=mkPath(true),PATHA=mkPath(false);      // 你的路线（从车位出来）；车道上那辆车的路线
function pathAt(s){const{P,L}=PATHA;let i=0;while(i<L.length-2&&L[i+1]<s)i++;const f=Math.min(1,Math.max(0,(s-L[i])/(L[i+1]-L[i]||1)));return[P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f,Math.atan2(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1])]}
function sNear(x,z){const{P,L}=PATHA;let b=0,bd=1e9;for(let i=0;i<P.length;i+=2){const d=Math.hypot(P[i][0]-x,P[i][1]-z);if(d<bd){bd=d;b=i}}return L[b]}
// ---------------- 工具 ----------------
const frontX=()=>Math.min(...corners().map(q=>q[0]));
function inPath(px,pz,r){const s=Math.sin(R.h),c=Math.cos(R.h),fw=(px-R.x)*s+(pz-R.z)*c,lt=(px-R.x)*c-(pz-R.z)*s;return fw>LW.HL-.3&&Math.abs(lt)<LW.HW+r+.35?fw-LW.HL-r:null}      // 在车头前面的通道里：返回离车头的距离
function sawScan(dt){return(R.oT.XL||-99)>R.t-dt&&(R.oT.XR||-99)>R.t-dt}
function walk(P,dt){P.ph+=dt*P.v*4.2;const sw=Math.sin(P.ph)*.5,u=P.o.userData;u.l.rotation.x=sw;u.r.rotation.x=-sw;u.al.rotation.x=-sw*.8;u.ar.rotation.x=sw*.8}
function revLights(c){const g=[];[-.55,.55].forEach(x=>{const m=mesh(new T.BoxGeometry(.22,.1,.05),BM(0xffffff),x,.74,-2.37);m.visible=false;c.add(m);g.push(m)});return g}
// ---------------- 大路上的车：一波一波地来（上游有红绿灯），每波之间有空档 ----------------
function trafPlan(hard){const C=hard?22:40,n=hard?3:1,hw=hard?2.4:2.9;      /* 大路车流少一些 */const A={N:[],S:[]};
 ['N','S'].forEach((L,li)=>{const off=li?1.2:0;for(let k=-1;k<40;k++){const T0=k*C+off+Math.random()*.8;const m=n-(Math.random()<.35?1:0);for(let i=0;i<m;i++)A[L].push(T0+i*(hw+Math.random()*.6))}});return A}
function trafStep(dt){const TF=R.tf;['N','S'].forEach(L=>{const dir=L==='N'?1:-1,x=L==='N'?NX:SX;
  while(TF.q[L].length&&TF.q[L][0]-R.t<12){const ta=TF.q[L].shift();const c=car(PCOLS[Math.random()*PCOLS.length|0]);live.push(c);TF.cars.push({c,L,dir,x,z:ZC-dir*VR*(ta-R.t),v:VR})}});
 TF.cars.forEach(o=>{if(o.gone)return;
  // 你的车开进了它的车道：它刹车停在你前面 4 米（按喇叭）
  let vt=VR;{let gap=1e9,lv=0;TF.cars.forEach(p=>{if(p===o||p.gone||p.L!==o.L)return;const g=(p.z-o.z)*o.dir-2*LW.HL;if(g>-1&&g<gap){gap=g;lv=p.v}});
   if(o.L==='S'&&R.OC&&R.OC.road&&!R.OC.gone){const g=(o.z-R.OC.z)-2*LW.HL;if(g>-1&&g<gap){gap=g;lv=R.OC.v}}
  if(o.L==='N'&&R.EC&&R.EC.road&&!R.EC.gone){const g=R.EC.z-o.z-2*LW.HL;if(g>-1&&g<gap){gap=g;lv=R.EC.v}}      /* 从商场开出来、右转上了大路的车：当作前车 */if(gap<60)vt=Math.min(vt,Math.max(0,lv+(gap-7)*.9))}      /* 跟前车：至少留 7 米，不会穿过前车 */
  const cs=corners(),inL=Math.min(...cs.map(q=>q[0]))<o.x+1.3&&Math.max(...cs.map(q=>q[0]))>o.x-1.3;if(inL){const zs=cs.map(q=>q[1]),d=o.dir>0?Math.min(...zs)-(o.z+LW.HL):(o.z-LW.HL)-Math.max(...zs);if(d>-1&&d<60&&Math.cos(R.h)*o.dir>.9)vt=Math.min(vt,Math.max(0,R.v+(d-7)*.9));
   if(d>-1&&d<50){const need=o.v*o.v/(2*Math.max(.5,d-4));if(need>1.5){vt=Math.max(0,o.v-need*dt);if(!o.honk&&need>3){o.honk=1;honk()}}}}
  o.v=vt<o.v?Math.max(0,vt):Math.min(VR,o.v+2*dt);o.z+=o.dir*o.v*dt;
  TF.cars.forEach(p=>{if(p===o||p.gone||p.L!==o.L)return;const g=(p.z-o.z)*o.dir;if(g>-.01&&g<5.6){o.z=p.z-o.dir*5.6;o.v=Math.min(o.v,p.v)}});      /* 不会开进前车里 */
  if(inL){const zs=cs.map(q=>q[1]),z0=Math.min(...zs),z1=Math.max(...zs);if(o.dir>0&&o.z+LW.HL>z0-.4&&o.z<z1){o.z=Math.min(o.z,z0-.4-LW.HL);o.v=0}if(o.dir<0&&o.z-LW.HL<z1+.4&&o.z>z0){o.z=Math.max(o.z,z1+.4+LW.HL);o.v=0}}      /* 无论如何不会开进你的车里 */place(o.c,o.x,o.z,o.dir>0?0:Math.PI,0);if(Math.abs(o.z-ZC)>220){o.c.visible=false;o.gone=1}})}
// ---------------- 场景 ----------------
const SCENE={g:0,Y:()=>0,TXT:EX_TXT,SER:['noYieldCar','noYieldPed','noYieldBack','noPedE','cutOff','noYieldEC','noYieldOC'],vmax:2.0,noSplit:true,noBackCheck:true,
 curbs:[{side:1,x:XC},{side:-1,x:-XC,z0:ZA,z1:200}],
 goLabel:'行驶<small>系统继续<br>慢慢开</small>',stpLabel:'停车<small>点一下<br>就停住</small>',
 okText:'出车位前看了左边、打了灯，慢慢挪到车道边先左右看；车道里让了行人和车；车头停到大路边，左-右-左看清楚，等到安全的空档才左转上大路，做得很好。',
 setup(R){const ev0=HARD?{ac:1,aisle:['ped','back'],pe:1,ec:1}:{ac:0,aisle:[],pe:0,ec:0};      /* 简单：车道里没有行人、倒车的车、开过来的车，出口也没有行人；大路车很少 */
  Object.assign(R,{x:PCX,z:0,h:-Math.PI/2,gear:'D',ph:0,EV:ev0,haz:[],auto:{pts:PATH.P,i:0},stopReq:true});      /* 一开始就由系统控制方向：玩家只管停车、前移、行驶 */
  const PK=buildParks(ev0.aisle.includes('back'));{const L=PK.map(p=>{const c=car(p[3]);place(c,p[0],p[1],p[2],0);return c});live.push(typeof freezeCars==='function'?freezeCars(L):(L.forEach(c=>live.push(c)),L[0]))}      /* 停着的车合并成几块，转头看时不卡 */SCN.obst=PK.map(p=>[p[0],p[1],p[2]]);
  if(ev0.aisle.includes('back')){const c=car(0x7b8794);live.push(c);const B={c,x:PCX,z:ZS(KB),h:Math.PI/2,v:0,st:0,rl:revLights(c)};place(c,B.x,B.z,B.h,0);R.B=B;SCN.obst.push([B.x,B.z,B.h])}else R.B=null;
  R.tf={q:trafPlan(HARD),cars:[]};R.AC=null;R.P1=null;R.PE=null;R.sdStop=0;R.EC=null;R.OC=null;R.ecChk=0;
  banner('考官：开出车位，左转（pull out of the spot and turn left）','#ffe27a',1)},
 onGear(g){},
 autoV(R,dt){const A=R.auto,i=A.i,fx=frontX();let v=2.2;A.brk=2.5;
  if(i<PATH.iS)v=1.4;      // 出车位：走路的速度
  if(i>=PATH.i1-12&&i<PATH.i2)v=1.6;      // 车道尽头右转：慢
  else if(i>=PATH.i2&&i<PATH.i3){v=4.5;if(fx<XR+12)v=Math.max(.9,Math.min(4.5,.9+(fx-(XR+1.2))*.35))}      // 往出口开：约 16 km/h，快到大路时减到很慢（挪到路边）
  A.acc=1.3;if(i>=PATH.i2&&i<PATH.i3&&fx>=XR+12)A.acc=1.8;if(i>=PATH.i3-6||fx<XR-.2||R.ph===3&&fx<XR+7&&R.lastStopD!=null&&R.lastStopD<6){v=i>=PATH.i4?50/3.6:5.5;A.acc=2.8}      /* 上了大路加速到限速 50（考场外这条单车道的路限速 50） */      /* 已经在路边停下、看好空档再走：一起步就果断开出去，不再慢慢挪 */      // 开出去了：看准空档就果断左转（约 23 km/h），然后加速
  // 前面有人、有车：系统先帮你急刹（但你没让，已经算错了）
  const hz=R.haz.map(f=>f()).filter(d=>d!=null);R.tf.cars.forEach(o=>{if(o.gone)return;const ds=boxCorners([o.x,o.z,o.dir>0?0:Math.PI,LW.HL,LW.HW]).map(q=>inPath(q[0],q[1],.1)).filter(d=>d!=null);if(ds.length)hz.push(Math.min(...ds))});      /* 大路上的车挡在前面：系统也会刹车，不会开进别的车里 */if(hz.length){const d=Math.min(...hz);if(d<1.6){v=0;A.brk=9}else if(d<4)v=Math.min(v,.6)}
  return v},
 onAutoBtn(R,m){if(m==='stp')R.stopT=R.t},
 step(R,dt){const t=R.t;
  // ---------- 出车位（系统控制方向，玩家控制走、停、前移） ----------
  if(R.ph===0&&R.v>.1){R.ph=1;R.ox=R.x;R.oz=R.z;if(R.EV.ac&&!R.AC)acSpawn()}
  // 起步时漏了打灯、观察：车刚挪一点就停下补上，不算错（车头还没出去、没有影响）；车往外开了 1.5 米还没打灯／没看左边才算
  if(R.ph>=1&&!R.outChk&&Math.hypot(R.x-R.ox,R.z-R.oz)>1.5){R.outChk=1;if(!((R.oT.XL||-99)>t-15))ev('noLookL');if(R.sig!=='L')ev('noSigOut')}
  if(R.ph===1){const fx=frontX();
   if(!R.scanChk&&fx<AW-1.5){R.scanChk=1;if(!sawScan(10))ev('noScanAisle')}
   if(!R.insR&&Math.cos(R.h)<-.8){R.insR=1;banner('考官：前面右转，然后左转上大路（turn right at the end, then left onto the road）','#ffe27a',1);R.insRT=t}      /* 车头一转进车道就说：右转、再左转上大路一起说（右转完离路口很近，再说就来不及打灯）；弹窗在行人出来之前就消失 */
   if(R.auto.i>=PATH.iS-4){R.ph=2;if(R.sig==='L')setSig(null);tip('你来控制停车和起步时机')}}
  acStep(dt);
  // ---------- 车道里（系统开） ----------
  if(R.ph===2){
   if(!R.p1T&&R.EV.aisle.includes('ped')&&R.z<ZS(-6)+SWD/2+12&&R.insRT!=null&&t>=R.insRT+3.3){      /* 考官的弹窗消失了行人才出来 */R.p1T=1;const o=ped(PCOL[Math.random()*5|0]);live.push(o);R.P1={o,x:-4.6,z:ZS(-6)+SWD/2,v:1.25,ph:0,t0:t};
    R.haz.push(()=>R.P1&&!R.P1.gone?inPath(R.P1.x,R.P1.z,.35):null)}
   if(R.B&&!R.B.st&&(R.z<ZS(KB)+18&&R.z>ZS(KB)+9||R.z+LW.HL<ZS(KB)-4)&&      /* 只在你还没开到它后面时才开始倒（或者你已经开过去了）：你已经在它车后，就等你过去 */!(R.AC&&!R.AC.gone&&Math.abs(R.AC.z-ZS(KB))<14)&&!(R.P1&&!R.P1.gone&&Math.abs(R.P1.z-ZS(KB))<3&&R.P1.x<XC)){R.B.st=1;R.B.t0=t;R.B.rl.forEach(m=>m.visible=true);R.haz.push(()=>{const B=R.B;if(B.gone)return null;const ds=boxCorners([B.x,B.z,B.h,LW.HL,LW.HW]).map(q=>inPath(q[0],q[1],.1)).filter(d=>d!=null);return ds.length?Math.min(...ds):null})}
   if(R.z<-5&&!R.insR){R.insR=1;banner('考官：前面右转，然后左转上大路（turn right at the end, then left onto the road）','#ffe27a',1);R.insRT=t}
   if(R.insR===1){R.insR=2;const b=$('bsig');b.dataset.m='sigR';b.innerHTML='右转灯<small>Signal</small>'}      /* 车道尽头右转：自己打右转灯、看左右，有车就停下让，没车就慢慢转过去 */
   if(R.EV.ec&&!R.EC&&R.z<-5)ecSpawn();
   if(R.EV.pe&&!R.PE&&R.z<ZA+25)peSpawn(ZL+LW.HW+14);      /* 从你的右边（北边人行道）走过来，横过出口往南走 */      /* 困难：你在车道里往南开、离尽头约 25 米时，出口人行道南边有人走过来 */
   if(!R.OC&&R.z<-5)ocSpawn();      /* 简单：它在你右转的时候就转完了；困难：等到两边都空、它晚一秒起步，看你让不让 */
   if(R.EC&&R.EC.st==='hold'&&R.z-LW.HL<ZA+8&&R.v>.3)R.EC.st='drive';      /* 困难：快到车道尽头时，左边（商铺那头）开过来一辆车，正好在你要右转时经过：要停下让它 */
   if(!R.endChk&&Math.min(...corners().map(q=>q[1]))<ZA-.3){R.endChk=1;if(R.sig!=='R')ev('noSigR');if(!sawScan(12))ev('noScanEnd')}
   if(R.EC&&!R.ecChk&&Math.min(...corners().map(q=>q[1]))<ZA-.3){R.ecChk=1;const E=R.EC,xs=corners().map(q=>q[0]);if(!E.gone&&!E.passed&&E.x+LW.HL>Math.min(...xs)-1){const dx=Math.max(0,E.x-LW.HL-Math.max(...xs));if(dx<1.5||(E.v>.8&&dx/E.v<2))ev('noYieldEC')}}      /* 和通道口那条判定同一个标准：来车停着等你、或者还要 2 秒以上才到，你先进不算没让；只有它开着过来、离得近（2 秒内到）你硬挤进去才算 */      /* 你转进通道时，左边开过来的车还没过去、离你又不远 */
   if(R.auto.i>=PATH.i2){R.ph=3;if(R.sig==='R')setSig(null);{const b=$('bsig');b.dataset.m='sigL';b.innerHTML='左转灯<small>Signal</small>';mk()}      /* 转完右转灯自己灭；左转上大路已经和右转一起说过了，这里不再弹窗、不再读 */}}
  pedStep(dt);backStep(dt);ecStep(dt);ocStep(dt);
  // ---------- 往出口、上大路 ----------
  if(R.ph===3){const fx=frontX();
   if(R.EV.pe&&!R.PE)peSpawn(ZL+LW.HW+5);      /* 万一还没出来：就在近处出来 */
   if(HARD&&!R.injT&&fx<XR+9){R.injT=1;const q=R.tf.q,add=(L,ta)=>{if(!q[L].some(x=>Math.abs(x-ta)<2)&&!R.tf.cars.some(o=>!o.gone&&o.L===L&&Math.abs((ZC-o.z)*o.dir/VR-(ta-R.t))<2)){q[L].push(ta);q[L].sort((a,b)=>a-b)}};add('N',R.t+4);add('S',R.t+6.5);add('N',R.t+9);['N','S'].forEach(L=>{q[L]=q[L].filter(x=>x<R.t+10.5||x>R.t+26)})}      /* 这几辆过去以后，两边留出一段很长的空档（你左转、对面右转都安全） */
   if(!HARD&&!R.injT&&fx<XR+9){R.injT=1;const q=R.tf.q,add=(L,ta)=>{if(!q[L].some(x=>Math.abs(x-ta)<3)&&!R.tf.cars.some(o=>!o.gone&&o.L===L&&Math.abs((ZC-o.z)*o.dir/VR-(ta-R.t))<3)){q[L].push(ta);q[L].sort((a,b)=>a-b)}};add('N',R.t+3.5);add('S',R.t+6)}      /* 简单：左右各来一辆（车少，但不是没有） */      /* 困难：快到大路边时，左右两边都有直行车过来：要等它们过去再左转 */
   if(!R.sigLchk&&fx<XR+1.5){R.sigLchk=1;if(R.sig!=='L')ev('noSigL2')}      /* 右转完到大路边只有十几米：车头到了大路边上还没打左转灯才算错（留出关右转灯、打左转灯的时间） */
   if(R.v===0&&R.stopReq){const d=fx-XR;if(R.minStop==null||d<R.minStop)R.minStop=d}
   if(fx<XR-.3){R.ph=4;      // 车头进了大路：这时判断
    if(!sawScan(8))ev('noScan');
    if(R.minStop!=null&&R.minStop>5&&R.lastStopD>5)ev('stopFar','（你最后停在离大路边 '+R.minStop.toFixed(1)+' 米的地方）');
    let bad=null;R.tf.cars.forEach(o=>{if(o.gone)return;let tta;if(o.dir>0){if(o.z-LW.HL>ZA+.5)return;tta=((ZB-.5)-(o.z+LW.HL))/o.v}else{if(o.z+LW.HL<ZB-.5)return;tta=((o.z-LW.HL)-(ZA+.5))/o.v}
     const need=o.dir>0?2:3.2;      /* 车头刚进大路时：左边来的车至少还要 2 秒才到，右边来的车 3.2 秒（相当于起步时约 3.3 秒和 4.5 秒） */if(tta<need&&(bad==null||tta<bad.t))bad={t:tta,o}});
    if(ocBusy())ev('noYieldOC');      /* 对面右转车还没转完你就开上了大路 */
    if(bad)ev('cutOff','（'+(bad.o.dir>0?'左边':'右边')+'那辆车离你只有约 '+Math.max(0,bad.t).toFixed(1)+' 秒）')}}
  if(R.ph===3&&R.v===0)R.lastStopD=frontX()-XR;
  trafStep(dt);
  if(R.ph===4){if(R.sig==='L'&&Math.abs(normA(R.h-Math.PI))<.12)setSig(null);if(R.z<-110&&!R.endT)R.endT=t;      /* 上了大路多开一段，加速到 60 */if(R.endT&&t-R.endT>.5)finish()      /* 上了大路，广告牌还在前面约 35 米时结束（最后 2～3 秒看得到） */}
  if(t>300&&!R.over)finish()},
 draw(R){},
 topCam(R){return[R.x,R.z-4,30]}};
// 出车位时车道上过来的车（从北边往南，走西半边，从你车头前面经过）
// 停车场里会动的车（车道上开过来的车、倒车出来的车）：前进（dir=1）或倒车（dir=-1）方向上，离最近的人、车多远
function npcClear(x,z,h,dir,self){const s=Math.sin(h),c=Math.cos(h);let best=99;
 const chk=(px,pz,r)=>{const fw=((px-x)*s+(pz-z)*c)*dir,lt=(px-x)*c-(pz-z)*s;if(fw>LW.HL-.3&&Math.abs(lt)<LW.HW+r+.35)best=Math.min(best,fw-LW.HL-r)};
 const boxes=[[R.x,R.z,R.h]];if(R.AC&&!R.AC.gone&&self!=='AC')boxes.push([R.AC.x,R.AC.z,R.AC.h]);if(R.B&&!R.B.gone&&self!=='B')boxes.push([R.B.x,R.B.z,R.B.h]);if(R.EC&&!R.EC.gone&&self!=='EC')boxes.push([R.EC.x,R.EC.z,R.EC.h]);
 boxes.forEach(b=>{const q=boxCorners([b[0],b[1],b[2],LW.HL,LW.HW]);q.concat([[b[0],b[1]]],q.map((p,i)=>{const r=q[[1,3,0,2][i]];return[(p[0]+r[0])/2,(p[1]+r[1])/2]})).forEach(p=>chk(p[0],p[1],.05))});
 [R.P1,R.PE].forEach(P=>{if(P&&!P.gone)chk(P.x,P.z,.6)});return best}      // 行人留得宽一点（0.6 米）
// 出车位时车道上过来的车：从你的左边（南边）往北开，走车道的东半边，从你车头前面经过，一直开到停车场北头
const AX=1.8;
function acSpawn(){const c=car([0x8e2b2b,0x5a3e36,0xb9bec4][Math.random()*3|0]);live.push(c);R.AC={c,x:AX,z:R.z-24,h:0,v:0,t0:R.t,seen:false,backD:0};R.haz.push(()=>{const A=R.AC;if(!A||A.gone)return null;const ds=boxCorners([A.x,A.z,A.h,LW.HL,LW.HW]).map(q=>inPath(q[0],q[1],.1)).filter(d=>d!=null);return ds.length?Math.min(...ds):null})}
function acStep(dt){const A=R.AC;if(!A||A.gone)return;if(sawScan(1.5)||((R.oT.XL||-99)>A.t0+.3))A.seen=true;
 const fx=frontX(),zs=corners().map(q=>q[1]);
 // 你的车头稍微伸到车道上：它往左边让一让，从你车头前面绕过去（车道够宽）；你挡得太多才停下来等
 const ahead=Math.max(...zs)>A.z-LW.HL&&Math.min(...zs)<A.z+LW.HL+14;const xsM=Math.max(...corners().map(q=>q[0])),turned=Math.abs(normA(R.h-Math.PI))<1.2,tx=!ahead?AX:turned?Math.min(2.65,Math.max(AX,xsM+.6+LW.HW)):Math.max(-2.3,Math.min(AX,fx-.6-LW.HW));      /* 你还车头朝西伸在车道上：它从你车头前（西边）绕；你已经转向南开进车道：它靠东边从你左边过去 */
 const cl=npcClear(tx,A.z,0,1,'AC'),vt=cl<2.5?0:Math.min(3.2,(cl-2.5)*1.2);A.v=vt<A.v?Math.max(vt,A.v-6*dt):Math.min(vt,A.v+1.5*dt);      // 前面有人、有车就停住等（离 2.5 米）
 if(A.v>.3){const m=.3*A.v*dt,dx=Math.max(-m,Math.min(m,tx-A.x));A.x+=dx;A.h+=(Math.atan2(dx,A.v*dt)-A.h)*Math.min(1,dt*6)}else A.h*=.9;      /* 往旁边挪时车头最多偏约 17°，不会横过来 */
 if(A.v<.1&&cl<3&&!A.honk&&R.ph<=1&&R.v>.05){A.honk=1;honk()}      /* 只有你在往外开、挡住它的时候才按喇叭 */
 // 你停着让它、它也停着（你的车挡住了）：它不会一直不动——等 2 秒，慢慢从你车头前面绕过去
 if(A.v<.05&&R.v<.05&&ahead){A.waitT=(A.waitT||0)+dt;if(A.waitT>1.5&&turned&&A.backD<4){const d=.5*dt;A.z-=d;A.backD=(A.backD||0)+d;A.x+=Math.max(-.3*dt,Math.min(.3*dt,2.65-A.x))}      /* 你已经转进车道、它挡在你前面：它往后倒一点、靠到东边，给你让出来 */
  else if(A.waitT>2&&fx-LW.HW-.4>-2.3&&!turned){const dx=Math.max(-.18*dt,Math.min(0,fx-.6-LW.HW-A.x));A.x+=dx;A.z+=.6*dt;A.h=Math.atan2(dx,.6*dt)}}else A.waitT=0;
 A.z+=A.v*dt;place(A.c,A.x,A.z,A.h,0);
 if(R.ph<=1){const near=A.z+LW.HL>Math.min(...zs)-8&&A.z-LW.HL<Math.max(...zs)+1,inWay=fx<AX+LW.HW+.6;if(near&&inWay&&R.v>.25)A.nyT=(A.nyT||0)+dt;else A.nyT=Math.max(0,(A.nyT||0)-dt*.5);const close=near&&A.z+LW.HL>Math.min(...zs)-3;      /* 它已经开过去了就不算 */if(A.nyT>1.2||close&&inWay&&R.v>.3)ev('noYieldCar');      /* 看到车停下来（车头伸出去一点也行）不算错：它在 8 米内你还继续开 1 秒多、或离你不到 3 米你还在开，才算没让 */      /* 车头稍微挪出来看两边不算错；它离你不到 8 米、你的车头已经伸到它要走的地方还在往外开，才算没让 */
  if(!A.done&&A.z-LW.HL>Math.max(...zs)+1){A.done=true;if(!R.ev.some(e=>e.key==='noYieldCar')){if(A.seen)banner('看到车道上的车，停下让它先过去：正确','#7ee787');else ev('noSeeCar')}}}
 if(A.z>78){A.c.visible=false;A.gone=1}}      // 开到停车场北头
// 行人：车道里横过去的（从西边的车中间走出来，走向东边的商铺）；出口人行道上走的
function peSpawn(z0){const t=R.t;const o=ped(PCOL[Math.random()*5|0]);live.push(o);R.PE={o,x:-(XC+1.3),z:z0,v:1.25,ph:0,t0:t,st:'S'};      /* 困难：你让过的那辆车先开过人行道、到大路边等着转弯；这时出口人行道上有人横过出口，正好挡在你前面：要让行人（不是前车替你让） */R.haz.push(()=>R.PE&&!R.PE.gone?inPath(R.PE.x,R.PE.z,.35):null)}      /* 出口人行道上的行人（困难） */
function pedStep(dt){const P1=R.P1;if(P1&&!P1.gone){if(P1.x<XC+2.9)P1.x+=P1.v*dt;else P1.z+=P1.v*dt;walk(P1,dt);place(P1.o,P1.x,P1.z,P1.x<XC+2.9?Math.PI/2:0,0);      /* 走到商铺门前的人行道：转身沿着商铺往北走（不会在楼前一下子消失） */
  const sh=Math.sin(R.h),ch=Math.cos(R.h),fw=(P1.x-R.x)*sh+(P1.z-R.z)*ch-LW.HL,lt=(P1.x-R.x)*ch-(P1.z-R.z)*sh;      /* 用车的方向算：行人在车头前 2.5 米以内、还在你的车道上或正要走进来（从你右边走过来，走过你车的左边才算过去） */
  if(R.v>.3&&fw>-.3&&fw<2.5&&lt>-(LW.HW+.5)&&lt<LW.HW+1.4)ev('noYieldPed');      /* 开着车离行人不到 2.5 米 */
  if(P1.z>75){P1.o.visible=false;P1.gone=1}}
 const PE=R.PE;if(PE&&!PE.gone){if(PE.st==='S'){if(!PE.sy){const tz=ZL+LW.HW+.3,dz=PE.z-tz,dp=R.ph<3?Math.max(0,R.z-LW.HL-ZL)+4.6:Math.max(0,frontX()-(PE.x+4));let tc=dp/Math.max(R.v,2);const E=R.EC;if(E&&!E.gone&&E.x>PE.x-3.5&&E.x<frontX()+1)tc=Math.max(tc,(E.x-(PE.x-3.5))/Math.max(E.v,1.5)+.3);if(R.v>1.5||!PE.v0)PE.v=PE.v0=Math.min(1.7,Math.max(1,dz/Math.max(tc,.4)));      /* 只在你正常行驶时估算步速；你减速、停车时他照自己的步子走，不跟着你慢下来 */if(dz<1.5){PE.sy=1;PE.v=1.25}}      /* 从右往左横过出口：按你右转完、开到人行道的时间调步速，你快到人行道时他正好走到你前面（前面在哪儿不重要） */
   PE.z-=PE.v*dt;if(PE.z<ZL-LW.HW-1.6){PE.st='E';PE.v=1.25}place(PE.o,PE.x,PE.z,Math.PI,0)}
  else{PE.x+=PE.v*dt;place(PE.o,PE.x,PE.z,Math.PI/2,0);if(PE.x>-(XC+1.3)+18&&!inView(PE.x,PE.z)){PE.o.visible=false;PE.gone=1}}      /* 过了马路左转，沿着出口南边走进 plaza */
  walk(PE,dt);
  const fx=frontX();if(R.v<.05&&fx<PE.x+3)R.sdStop=1;      /* 系统先在人行道前停住；你按“行驶”起步才算你的 */
  if(PE.st==='S'&&(R.ph>=3||R.sdStop)&&PE.z>R.z-LW.HW-.5&&PE.z<R.z+LW.HW+1.6&&R.v>.3&&fx<PE.x+2.5&&fx>PE.x-.5)ev('noPedE');      /* 行人在你要走的地方（往南走，走过你车的左边就算过去了） */
  if(!PE.gone&&R.t-PE.t0>60){PE.o.visible=false;PE.gone=1}}}      /* 走远了才拿掉 */
// 倒车出来的车：车头朝里停着，倒出来（往右打），车头朝北，然后往北开走（走东半边）
function backStep(dt){const B=R.B;if(!B||!B.st||B.gone)return;const t=R.t-B.t0;
 if(B.st===1)carSig(B.c,'R');else if(B.st===2){if(!B.sg2){B.sg2=1;B.z2=B.z;carSig(B.c,'L')}else if(B.sg2===1&&B.z-B.z2>4){B.sg2=2;carSig(B.c,null)}}      /* 倒车出来时打右灯；倒完准备往前开：先打左灯表示起步，开起来以后关灯 */
 if(B.st===1&&npcClear(B.x,B.z,B.h,-1,'B')<1.2){B.v=0;B.rl.forEach(m=>m.visible=true)}      /* 倒车时后面有人、有车：停住等 */
 else if(B.st===1){B.v=-.9;const d=.6;const rx=B.x-Math.sin(B.h)*LW.TX+Math.sin(B.h)*B.v*dt,rz=B.z-Math.cos(B.h)*LW.TX+Math.cos(B.h)*B.v*dt;B.h+=B.v*Math.tan(d)/LW.L*dt;B.x=rx+Math.sin(B.h)*LW.TX;B.z=rz+Math.cos(B.h)*LW.TX;
  if(B.h<=.02){B.h=0;B.st=2;B.v=0;B.t2=R.t;B.rl.forEach(m=>m.visible=false)}
  // 它在倒的时候你还在往前开、离它很近
  const bc=boxCorners([B.x,B.z,B.h,LW.HL,LW.HW]),dmin=Math.min(...bc.map(q=>Math.hypot(q[0]-R.x,q[1]-R.z))),fx=Math.sin(R.h),fz=Math.cos(R.h),mf=Math.max(...corners().map(q=>q[0]*fx+q[1]*fz)),ahead=bc.every(q=>q[0]*fx+q[1]*fz>mf-.5);if(t>2&&R.v>.3&&dmin<9&&ahead&&B.v<-.1){      /* 它真的在倒（没有停下等你），而且它的车身现在或 2.5 秒内会进到你前面要走的车道上，才算有冲突 */
   let x=B.x,z=B.z,h=B.h,hit=null;const lim=Math.max(4,R.v*2.5+3);
   for(let k=0;k<=10&&h>.02;k++){if(k){const ddt=.25,rx=x-Math.sin(h)*LW.TX+Math.sin(h)*B.v*ddt,rz=z-Math.cos(h)*LW.TX+Math.cos(h)*B.v*ddt;h+=B.v*Math.tan(d)/LW.L*ddt;x=rx+Math.sin(h)*LW.TX;z=rz+Math.cos(h)*LW.TX}
    boxCorners([x,z,h,LW.HL,LW.HW]).forEach(q=>{const di=inPath(q[0],q[1],.35);if(di!=null&&di<lim)hit=1})}
   if(hit)ev('noYieldBack')}}      /* 它开始倒以后给 2 秒反应时间 */      /* 只在它整辆车还在你车头前面（它往你要开过去的地方倒）时才算；你的车头已经开到它旁边、开过去了，就不算 */
 else if(B.st===2){if(R.t-B.t2>.8){const cl=npcClear(B.x,B.z,B.h,1,'B'),vt=cl<2.5?0:Math.min(3,(cl-2.5)*1.2);B.v=vt<B.v?Math.max(vt,B.v-6*dt):Math.min(vt,B.v+1.5*dt);B.x+=(1.6-B.x)*Math.min(1,dt*.8);B.z+=B.v*dt}}
 SCN.obst[SCN.obst.length-1]=[B.x,B.z,B.h];place(B.c,B.x,B.z,B.h,0);if(B.z>60){B.c.visible=false;B.gone=1}}
// 商铺前面那条通道上开过来的车：往西开，横过车道尽头，到出口停在大路边，等近处车道有空档就右转上大路
const ECP=(()=>{const P=[],seg=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.5);for(let i=0;i<n;i++)P.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])};
 const Rr=3.6,cx=NX+Rr,cz=ZL+Rr;seg([XC+40,ZL],[cx,ZL]);const iH=P.length;for(let i=0;i<12;i++){const a=-Math.PI/2-Math.PI/2*i/12;P.push([cx+Rr*Math.cos(a),cz+Rr*Math.sin(a)])}seg([NX,cz],[NX,400]);P.push([NX,400]);
 const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return{P,L,sH:L[iH]-((XR+.3+LW.HL)-cx),s0:(XC+40)-(XC+18)}})();      // s0：从商铺南头附近出现      // sH：车头停在大路边的位置
function ecAt(s){const{P,L}=ECP;let i=0;while(i<L.length-2&&L[i+1]<s)i++;const f=Math.min(1,Math.max(0,(s-L[i])/(L[i+1]-L[i]||1)));return[P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f,Math.atan2(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1])]}
function ecSpawn(){const c=car([0xb9bec4,0x3a7d44,0x4a4f57][Math.random()*3|0]);live.push(c);const p=ecAt(ECP.s0);R.EC={c,s:10,v:0,x:p[0],z:p[1],h:p[2],st:'hold'};{const q=ecAt(10);R.EC.x=q[0];R.EC.z=q[1];R.EC.h=q[2]}
 R.haz.push(()=>{const E=R.EC;if(!E||E.gone)return null;const ds=boxCorners([E.x,E.z,E.h,LW.HL,LW.HW]).map(q=>inPath(q[0],q[1],.1)).filter(d=>d!=null);return ds.length?Math.min(...ds):null})}
// 困难：对面经销店出口有一辆车等着右转上大路（转进你左转要进的那条往南的车道）：左转让右转，你要等它先转
function ocAt(s){const x0=XW-4.2,z0=ZC-1.75,r=SX-(XW-1),L1=XW-1-x0,LA=r*Math.PI/2;if(s<L1)return[x0+s,z0,Math.PI/2];if(s<L1+LA){const a=(s-L1)/r;return[XW-1+r*Math.sin(a),z0-r+r*Math.cos(a),Math.PI/2+a]}return[SX,z0-r-(s-L1-LA),Math.PI]}
function ocSpawn(){const c=car(0x7b8794);live.push(c);R.OC={c,s:0,v:0,st:'hold'};const q=ocAt(0);place(c,q[0],q[1],q[2],0);carSig(c,'R')}      /* 等着右转：打右灯 */
function ocStep(dt){const O=R.OC;if(!O||O.gone)return;const t=R.t;
 if(O.st==='hold'){const sb=R.tf.cars.some(o=>!o.gone&&o.L==='S'&&o.z>ZC-6&&(o.z-ZC)/Math.max(o.v,1)<6);
  if(!HARD){if(R.auto&&R.auto.i>=PATH.i1-12&&!sb){O.st='go';O.t0=t}}      /* 简单：你快到车道尽头右转时它就转，你到大路边时它已经转完开走 */
  else if(R.ph>=3&&frontX()<XR+6){if(exClear(10)){O.clr=O.clr||t;if(t-O.clr>=1){O.st='go';O.t0=t}}else O.clr=0}}      /* 困难：你到了大路边，两边都空出来（你左转也安全）以后，它晚 1 秒起步：看你会不会让它 */
 let vt=O.st==='go'?(O.s<12?5:VR):0;const q=ocAt(O.s);{const cs=corners();const blk=cs.some(p=>Math.abs(p[0]-SX)<3&&p[1]<q[1]-LW.HL-.3&&p[1]>q[1]-12)&&O.s>4;if(blk)vt=0}      /* 你已经开进了它要去的车道、在它前面：它停下（你跟在它后面就不停） */
 if(R.ev.some(e=>e.key==='noYieldOC')&&!O.sgOff){if(O.st==='go'&&!O.hk){O.hk=1;honk()}if(R.z>ZC-18)vt=0}      /* 你抢在它前面开上了大路：它刹住、按喇叭，等你开远了再转 */
 O.v=vt<O.v?Math.max(vt,O.v-6*dt):Math.min(vt,O.v+3*dt);O.s+=O.v*dt;const p=ocAt(O.s);O.x=p[0];O.z=p[1];place(O.c,p[0],p[1],p[2],0);O.road=p[0]>XW-.5;
 if(!O.sgOff&&p[2]>=Math.PI-.01){O.sgOff=1;carSig(O.c,null)}      /* 车身摆正（转完）就关灯：这以后你跟着开上大路不算没让 */
 if(p[1]<-160){O.gone=true;O.c.visible=false}}
function exClear(T){const q=R.tf.q;if((q.N[0]??1e9)-R.t<T||(q.S[0]??1e9)-R.t<T+1)return false;      /* 大路两边都空：左边来的车 T 秒内到不了，右边来的 T+1 秒内到不了 */
 return R.tf.cars.every(o=>{if(o.gone)return true;if(o.dir>0){if(o.z-LW.HL>ZA+.5)return true;return((ZB-.5)-(o.z+LW.HL))/Math.max(o.v,1)>T}if(o.z+LW.HL<ZB-.5)return true;return((o.z-LW.HL)-(ZA+.5))/Math.max(o.v,1)>T+1})}
function ocBusy(){const O=R.OC;return O&&!O.gone&&!O.sgOff}      // 对面右转车还没转完（车身还没摆正、没关灯）；已经转完往前开走了就不算你没让
function ecStep(dt){const E=R.EC;if(!E||E.gone)return;let vt=E.st==='go'?(E.road?VR:6):E.st==='hold'?0:6;
 if(!E.sgOff&&E.x<LANE-6)carSig(E.c,'R');if(E.road&&!E.sgOff&&E.z>ZC+12){E.sgOff=1;carSig(E.c,null)}      /* 开过你那条车道口（你右转要跟进的地方）以后才打右灯，不然看起来像要右转进停车场；转上大路以后关灯 */
 if(E.st==='drive'){vt=Math.min(vt,Math.sqrt(2*1.5*Math.max(0,ECP.sH-E.s)));if(E.s>=ECP.sH-.05&&E.v<.1)E.st='wait'}
 if(E.st==='wait'){vt=0;const ok=R.tf.cars.every(o=>{if(o.gone||o.L!=='N')return true;if(o.z-LW.HL>ZA+.5)return true;return((ZB-.5)-(o.z+LW.HL))/o.v>5.5});if(ok)E.st='go'}      /* 近处车道（从左边来的车）有 5.5 秒以上的空档再右转 */
 const cl=npcClear(E.x,E.z,E.h,1,'EC');if(cl<2.5)vt=0;else vt=Math.min(vt,(cl-2.5)*1.2+.1);      // 让行人、让你的车
 E.v=vt<E.v?Math.max(vt,E.v-6*dt):Math.min(vt,E.v+(E.road?2.5:2.2)*dt);E.s+=E.v*dt;const p=ecAt(E.s);E.x=p[0];E.z=p[1];E.h=p[2];if(E.x<XR-.5&&E.h>-.2)E.road=true;
 if(!E.passed&&E.x+LW.HL<LANE-LW.HW-1)E.passed=1;      /* 它已经开过你的车道口：成了你的前车，你跟在它后面不算没让 */
 if(R.ph===2&&R.v>.5&&!E.passed){const ds=boxCorners([E.x,E.z,E.h,LW.HL,LW.HW]).map(q=>inPath(q[0],q[1],.1)).filter(d=>d!=null);if(ds.length){const d=Math.min(...ds),tc=Math.max(0,(E.x+LW.HL)-(LANE-LW.HW-.5))/Math.max(E.v,.5);if(d<4&&tc>.7)ev('noYieldEC')}}      /* 它正从你前面横过、离你不到 4 米你还在开（系统要帮你减速、急刹）才算没让；它马上就开过去了（车尾 0.7 秒内过你的车道）或已经过去了，不算 */
 place(E.c,E.x,E.z,E.h,0);if(E.z>ZC+200){E.c.visible=false;E.gone=1}}
window.FREEZE_STATIC=1;      // 停车场：不会动的东西合并（转头看时不卡）
LS.start(SCENE);

addEventListener('load',()=>{if(window.SGPAIR)SGPAIR('bstop','bgo',()=>!!(R.stopReq||R.creep))});      // 停车／行驶合成一个键
