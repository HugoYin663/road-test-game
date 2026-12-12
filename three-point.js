// ============================================================
// three-point.js — 项目：三点调头（先靠右停在 30 厘米内 → 左转灯、看镜子、看盲点、两边观察 → 往前左打死 → 停在左路缘前 → R、右转灯、回头看 → 往后右打死 → 停在右路缘前 → D、左转灯 → 往回开）
// ============================================================
const HOOD=buildHood({g:0,curbR:true,curbL:true});      // 每栋房子都有车道：靠边时不能挡住车道口
const TP_TXT={
 noSigR:["靠边前没有打右转灯","先要靠右边停车：看后视镜、打右转灯、回头看右边盲点，再慢慢靠过去。"],
 noMirror:["没有看后视镜","每次起步、换方向之前都要先看后视镜。"],
 noShoulderR:["靠边前没有看右边盲点","靠右边停车前，车身和路平行，按换线的方式做右侧观察：中镜、右镜、回头看右边盲点。"],
 farCurb:["开始调头前离路缘太远","三点调头要先停在离右边路缘 30 厘米以内，路面才够用。"],
 noSigL:["往前左转前没有打左转灯","第一步往前左转之前，要打左转灯、看后视镜、回头看左边盲点。"],
 noShoulderL:["往前左转前没有看左边盲点","第一步往前左转之前，车身和路平行，按换线的方式做左侧观察：中镜、左镜、回头看左边盲点，后面可能有车正开过来。车横在路上以后（夹角超过约 35°），左侧、右侧观察就像路口一样：看侧镜、再看路的左边、右边有没有车和人。"],
 noScan:["开始调头前没有做 360° 观察","三点调头之前要做 360° 观察：路上两个方向的车、自行车、行人都要确认没有。"],
 no360:["倒车前没有做后方观察","倒车之前要先看一眼中镜，再转头从后窗看正后方（按住“后方观察”），左右两边也要看（左侧／右侧观察），确认没有车、自行车、行人再倒。"],
 noSigR2:["倒车前没有打右转灯","第二步倒车之前，按 M.S.B.：看后视镜、打右转灯、回头看。"],
 noSigL3:["最后往前开之前没有打左转灯","最后一步往前开之前，看后视镜、打左转灯、看盲点，再开走。"],
 touchCurb:["车轮碰到了路缘","往前、倒车都要在碰到路缘之前停住。"],
 tooMany:["超过三步才调过来","三点调头要在三步（前、后、前）内完成。每一步方向盘要打得够快、够多，到路中间开始回方向盘，停在路缘前。"],
 tpBike:["有自行车过来时没有停车让行","最后一步往前开之前车横在路上，主路上骑过来的自行车有先行权。看到自行车要停住，让它从旁边先过去，再往前开。"],
 unsafe:["来车本来过得去，你一动把它的路挡住了","车停在路的一边时，来车本来能从旁边过去；这时你再动、把空当挤没了，就是抢路权，也很危险。看到来车要停住让它先过。如果你横在路中间、前后都挡着它，可以先挪开给它腾出地方，这不算错。"],
 wrongLane:["调头后没有开在正确的车道","调过头以后要开在新方向的右边车道（原来的对面车道）。"]};
Object.assign(TP_TXT,{offRoad:["危险动作：车开到了路外面很远","车开过了人行道，开进别人家的车道或草地很深。做项目时不小心碰一下路缘是另一回事，开到路外面这么远就是危险动作，这一项中断。"],tpFar:["三点调头没有完成","考官让你在这里调头，你却往前（或往后）开出去很远，没有按要求做。"]});
const SCENE={tpLook:true,backLook:true,creepMode:true,tpObs:R=>tpCross(R),g:0,Y:()=>0,TXT:TP_TXT,SER:['offRoad','tpFar','unsafe','tpBike'],dyn:()=>tpDyn(R),vmax:2.0,noSplit:true,noBackCheck:true,      /* 倒车前做 360° 观察（里面包括看正后面），不用按住回头看 */
 curbs:[{side:1,x:HRW,gaps:HOOD.drives.filter(d=>d.side>0)},{side:-1,x:-HRW,gaps:HOOD.drives.filter(d=>d.side<0)}],
 exam:{laneX:2.1,startZ:-130,crawlZ:-25,missZ:60,noMiss:true,side:'R',noAutoSlow:true,twoStage:true,crawlV:1.2,autoCrawl:8,pullX:HRW-.2-LW.TY-LW.TR,insText:'考官：在右边靠边停车，然后用三点调头往回开'},
 onHandover(R){R.trT=1e9}      /* 来车在你靠边停好时才出现（只在考试／困难模式） */,
 onStopReq(R){if(!R.c0){R.c0=1;msb('R')}},
 stpLabel:'刹车<small>点一下<br>减速靠边</small>',      // 考试模式：慢下来以后路上才开始有车
 okText:'靠边停在 30 厘米内，每一步之前都做了 M.S.B.，倒车回头看，没有原地打方向、没有碰路缘，三步完成调头，做得很好。',
 onGo(R){banner('调头完成：系统回正方向盘，开到右边车道加速开走','#7ee787')},
 setup(R){SCN.vmax=2.0;Object.assign(R,{x:2.1,z:-20,h:0,gear:'D',ph:0,tr:null,trT:1e9});banner('考官：在右边靠边停车，然后用三点调头往回开','#ffe27a',1);
  // 路上偶尔有车开过：从前面开过来（对面车道）或者从后面开过来
  const c=car(0xa3161c,'keep');live.push(c);c.visible=false;R.trc=c},      /* 对面来车：红色（后面跟车是蓝色，分得清） */
 onTouch(){if(R.ph>=1)ev('touchCurb')},
 onSeg(dir,n){if(R.ph<1)return;if(dir<0&&R.ph>=2&&(R.oT.A==null||R.t-R.oT.A>30))ev('no360');
  if(R.ph===1&&dir>0)return;      /* 停好后往前（不打方向）：只是在调整位置 */
  if(R.ph===2&&dir<0){R.ph=3;sigLate('R','noSigR2');if(!sawMir(12))ev('noMirror');banner('第二步：倒车，方向盘往右打到底，一直观察，停在路缘前','')}
  else if(R.ph===3&&dir>0){R.ph=4;sigLate('L','noSigL3');banner('第三步：往前开，回到右边车道','')}
  else if(R.ph>=4&&dir<0)ev('tooMany')},
 step(R,dt){const t=R.t;
  if(!R.over&&!R.cruise&&!R.auto&&!R.autoGo){const deep=Math.max(...corners().map(q=>Math.abs(q[0])))>HRW+3.75+1,far=R.ph>=1&&R.z0!=null&&Math.abs(R.z-R.z0)>30;if(deep||far){if(deep)ev('offRoad');if(far)ev('tpFar');finish();return}}      /* 边界：开过人行道进别人家车道、草地很深＝危险动作；离开项目的地方很远＝没有完成：结束 */
  if(R.ph===0&&R.x>2.45&&!R.c0){R.c0=1;msb('R')}
  if(R.ph===0&&R.v===0&&R.x>2.6&&Math.abs(R.h)<.2){const g=curbGap(1);if(g&&Math.min(g.front,g.rear)<.8){R.ph=1;R.lastDir=0;R.z0=R.z;if(HARD||EXAM)R.trT=R.t+.3;banner('停好了。准备调头：打左转灯、看后视镜、两边看（左右盲点），没有车再开始','#ffe27a')}}
  // 往前、方向盘往左打：这时才算开始调头，停车位置也在这时候判（停下后还可以前后调整）
  if(R.ph===1&&R.gear==='D'&&R.v>.05&&R.w<-.35){R.ph=2;R.z0=R.z;{const g=curbGap(1);if(g&&g.rear>.35)ev('farCurb','（后轮离路缘 '+g.rear.toFixed(2)+' 米）')}{const bd=blocksDrive(1);if(bd)ev('blockDrive',bd.txt,bd.mark)}msb('L');banner('第一步：往前，方向盘往左打到底，过了路中间开始回方向盘，停在左边路缘前','')}
  // 路上开过的车：到时间出现，开过去就没了；你在路中间挡着它的车道时它停下来等
  if(!R.tr&&t>R.trT&&R.ph<3&&(!R.fo||R.fo.gone||R.fo.back&&t-(R.fo.backT||0)>5))trSpawn(R);      /* 后面跟的车超过去 5 秒以后，对面才来车（不会和它迎面撞上，也不会一辆刚过去马上又来一辆） */      /* 来车只在调头前半段出现；最后一步前换成自行车（见 tpBike） */
  if(HARD||EXAM){tpFollow(R,dt,()=>ev('unsafe'));tpBike(R,dt,()=>ev('tpBike'),R.tr)}
  if(R.tr)trafficStep(R,dt);
  // 调过来了：车头朝南、往前开了一段
  // 车头调过来了（和原来方向差不到 20°）：油门键变成“行驶”；按了以后系统回正方向盘、开进车道、加速走，项目结束
  // 车头调过来了（倒过车以后，和原来方向差不到 20°）：
  //  · 正在往前开（第三步左打轮往前）→ 系统直接接手：回正方向盘、开到道路右侧、正常加速，结束
  //  · 停着 → 油门键变成“行驶”，按一下系统接手
  if(!R.autoGo&&!R.over&&Math.cos(R.h)<-.94&&R.revDist>.5){if(R.v>.1&&R.gear==='D'){R.autoGo=true;R.wl=R.wr=false;SCN.onGo(R);gasMode('go');mk()}else if(!R.goShown&&R.gear==='D'){R.goShown=1;R.gas=false;gasMode('go');banner('车头调过来了：按右下角“行驶”，系统开走','#7ee787')}}
  if(R.autoGo){R.gear='D';SCN.vmax=4.5;R.gas=true;R.v=Math.min(4.5,R.v+1.5*dt);const hd=Math.atan2(-2.1-R.x,-6);let e=hd-R.h;while(e>Math.PI)e-=2*Math.PI;while(e<-Math.PI)e+=2*Math.PI;
   R.w+=Math.max(-dt/.6,Math.min(dt/.6,Math.max(-1,Math.min(1,e*1.8))-R.w));R.goT=(R.goT||0)+dt;if(R.goT>3.5){finish();return}}
  if(t>300)finish()},
 topCam(R){return R.ph>=1?[-3,(R.z+(R.z0||R.z))/2,28]:[R.x-3,R.z+2,22]}};
// 路上开过来的车：不会穿过你的车。前面被你的车挡住就停下来等；你停着、旁边空间够（2.4 米以上），它就慢慢从旁边绕过去；空间不够就一直等
// 来车（只在考试／困难模式）：你一靠边停好，就从对面 150 米外开过来，靠中线右侧行驶
function trSpawn(R){R.tr={x:-1.4,lx:-1.4,z:R.z+150,dir:-1,v:13,wait:0};R.trc.visible=true}      /* 来车只从对面开过来（约 47 km/h，靠中线右侧行驶，远看不会像路边停着的车）；你一靠边停好就出现，有足够时间看到 */
function trOut(R,c,dt){const o=c.out,T1=5;o.t+=dt;if(!o.sg){o.sg=1;const h0=o.s>0?Math.PI/2:-Math.PI/2;carSig(R.trc,-Math.sin(h0)*c.dir>0?'L':'R');c.sgOff=R.t+T1+1.5}      /* 倒出车道：打要去那一侧的灯，开起来以后关掉 */
const k0=Math.min(1,o.t/T1),k=k0*k0*(3-2*k0),h0=o.s>0?Math.PI/2:-Math.PI/2,hf=c.dir>0?0:Math.PI;let dh=hf-h0;while(dh>Math.PI)dh-=2*Math.PI;while(dh<-Math.PI)dh+=2*Math.PI;
 c.x=o.x0+(c.lx-o.x0)*k;c.z=o.z0==null?(o.z0=c.z):o.z0;c.z=o.z0-c.dir*1.6*Math.sin(k*Math.PI/2);place(R.trc,c.x,c.z,h0+dh*k,typeof YF!=='undefined'?YF(c.z):0);      /* 车头朝房子停着：倒出来，边倒边转，转正后往前开 */
 if(o.t>=T1)delete c.out}
function trafficStep(R,dt){const c=R.tr,t=R.t;if(c.out){trOut(R,c,dt);return}if(c.sgOff&&t>c.sgOff){c.sgOff=0;carSig(R.trc,null)}
 // 你的车身轮廓上的点（四个角、每条边上几个点）
 const cs=corners(),pts=[];for(let i=0;i<4;i++){const a=cs[[0,1,3,2][i]],b=cs[[1,3,2,0][i]];for(let k=0;k<4;k++)pts.push([a[0]+(b[0]-a[0])*k/4,a[1]+(b[1]-a[1])*k/4])}
 const near=pts.filter(p=>{const d=(p[1]-c.z)*c.dir;return d>-6&&d<90});      // 它前方（和旁边）的那一段路上，你的车占了哪里
 const xs=near.map(p=>p[0]),mn=Math.min(...xs),mx=Math.max(...xs),occ=near.length>0;
 const clear=x=>!occ||x+1.25<mn-.3||x-1.25>mx+.3;      // 车宽 1.9，两边各留 0.3 米
 // 可以走的空当：路左边到你的车、你的车到路右边
 if(c.sty==null)c.sty=Math.random()<.5?'wait':'pass';      /* 两种司机：远远停下等你调完；或者提前开到能超车的那一边，空当够了就过去 */
 c.rs=Math.abs(R.v)<.1?(c.rs||0)+dt:0;
 const blk=!clear(c.lx),L=[[-HRW+.15,mn-.3],[mx+.3,HRW-.15]].filter(q=>q[1]-q[0]>=2.4).sort((p,q)=>Math.abs((p[0]+p[1])/2-c.x)-Math.abs((q[0]+q[1])/2-c.x));
 let gap=99;near.forEach(p=>{if(Math.abs(p[0]-c.x)<1.25){const d=(p[1]-c.z)*c.dir-2.3;if(d>-1)gap=Math.min(gap,d)}});
 let tx=c.lx,vt=13;
 if(!blk)c.det=0;
 else{const go=c.det||L.length&&(c.rs>.3||L[0][1]-L[0][0]>=2.8);      /* 空当够了（你停住，或者你往前挪、让出了很宽的空当）：它就过去 */
  if(go&&L.length){tx=(L[0][0]+L[0][1])/2;c.det=1;vt=3}
  else if(go){tx=c.x;c.det=1;vt=3}
  else if(c.sty==='pass'&&gap<70){tx=c.ptx!=null?c.ptx:(c.ptx=(mn+mx)/2>0?-HRW+1.5:HRW-1.5);vt=Math.min(6,Math.sqrt(2*1.5*Math.max(0,gap-12)))}      /* 提前开到超车的那一边，慢慢靠近，最近停在 12 米外 */
  else vt=Math.min(13,Math.sqrt(2*1.5*Math.max(0,gap-25)))}      /* 远远停下（约 25 米外），等你调完 */
 if(gap<3)vt=0;
 const sw=tx!=null&&Math.abs(tx-c.x)>.25;
 c.wait=c.v<.3?c.wait+dt:0;
 c.v=c.v>vt?Math.max(vt,c.v-(gap<6?7:2.5)*dt):Math.min(vt,c.v+1.8*dt);
 // 方向：像真车一样前轮转向，车头慢慢转过去再转回来（转弯半径不小于 6 米），不横着平移
 c.hl=c.hl||0;{const hd=tx==null?0:Math.max(-.4,Math.min(.4,Math.atan((tx-c.x)/Math.max(5,c.v*1.6)))),r=Math.max(.05,c.v)/6*dt;c.hl+=Math.max(-r,Math.min(r,hd-c.hl))}
 {const ox=c.x,oz=c.z;c.x+=Math.sin(c.hl)*c.v*dt;c.z+=c.dir*Math.cos(c.hl)*c.v*dt;if(obbHit([R.x,R.z,R.h,LW.HL,LW.HW],[c.x,c.z,c.dir>0?c.hl:Math.PI-c.hl,LW.HL,LW.HW])){c.x=ox;c.z=oz;c.v=0}}      /* 不会穿过你的车 */
 place(R.trc,c.x,c.z,c.dir>0?c.hl:Math.PI-c.hl,0);
 // 有车过来时动车：它本来过得去、你一动就挡住了才算错（见 tpUnsafe）
 tpUnsafe(R,c,()=>ev('unsafe'));
 if(Math.abs(c.z-R.z)>260){R.tr=null;R.trc.visible=false;carSig(R.trc,null);R.trT=1e9}}
LS.start(SCENE);
