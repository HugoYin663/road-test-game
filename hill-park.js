// ============================================================
// hill-park.js — 项目：上下坡停车（参考：上坡有路缘车轮朝外；下坡有路缘、没有路缘车轮朝路边）
// ============================================================
// 每次随机一种：上坡有路缘、下坡有路缘、上坡没有路缘、下坡没有路缘。你往北开，靠右边停车，再离开
const HP_MODES=[{k:'upC',up:1,curb:1,name:'上坡、有路缘'},{k:'downC',up:0,curb:1,name:'下坡、有路缘'},{k:'upN',up:1,curb:0,name:'上坡、没有路缘'},{k:'downN',up:0,curb:0,name:'下坡、没有路缘'}];
const HP_Q=(typeof HP_TEST!=='undefined'&&HP_TEST)||((typeof location!=='undefined'?location.search:'').match(/mode=(\w+)/)||[])[1];
// 场景只能建一次（坡度和路缘在建场景时定）：用网址参数或随机选一种；“再来一次”会换一种（重新加载页面）
// 随机：有路缘的为主（上坡有路缘、下坡有路缘各 40%），没有路缘的各 10%
const hpRand=()=>{const r=Math.random();return HP_MODES[r<.4?0:r<.8?1:r<.9?2:3]};
const HP=HP_MODES.find(m=>m.k===HP_Q)||hpRand();
// 考官的指令（英文原话＋中文）
const HP_INS={upC:['上坡、有路缘','uphill, with curb'],downC:['下坡、有路缘','downhill, with curb'],upN:['上坡、没有路缘','uphill, no curb'],downN:['下坡、没有路缘','downhill, no curb']}[HP.k];
const HP_INSTXT='考官：安全的时候靠右停车（pull over），做'+HP_INS[0]+'的坡道停车（'+HP_INS[1]+'）';      // 先用中文，关键词标英文
const HPG=HP.up?.06:-.06,HZ0=60,HZ1=90;      // 坡：每 100 米升（降）6 米（缓一些）。z<60 是坡，60～90 慢慢变平，90 以北是平路（一直不停车的人开到平路上，不会从下坡溜到上坡）
const HYF=z=>z<=HZ0?HPG*z:z<=HZ1?HPG*HZ0+HPG*(z-HZ0)-HPG*(z-HZ0)*(z-HZ0)/(2*(HZ1-HZ0)):HPG*(HZ0+HZ1)/2,HGF=z=>z<=HZ0?HPG:z<=HZ1?HPG*(HZ1-z)/(HZ1-HZ0):0;
const HOOD=buildHood({g:HYF,curbR:!!HP.curb,curbL:!!HP.curb});      // 没有路缘的路：两边都没有路缘、没有人行道，路面直接接草地      // 每栋房子都有车道：停车时不能挡住车道口
const HP_TXT={offRoad:["危险动作：车开到了路外面很远","车开过了人行道，开进别人家的车道或草地。做项目时车要留在路上。"],
 noSigR:["靠边前没有打右转灯","听到指令后，先打右转灯、做右侧观察，再踩刹车靠边。"],
 noMirror:["没有看后视镜","靠边、离开之前都要先看后视镜（左侧观察、右侧观察里都有）。"],
 noShoulderR:["靠边前没有看右边盲点","踩刹车靠边之前，要做右侧观察：中镜、右镜、右盲点。"],
 noSigL:["离开前没有打左转灯","从路边开出来之前，要打左转灯、做左侧观察，确认安全再走。"],
 noShoulderL:["离开前没有做左侧观察","从路边开出来之前，要做左侧观察（中镜、左镜、左盲点）：后面可能有车正要开过来。"],
 farCurb:["停车离路边太远","要停在离路缘（或路边）30 厘米以内（45 厘米内不算错），车身和路边平行。"],
 notPar:["车身没有和路边平行","停车时车身要和路边平行，车头不要歪着。"],
 wrongWheels:["车轮方向转错了","上坡有路缘：方向盘往左打（车轮朝外），松刹车后车往后溜，前轮抵住路缘；下坡有路缘、没有路缘：方向盘往右打（车轮朝路边）。"],
 weakWheels:["车轮没有打够","停坡道时方向盘要打到底（或接近打到底），车万一滑动才能被路缘挡住、或者往路边走。"],
 noRest:["车轮没有抵住路缘","有路缘：方向打好以后，让车轻轻溜到车轮抵住路缘，停稳后再挂 P。可以挂 N 点一下松刹车让车溜过去；也可以下坡挂 D 往前溜一点、上坡挂 R 往后倒一点。"],
 rollAway:["车往路中间溜了","车轮方向不对，松开刹车后车往路中间溜。坡道停车要先把车轮转对方向，再松刹车。"],
 noP:["没有挂 P 停好","停车的最后一步要挂 P（再熄火、拉手刹）。"]};
const SCENE={Y:HYF,TXT:HP_TXT,SER:['wrongWheels','rollAway','offRoad'],vmax:2.2,noSplit:true,
 curbs:[{side:1,x:HRW,soft:!HP.curb,gaps:HOOD.drives.filter(d=>d.side>0)},{side:-1,x:-HRW,soft:!HP.curb,gaps:HOOD.drives.filter(d=>d.side<0)}],
 alwaysExam:true,keepIns:true,noBackCheck:true,      // 总是从行驶中开始，考官的指令一直留在上方
 stpLabel:'刹车<small>点一下<br>减速靠边</small>',
 // 行驶中不会自动减速：你点“刹车”，系统减速并靠到右边路缘（离路缘约 20 厘米），然后贴着路缘极慢地往前走（约 3 km/h）；看好车道口（路边橙色标杆）中间的位置，点“停车”停住
 exam:{laneX:2.1,startZ:-140,missZ:150,noMiss:true,side:'R',noAutoSlow:true,twoStage:true,crawlV:1.2,autoCrawl:8,pullX:HRW-.2-LW.TY-LW.TR,insText:HP_INSTXT},
 okText:'打灯、右侧观察后靠边，没有挡住车道口；车轮方向正确，松刹车让车轮抵住路缘后挂 P；离开前打左灯、左侧观察，做得很好。',
 setup(R){SCN.vmax=2.2;{const n=$('gN');if(n)n.style.display=HP.curb?'':'none'}      // 没有路缘：不用空档溜车，没有 N 档
  Object.assign(R,{x:2.1,z:-28,h:0,gear:'D',ph:0,hb:false});banner(HP_INSTXT,'#ffe27a',1)},
 // 点“刹车”：这时应该已经打了右转灯、做了右侧观察
 onStopReq(R){if(R.sig!=='R')ev('noSigR');if(!sawMir(12))ev('noMirror');if(!sawSh('R',13))ev('noShoulderR')},
 onGear(g){if(R.ph===0&&!R.cruise&&(g==='N'||g==='P')){const cg=curbGap(1);parked(cg||{front:9,rear:9})}
  R.gT=R.t;if(R.ph===2&&g==='P'){R.ph=2.5;R.pT=R.t;R.hb=false;$('bgas').style.visibility='hidden';mk()}else if(R.ph===2.5&&g!=='P'){R.ph=2;$('bgas').style.visibility='';mk()}},      /* 挂 P 又马上换掉：当作误操作，继续 */
 step(R,dt){const t=R.t;
  if(!R.over&&!R.cruise&&!R.auto&&!R.autoGo&&!R.crawl&&Math.max(...corners().map(q=>Math.abs(q[0])))>HRW+3.75+1){ev('offRoad');banner('危险动作：车开出了路面，本次练习结束','#ff8a7a',1);finish();return}      /* 边界：开过人行道进了别人家的车道、草地或房子＝危险动作，结束 */
  // 1：自己靠到右边路缘停好（停住、车身摆正、离路缘 70 厘米以内）
  // 靠边以后还可以按油门前后挪（比如挡住了车道口）；挂 N 或挂 P 时才算停好
  // 2：空档松开刹车，车顺着坡溜
  if(R.ph===2&&R.gear==='N'&&!R.hb){
   if(R.stuck)R.v=0;else R.rollD+=Math.abs(R.v)*dt;
   if(HP.curb&&R.curbT!=null&&t-R.curbT<.2){R.rested=true}      // 车轮抵住了路缘，车停住
   if(!HP.curb&&R.rollD>.35&&!R.stuck){const ok=HP.up?R.w>.05:R.w>.05;if(ok){R.stuck=1;R.rested=true;R.v=0}}      // 没有路缘：往路边溜一点就停（车轮压到路边松软的地方）
   if(R.rollD>1.2&&!R.away){R.away=1;ev('rollAway');R.hb=true;gasMode('hb')}else if(R.rollD>2.4){R.hb=true;gasMode('hb')}}
  if(R.ph===2.5){const lo=Math.max(R.pT,R.pbT||0,R.gT||0);if(R.pb&&t-lo>1.5){parkDone();nextIns()}else if(!R.pb&&t-R.pT>5&&t-lo>1.5){parkDone();ev('noPB');nextIns()}}      /* 挂 P、拉手刹以后停 1.5 秒没有别的操作才算做完 */
  // 3：考官说继续行驶：挂 D、打左灯、左侧观察，点油门，系统开走
  if(R.ph===3&&R.gas&&!R.autoGo){if(R.pb){R.gas=false;tip('先放下手刹（再点一下手刹键）');mk()}else if(R.gear!=='D'){R.gas=false;tip('先挂 D 档');mk()}
   else{R.autoGo=true;if(R.sig!=='L')ev('noSigL');if(!sawMir(12))ev('noMirror');if(!sawSh('L',10))ev('noShoulderL')}}
  if(R.autoGo){R.gear='D';SCN.vmax=4.5;R.gas=true;R.v=Math.min(4.5,R.v+1.2*dt);const hd=Math.atan2(2.1-R.x,6);let e=hd-R.h;
   R.w+=Math.max(-dt/.6,Math.min(dt/.6,Math.max(-1,Math.min(1,e*1.8))-R.w));R.goT=(R.goT||0)+dt;if(R.goT>3.5){finish();return}}
  if(t>180&&!R.over){if(R.ph<3)ev('noP');finish()}},
 topCam(R){return[R.x-3,R.z+2,22]},
 // 选了另一种坡（或“再来一次”换一种）：重新加载页面（坡度在建场景时就定了）
 pick(d){if(d==='rand'||d===HP.k)return false;const k=d;location.search='?mode='+k+'&go=1';return true},
 again(){let k=hpRand().k;if(k===HP.k)k=hpRand().k;location.search='?mode='+k+'&go=1';return true}};
Object.defineProperty(SCENE,'g',{get(){return HGF(typeof R!=='undefined'&&R?R.z:0)}});      // 坡度随位置变（坡道后面接平路）
// 靠边停好了：检查离路缘、平行、车道口；有路缘：刹车踩着，打方向、挂 N、松刹车让车溜到位，再挂 P；没有路缘：打方向、挂 P
function parked(g){if(HP.curb&&R.curbT!=null&&R.t-R.curbT<15)R.rested=true;      /* 下坡挂 D 往前溜、上坡挂 R 往后倒，车轮已经抵住路缘：也算 */R.ph=2;R.rollD=0;R.gas=false;if(Math.min(g.front,g.rear)>1)ev('farCurb','（离路边 '+Math.round(Math.min(g.front,g.rear)*100)+' 厘米）');else 
 if(Math.max(g.front,g.rear)>.45)ev('farCurb','（前轮离路边 '+Math.round(g.front*100)+' 厘米、后轮 '+Math.round(g.rear*100)+' 厘米）');if(Math.abs(R.h)>.1)ev('notPar');      /* 挂 N／P 的时候才检查 */{const bd=blocksDrive(1);if(bd)ev('blockDrive',bd.txt,bd.mark)}
 if(HP.curb&&R.gear==='N'){R.hb=true;gasMode('hb');tip('刹车踩着。方向盘打好以后，点一下“松刹车”让车溜到车轮抵住路缘，停稳后挂 P')}
 else{R.hb=true;$('bgas').style.visibility='hidden'}
 mk()}
function parkDone(){const wantLeft=HP.k==='upC',ok=wantLeft?R.w<-.05:R.w>.05;
 if(!ok)ev('wrongWheels');else if(Math.abs(R.w)<.6)ev('weakWheels');
 if(HP.curb&&!R.rested&&!R.away)ev('noRest');
R.px=R.x}      // 挂 P 以后还要拉手刹：拉了（或 5 秒没拉，判错）考官才发下一条指令
function nextIns(){R.ph=3;gasMode('gas');$('bgas').style.visibility='';mk();banner('考官：好。安全的话，请继续行驶（when safe, drive on）','#ffe27a',1)}
LS.start(SCENE);
