// ============================================================
// red-right.js — 项目：红灯右转（完全停车 → 被左侧 SUV 挡住视线 → 慢慢前移观察左方 → 找空档右转）
// ============================================================
// 路线：和绿灯右转同一条右转路线
const bz=t=>{const u=1-t,P=[[6.25,-30],[6.25,-14],[8,-6.25],[16,-6.25]];return[0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k])};
const myPts=[[6.25,-110],[6.25,-30],...Array.from({length:40},(_,i)=>bz((i+1)/40)),[260,-6.25]];      // 路一直往前延伸（G 牌转完弯后要多开一段）
const myLen=myPts.reduce((a,p,i)=>i?a+Math.hypot(p[0]-myPts[i-1][0],p[1]-myPts[i-1][1]):0,0);
const myPathB=path(myPts),myPath=u=>u<0?[6.25,-110+u,0]:myPathB(u);      // u<0：起点再往后的直路（现在从更远的地方开过来）
let cs=0,ce=0;for(let i=1;i<=41;i++){ce+=Math.hypot(myPts[i][0]-myPts[i-1][0],myPts[i][1]-myPts[i-1][1]);if(i===1)cs=ce}
const AB=5,U0=60,U0N=-18,UEND0=ce+44,UENDG=ce+88;let UEND=UEND0;      // G 牌：转完弯后多开一段（约 7 秒），加速到 60，留出看中镜的时间
      // U0N：现在从更远的地方开过来（离停车线约 110 米），有时间打灯、熟悉按键；场景里的车流、行人时间都往后推 LEAD 秒      // 转完弯以后再往前开 30 米（经过路边的广告牌）
{const g=billboard('turn-right');placeBB(g,126,-17,Math.PI/2)}      // 广告牌在结束点（转完弯约 88 米，x≈104）前方约 22 米：开到结束时正好看清楚      // 转进去的那条路右手边的广告牌
const uAt=zz=>{for(let u=0;u<myLen;u+=.05)if(myPath(u)[1]>=zz)return u;return myLen};
const uS=uAt(-19.3)-1.7,      // 停车线后的停车位置（车头离停车线约 0.6 米）
      uC=uAt(-17.7);          // 慢慢前移的最远位置：车头到人行横道边
const vDrive=u=>Math.min(11,Math.sqrt(1.8*1.8+2*1.6*Math.max(0,uS-10-u)));      // 和停牌路口一样：离停车线约 48 米开始均匀减速，最后 10 米很慢地滑行（约 6.5 km/h）；按停车就在当时的位置轻轻停住
const vDriveOld=u=>u<uS-45?11:u<uS-18?5.5+5.5*(uS-18-u)/27:Math.max(1.6,5.5-3.9*(u-(uS-18))/18);      // 远处约 40 km/h，离停车线 45 米开始慢下来；到停车线时约 6 km/h（按晚了也只再滑十几厘米）
// 从新起点开到原来起点（U0）要多花的时间：原来从 U0 以 7 m/s 开到 uS-18
const LEADR=(()=>{const vOld=u=>u<uS-18?7:Math.max(2.4,7-4.6*(u-(uS-18))/18);      // 原来的速度：从 U0 以 7 m/s 开过来，到停车线 2.4 m/s
 const run=(u,v,f)=>{let t=0;while(u<uS-.5&&t<60){const vt=f(u);v=v>vt?Math.max(vt,v-4*.02):Math.min(vt,v+2*.02);u+=v*.02;t+=.02}return t};
 return Math.max(0,run(U0N,11,vDrive)-run(U0,7,vOld))})();      /* 到停车线要多花的时间：行人、车流、变灯都按这个往后推，保证你到停车线时的情况和原来一样 */
const front=u=>{const a=myPath(u);return[a[0]+2.35*Math.sin(a[2]),a[1]+2.35*Math.cos(a[2])]};
const mine=car(C[0]);
let DIFF='easy',R=null,round=0,playing=false,gt=0,view=1,yawD=0,az=2.4,el=.85,drag=false,lx=0,ly=0,STD='g2';
const live=[];
// ---------- 场景里固定的车 ----------
// 左边车道等红灯的 SUV：又高又宽，停过了停车线一点（没到人行横道），挡住你看左边的视线
const SUV=car(0x3b4148);SUV.scale.set(1.12,1.5,1.08);const SUV2=car(C[6]);
// 对面、同向直行方向也是红灯：车都停在各自停车线后（OC[0] 在对面左转道）
const OCP=[[-2.75,19.6],[-6.25,19.6],[-6.25,26.5]],OC=OCP.map((a,i)=>car(C[[1,5,3][i]]));
// 本方变绿灯后直行开走的车：SUV、SUV 后面的车、对面两辆直行车
function parkAll(){SUV.visible=SUV2.visible=true;[SUV,SUV2].forEach(c=>c.userData.bl.forEach(m=>m.visible=false));place(SUV,2.75,-19.05,0);place(SUV2,2.75,-26.5,0);OC.forEach((c,i)=>{c.visible=true;place(c,OCP[i][0],OCP[i][1],Math.PI)})}
// 横向另一方向（从右往左开）的车：只作背景
const bgFlows=[0,70,140].map((o,i)=>({c:car(C[[2,7,4][i]]),p:path([[150,6.25],[-150,6.25]]),off:o,v:16.5}));
// ---------- 横向直行车（从左往右，两条车道：内道 z=-2.75，外道/右道 z=-6.25）----------
// sched：每辆车经过路口中线（x=0）的时间；先是连续的车流，然后出现空档
function makeTraffic(cyc,hard,TcF){const L=[],v0=()=>15.3+Math.random()*1.9;let t=-2;      /* 限速 60：55–62 km/h */
 if(DIFF==='easy'){const Tg=3+Math.random()*3;      // 简单：横路车很少——开头过去 1–2 辆，之后空档 20 多秒，再来一两辆
  for(let k=0,n=1+(Math.random()*2|0);k<n;k++){t+=2+Math.random()*2.5;L.push({lane:Math.random()<.55?-6.25:-2.75,tc:t,v:v0()})}
  t=Math.max(t,Tg)+22+Math.random()*4;for(let k=0;k<2;k++){t+=3+Math.random()*3;L.push({lane:Math.random()<.5?-6.25:-2.75,tc:t,v:v0()})}
  return{list:L.map(s=>Object.assign(s,{c:car(C[1+Math.random()*8|0]),x:-s.v*s.tc,cv:s.v})),Tg,gap:22,leftOnly:false}}
 if(cyc){const Tc=TcF!=null?TcF:12+Math.random()*4,run=TcF==null&&(hard||Math.random()<.5);      // 变灯：Tc 时横向变黄灯；车流一直很密，没有空档
  while(t<Tc+16){t+=1.4+Math.random()*1.3;L.push({lane:Math.random()<.55?-6.25:-2.75,tc:t,v:v0()})}
  const K=L.filter(s=>{const x=s.v*(Tc-s.tc);return !(x>-19.6-s.v*s.v/7-4&&x<12)});      // 黄灯时离停车线太近、停不下来的车先去掉
  if(run){const v=13+Math.random(),x=-21.6-Math.random()*3;K.push({lane:Math.random()<.5?-6.25:-2.75,tc:Tc-x/v,v,run:true})}   // 抢黄灯的车：黄灯时离停车线只有几米，冲过去
  return{list:K.map(s=>Object.assign(s,{c:car(C[1+Math.random()*8|0]),x:-s.v*s.tc,cv:s.v})),Tg:Tc-6,Tc,run,gap:0,leftOnly:false}}
 const Tg=10+Math.random()*5;                                   // 车流逐渐变少、开始出现空档的时间
 while(t<Tg){t+=1.4+Math.random()*1.3;L.push({lane:Math.random()<.55?-6.25:-2.75,tc:t,v:v0()})}
 const leftOnly=Math.random()<.45;                              // 空档中只在左道（内道）来一辆车：看着右道空了也不能转
 const gap=12+Math.random()*3;
 if(leftOnly)L.push({lane:-2.75,tc:t+3.2+Math.random()*1.5,v:v0()});
 t+=gap;for(let k=0;k<6;k++){t+=1.6+Math.random()*1.5;L.push({lane:Math.random()<.5?-6.25:-2.75,tc:t,v:v0()})}
 return{list:L.map(s=>Object.assign(s,{c:car(C[1+Math.random()*8|0]),x:-s.v*s.tc,cv:s.v})),Tg,gap,leftOnly}}
// ---------- 过街行人（走你车头前的人行横道，横向绿灯）和横向自行车道里的自行车 ----------
const pedD=(p,t)=>{if(p.dd!=null)return p.dd;let d=0;const g=p.sg;for(let i=0;i<g.length;i++){const a=g[i].t,b=i+1<g.length?g[i+1].t:1e9;if(t<=a)break;d+=g[i].v*(Math.min(t,b)-a)}return d};
const pedSeg=(p,t)=>{let c=p.sg[0];for(const g of p.sg)if(t>=g.t)c=g;return c};
const pedPos=(p,t)=>{const q=p.path(Math.min(p.off+pedD(p,t),Math.min(p.len,p.path.len)-.06));return[q[0]+(p.ox||0),q[1]+(p.oz||0),q[2]]};      // 包括绕车时的偏移
// 困难分 4 种情况轮流练（点标题切换），都练过后随机出：
// 0 让行人和车流：左右两边各来一个过街行人，让完还要等左边直行车流的空档
// 1 让对面左转车：你停下时横向刚变红灯，对面开始放左转（两种灯型随机），只有 1 辆，让它转完你就可以红灯右转
// 2 红灯变绿：同上，但对面 3 辆左转车，让完恰好变成本方圆灯绿灯——按绿灯右转处理，注意右后方有没有过街行人
// 3 右侧左转车：你到路口时，右边横路的车正在左转（左转箭头）——它们和你的路线不交叉，但红灯右转必须先停稳（不停车直接不合格）；转完后横向直行车流放行，要让左边的车流
window.SITDEF={key:'rt_sit_red-right',get item(){return (window.LIC||'g2')+'|hard'},list:['让行人和车流','让对面左转车','红灯变绿','右侧左转车'],when:()=>DIFF==='hard'&&!window.MOCK};
const sitN=()=>window.SITUI&&typeof SITUI.cur==='number'&&SITDEF.when();
const rlb=t=>{const u=1-t,P=[[9,2.75],[-1,2.75],[-2.75,-1],[-2.75,-11]];return[0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k])};
const RLP=path([[95,2.75],...Array.from({length:31},(_,i)=>rlb(i/30)),[-2.75,-170]]);      // 右边横路的车左转（往南开进对面车道），不经过你的转弯路线
function newRun(inc){live.forEach(o=>{scene.remove(o);freeObj(o)});live.length=0;if(inc)round++;UEND=UENDG;parkAll();
 const hard=DIFF==='hard',easy=!hard;
 if(window.SITUI&&hard){SITUI.begin();SITUI.refresh()}
 const SIT=hard&&!window.MOCK?(sitN()?SITUI.cur:window.SITUI&&SITUI.cur==='mix'?null:Math.random()*4|0):null;      // 模拟考的困难还是原来的全部叠加
 const cyc=hard&&(SIT==null||SIT===1||SIT===2);      // 变灯：情况 1、2 和模拟考
 const TR=makeTraffic(cyc,hard,SIT===1||SIT===2?-.5:null);      // 情况 1、2：你停下的时候横向刚变红灯
 if(SIT===3){TR.list.forEach(c=>c.tc+=6);TR.Tg+=6}      // 情况 3：横向直行车流晚一点来（先放右边的左转车）
 TR.list.forEach(s=>live.push(s.c));
 const peds=[],P=a=>a[Math.random()*a.length|0];
 // 行人：0–2 个，从左边或右边走来，大约在车流变少、你想走的时候正好走到你车头前
 const np=SIT==null?(hard?2:0):SIT===0?2:0;      /* 情况 3：右边左转车转完、横向直行车流放行，不再加过街行人 */for(let i=0;i<np;i++){const fromL=SIT===0?i===0:SIT===3?true:Math.random()<.6,v=1.25+Math.random()*.3,o=ped(PCOL[Math.random()*5|0]);live.push(o);
  const pts=fromL?[[-30,-13.8+i*.5],[13.25,-13.8+i*.5],[13.25,-60]]:[[13.25,-40],[13.25,-13.6-i*.5],[-30,-13.6-i*.5]];
  const pp={k:'X',o,path:path(pts),len:120,sg:[{t:0,v}],off:0},tMeet=LEADR+(SIT===0?3.5+i*3+Math.random():SIT===3?11+Math.random()*2:hard?6+i*1.5+Math.random()*1.5:cyc?5+Math.random()*(TR.Tc-9):TR.Tg+Math.random()*2.5);      // 走到你车头前（x≈6.5）的时间
  let dTo=0;for(let d=0;d<120;d+=.2){const q=pp.path(d);if(Math.abs(q[1]+13.7)<.8&&Math.abs(q[0]-6.5)<.25){dTo=d;break}}pp.off=Math.max(0,dTo-v*tMeet);peds.push(pp)}
 // 自行车：横向自行车道（z=-8.75）里从左边骑过来
if(hard&&SIT==null&&Math.random()<.5){const o=cyclist(PCOL[Math.random()*5|0]);live.push(o);const v=5+Math.random(),tMeet=LEADR+(cyc?4+Math.random()*(TR.Tc-6):TR.Tg+.5+Math.random()*3);
  peds.push({k:'K',o,bike:true,path:path([[-150,-8.75],[150,-8.75]]),len:300,sg:[{t:0,v}],off:Math.max(0,150+8-v*tMeet)})}
 // 变灯：右侧路口角上站着一个等着过你要转入那条路的行人（本方绿灯后才走）
 const aP=S=>{const o=ped(PCOL[Math.random()*5|0]);live.push(o);const x=hard?(S?12.9:13.6):13.25;      // 困难：两个人一南一北，错开一点走
  peds.push({k:'A',side:S?'near':'far',o,late:!S&&hard,path:path(S?[[x,-11.2],[x,14],[x,60]]:[[x,11.2],[x,-11.4],[x,-60]]),len:70,sg:[{t:0,v:0}],off:0})};
 if(hard&&SIT==null){aP(true);aP(false)}else if(SIT===2){if(Math.random()<.7)aP(true)}else if(SIT==null&&cyc&&Math.random()<.6)aP(Math.random()<.65);      // 情况 2（红灯变绿）：多半有人从你右后方过街
 TR.list.forEach(c=>{c.tc+=LEADR;c.x=-c.v*c.tc});TR.Tg+=LEADR;if(TR.Tc!=null)TR.Tc+=LEADR;      // 车流、变灯都往后推
 R={sit:SIT,t:0,u:U0N,v:11,lead:LEADR,mode:'drive',over:false,peds,TR,ev:[],cyc,sig:false,sigChk:false,lookT:-1,scT:-1,yaw:0,pit:0,full:false,stopAt:null,lastLook:null,lastScan:null,stT:0,hitT:null};
 {const fc=car(C[Math.random()*9|0]);live.push(fc);R.fol={car:fc,u:R.u-16,v:R.v}}
 setHeads(HEADS,'r');setHeads(CHEADS,'g');setArrow('off');banner('红灯右转','#ff5a5a');
 bgFlows.forEach(f=>{f.go=undefined;f.lx=null});
 if(cyc){OC[0].visible=false;
  // 两种变灯：both＝两个方向同时左转箭头（你看到红灯 + 左转箭头，你左边的 SUV 也左转）；lead＝只有对面先放行（圆灯绿灯 + 左转箭头，你看不到，你这边一直是红灯）
  const kind=Math.random()<.5?'both':'lead',LT=[],n=SIT===1?1:SIT===2?3:hard?5:kind==='lead'?(Math.random()<.6?5:4):(Math.random()<.6?4:3),slow=!hard&&kind==='both'&&Math.random()<.4;
  for(let i=0;i<n;i++){const c=car(C[[2,4,7,3,8][i]]);live.push(c);LT.push({c,u:100.4-6.9*i,v:0,rel:null,hold:false,gone:false,wait:kind==='lead'&&i===3&&n>3})}      // lead：第 4 辆开进路口里等
  const OL=[];if(kind==='both'){const c3=car(C[5]);live.push(c3);[SUV,SUV2,c3].forEach((c,i)=>OL.push({c,u:100.95-7.45*i,v:0,rel:null,gone:false}))}      // 本方左转：SUV 和后面两辆
  R.cy={Tc:TR.Tc,ph:0,kind,LT,OL,slowK:slow?1+(Math.random()*2|0):9,slowD:5+Math.random()*1.5,MOV:[]}}
 setPedSig('M','hand');setPedSig('X','walk');
 if(SIT===3){setHeads(CHEADS,'r');setPedSig('X','hand');R.TR.list.forEach(c=>c.stop=true);R.s4rel=LEADR+8.5;      // 横向直行先是红灯（右边横路在放左转）
  R.RL=[0,1,2,3].map(i=>{const c=car(C[[3,6,2,8][i]]);live.push(c);return{c,ti:LEADR-1.8+i*2.3}})}
 gt=0;mk();$('sp').textContent='0'}
function setHeads(L,c){L.forEach(lm=>{for(const k of ["r","y","g"])lm[k].m.material=k===c?lm[k].on:lm[k].off})}
const ME=0,OPP=Math.PI,dirHeads=r=>HEADS.filter(l=>Math.abs(l.rot-r)<.01);      // 本方看到的灯（rot 0）／对面的灯（rot π，你只看到背面）
function banner(t,col){const b=$('bn');b.textContent=t;b.style.color=col}
// 对面左转车是否正在转或马上要开出来（已经放行、没有在停车线等、还没开过路口中间）
// 对面左转车的路线：过了停车线就开始慢慢转，弧线自然一些（不是直角），转进内侧车道
const ltb=t=>{const u=1-t,P=[[-2.75,16],[-2.75,5],[1.5,-2.75],[14,-2.75]];return[0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k])};
const LTP=path([[-2.75,120],...Array.from({length:31},(_,i)=>ltb(i/30)),[170,-2.75]]);
const OLP=path([[2.75,-120],...Array.from({length:31},(_,i)=>{const q=ltb(i/30);return[-q[0],-q[1]]}),[-170,2.75]]);      // 本方左转（和对面左转对称，两车互不相碰）
let LTU1=104,LTX=0;for(let u=104;u<200;u+=.1){const q=LTP(u);if(q[0]<14-.01)LTU1=u;if(!LTX&&q[0]>=10.3)LTX=u}      // 弧线结束的位置、走到人行横道前的位置
const lConf=()=>{if(!R.cyc)return false;let blk=false;return R.cy.LT.some((L,i)=>{const ah=R.cy.LT[i-1];
  blk=(L.wait&&L.u>=110&&L.v<.5)||(blk&&ah&&!ah.gone&&ah.u-L.u<9.5&&L.v<.5);      // 在路口里停着等的、排在它后面停着的，不算正在转
  return !L.gone&&L.rel!=null&&R.t>=L.rel&&L.u>101.5&&!L.hold&&!blk&&LTP(L.u)[0]<=4&&(R.tG==null||L.u>(101.5+LTU1)/2)})};      /* 本方已经变绿灯：车头还没转过来（弯还没转过一半）的左转车，路权比你低，你先动不算错 */      /* 已经开过停车线、正在路口里转、还没转过路口中间的左转车 */      // 箭头一亮，停车线前的第一辆就算要走了
function mk(){const on=x=>(R.lookT>=0&&(R.lkK===x||(x==='mir'&&R.lkK==='mirC')))||R.lkQ===x||(x==='mir'&&R.lkQ==='mirC');      // 正在看的和排着队的观察键都亮着
 document.querySelectorAll('.b').forEach(b=>{const m=b.dataset.m;b.classList.toggle('on',m==='sig'?!!R.sig:m==='mir'?on('mir'):m==='look'?on('bs'):m===R.mode)})}
// 两个观察键：“中、侧镜”看中镜＋右镜（转完弯后只看中镜），“盲点”回头看右后盲点；连着按会排队，动作连贯不转回来
function startLook(K){R.scT=-1;R.scRel=null;yawD=0;R.lkK=K;R.lkQ=null;R.mirLk=false;R.lookT=K==='bs'?1:0;if(K==='mir')R.lastMir=R.t;if(K==='mirC')R.lastMirC=R.t;mk()}
function endLook(){R.lookT=-1;R.yaw=0;R.pit=0;R.bsBack=null;const q=R.lkQ;R.lkK=null;R.lkQ=null;if(q)startLook(q);else mk()}
function flash(t){const f=$('fl');f.textContent=t;f.style.opacity=1;clearTimeout(flash.h);flash.h=setTimeout(()=>f.style.opacity=0,1800)}
// ---------- 提示 ----------
const TXT=Object.assign({
 delay:["延误交通","没有明显的车流和行人，你还停着不走，后车按了喇叭。停稳、看清楚了就要走；视线被挡就慢慢往前挪出来看。"],
 noStop:["没有完全停车","红灯右转前，必须在停车线后完全停住（车速为 0），然后再观察、再转。慢慢滑过停车线不算停车，路考直接不合格。"],
 yieldX:["没有让行横向直行车","你转弯时，横向有直行车正开过来或已经在路口里。红灯右转要让横向的车：两条车道都要看，左道（内道）的车虽然不会和你进同一条车道，也不能和它同时进入路口。要等到明显的空档再转。"],
 yieldP:["没有让行过街行人","你车头前的人行横道上有行人在过街（横向是绿灯，他们有路权），你就开了过去。要等行人走过你的车头、离开你的路线再走。"],
 yieldK:["没有让行自行车","横向自行车道里有自行车从左边骑过来，你转弯时挡住了它的路。自行车和直行车一样，要让它先过。"],
 crash:["发生碰撞","你的车和其他车辆撞上了。没有让行、抢着进路口，就会造成碰撞，路考立即结束。"],
 hitP:["撞到了行人","你的车撞到了正在过马路的行人。"],
 hitB:["撞到了自行车","你的车撞到了横向骑过来的自行车。"],
 noScan:["转弯前没有观察路口（左-右-左）","红灯右转前，最危险的车和人都从左边来。车头进入路口前，要按“观察路口”做左-右-左观察，重点看左边（两条车道和人行横道），确认没有车和人再走。"],
 noCreep:["视线被挡时没有慢慢往前观察","左边停着一辆高大的 SUV，挡住了你看横向车流的视线。在停车线停稳后，应该按“行驶”慢慢往前挪（随时准备按停车），挪到能看清左边的位置再按“观察路口”，不能只在 SUV 后面看一眼就转。"],
 noRR:["转弯前没有观察右后方（G 标准）","按 G 路考的要求，红灯右转时，车头进入右侧人行横道之前要做一次右后观察，确认右后方没有自行车或行人。"],
 stopOver:["停车越过了停车线","红灯右转第一次停车，应该停在停车线后面。你停过了线（还没到人行横道），完全停车是做到了，但位置不对。"],
 stopXw:["第一次停车就停在了人行横道上","红灯右转应该先在停车线后停稳，再慢慢往前挪出来观察。你一次就停到了人行横道上，完全停车是做到了，但位置不对；如果这时有行人过街，就是挡住行人的严重错误。"],
 blockP:["停车挡住了过街行人","你的车停在人行横道上，挡住了正在过街的行人，他们只能绕着你的车走。没有行人时，车头可以挪到人行横道上观察；有行人时，车头要停在人行横道前。"],
 yieldL:["没有让行对面左转车","对面亮起左转箭头绿灯时（有时只有对面亮，你这边一直是红灯，看不到箭头，但能看到对面左转车开始转），对面左转车有优先权。你还是红灯，红灯右转要等左转车转完、或者出现明显的空档再转；左转车已经在转、或者马上就要开出来时，不能进入路口。"],
 sig:["转弯前没有打右转灯","右转前一定要打右转灯，一般在停车线前约 30 米就打开。"],
 sigL:["右转灯打得太晚","离停车线不到 15 米才打右转灯，后车和行人来不及反应。"]},GR.TXT);      /* 变绿灯以后：让行人、占用人行横道、右后观察，和绿灯右转同一套（lib/rules.js） */
const SER=['delay','crash','xwalk','pedA','pedB','yieldL','blockP','noStop','yieldX','yieldP','yieldK','hitP','hitB','noScan'];
function snap(){const c=document.createElement('canvas');c.width=280;c.height=200;const x=c.getContext('2d'),X=a=>(a+20)*4.5,Y=a=>(18-a)*4.5;
 x.fillStyle='#7bbf52';x.fillRect(0,0,280,200);x.fillStyle='#6c6c75';x.fillRect(X(-9.5),0,85.5,200);x.fillRect(0,Y(9.5),280,85.5);
 x.fillStyle='#f3f3f3';for(let i=0;i<19;i++){x.fillRect(X(11.5),Y(-9.5+i+.5),15.75,2.25);x.fillRect(X(-9.5+i),Y(-11.5),2.25,15.75)}
 const cr=(q,col,l)=>{x.save();x.translate(X(q[0]),Y(q[1]));x.rotate(q[2]);x.fillStyle=col;x.fillRect(-4.3,-(l||10),8.6,2*(l||10));x.restore()};
 R.peds.forEach(p=>{const a=pedPos(p,R.t);x.fillStyle='#ff8a1f';x.beginPath();x.arc(X(a[0]),Y(a[1]),4,0,7);x.fill()});
 R.TR.list.forEach(s=>{if(Math.abs(s.x)<40)cr([s.x,s.lane,Math.PI/2],'#eceff1')});cr([2.75,-19.05,0],'#3b4148',11);if(R.cyc)R.cy.LT.forEach(L=>{const q=LTP(L.u);if(!L.gone&&Math.abs(q[0])<40&&Math.abs(q[1])<40)cr(q,'#e0b070')});cr(myPath(R.u),'#2e6fd6');return c.toDataURL()}
const LATE=['noRR','noLastLook','noLook2','noLook','noLook1','gMirA','gBlindA','gWait','gMirC'];
const GSTD=()=>STD==='g';      // 练习时跟着首页选的“G 牌标准 / G2 标准”，模拟考跟着考试级别
Object.assign(TXT,{
 gMirA:["接近路口时没有看后视镜","G 牌路考：接近路口准备右转时，要先看中镜和右镜（按“中、侧镜”），了解后方和右后方的车、自行车。这是单独的扣分项。"],
 gBlindA:["接近路口时没有看右盲点","G 牌路考：接近路口准备右转时，除了看镜子，还要转头看右后盲点（按“盲点”），镜子看不到的自行车、行人就在那里。和后视镜是两个分开的扣分项。"],
 gWait:["停车等待时没有观察","G 牌路考：在路口停车等待（让行人、等左转车等）时，不能一直盯着一个地方，要继续观察路口、镜子和盲点（按“观察路口”“中、侧镜”或“盲点”），情况随时会变。"],
 gMirC:["转完弯后没有看中镜","G 牌路考：完成转弯、车身回正以后，在加速到车流速度之前要看一眼中镜（按“中镜”），了解后面的车有没有跟上来、距离多远。"]});
function gUI(){const bm=$('bm');if(!bm||!R)return;const af=R.u>=ce-6;if(bm.dataset.af===(af?'1':'0'))return;bm.dataset.af=af?1:0;bm.innerHTML=af?'中镜<small>Mirror</small>':'中、侧镜<small>Mirrors</small>'}      // 右后观察类的提示晚 2.5 秒再闪，不打扰正在转弯的玩家
function ev(key,tk){if(R.ev.some(e=>e.key===key))return;if(!GSTD()&&['noLastLook','noLook2','noScan','noCreep','noRR'].includes(tk||key))return;      /* G2：转弯不查观察路口、镜子、盲点（不扣分就不提示；真有冲突没让，照样判没有让行）（没让行人、切自行车道照样是严重错误） */const t=TXT[tk||key];R.ev.push({key,tk:tk||key,title:TT(t[0]),text:t[1],img:snap3D()||snap()});if(LATE.includes(tk||key))(R.flQ=R.flQ||[]).push({t:R.t+2.5,s:TT(t[0])});else coachFlash(TT(t[0]))}
// 线段（视线）是否穿过一个长方形（SUV 的车身）
function hitBox(x0,z0,x1,z1,xa,xb,za,zb){let t0=0,t1=1;const dx=x1-x0,dz=z1-z0;
 for(const [p,d,lo,hi] of [[x0,dx,xa,xb],[z0,dz,za,zb]]){if(Math.abs(d)<1e-9){if(p<lo||p>hi)return false}else{let a=(lo-p)/d,b=(hi-p)/d;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false}}return true}
// ---------- 操作 ----------
function cmd(m){if(!playing||R.over||R.crash||(R.u>=ce+1&&m!=='mir'))return;      // 转完弯以后只剩“中镜”可以按
 if(m==='sig'){R.sig=!R.sig;$('sg').style.display=R.sig?'block':'none';if(R.sig){tick(true);if(R.sigU==null)R.sigU=R.u}mk();return}
 if(m==='look'||m==='mir'){if(m==='look')R.lkHold=true;else R.mHold=true;const K=m==='look'?'bs':(R.u>=ce-6?'mirC':'mir');if(R.lookT>=0){if(K!==R.lkK){R.lkQ=K;mk()}return}startLook(K);return}
  if(m==='scan'){R.lookT=-1;R.pit=0;R.lkK=null;R.lkQ=null;mk();R.scT=0;R.scRel=null;yawD=0;R.scQ=R.u>=uS-3;R.scHold=true;R.scUp=null;return}      // 随时可以重新看路口（会打断正在做的右后观察）
 if(m===R.mode)return;
 if(m==='creep'){if(R.v>.2||!R.full){flash('先停车，再前移');return}R.mode='creep';mk();return}      /* 前移：按住慢慢往前（最远到人行横道边），松开就停 */
 if(m==='stop'){const dA=uS-R.u;if(R.mode==='drive'&&dA>R.v*R.v/6+.5){R.stopA=3;R.stopT=uS}else{R.stopA=3;R.stopT=R.u+R.v*R.v/6}}      /* 离停车线还远就按停车：照常开过去，到停车线后再停（不在半路停） */
 if(m==='turn'&&R.mode==='stop'&&R.v>.05&&R.u<uS-3){R.mode='drive';mk();return}      /* 还没停下、离停车线还远时按行驶：恢复正常车速开过去，到路口照原来的方式减速 */
 if(m==='turn'){if(R.v<.05)R.goAt=R.t;if(front(R.u)[1]>=-14.6)R.goN=true}      // 已经挪出来看清了再按行驶：正常起步转弯
 if(m==='turn'&&!R.turnU)R.turnU=R.u;
 if(m==='turn'&&R.tG==null&&R.cyc&&R.cy.ph>=4){R.goConf=R.cy.LT.some(L=>!L.gone&&L.rel!=null&&R.t>=L.rel&&L.u>101.5&&!L.hold&&!L.wait);R.goOK=!R.goConf}      /* 红灯右转：全红、对面左转车还没开过停车线的那一两秒里起步，是可以的（它要让已经在转的你）；它已经开过停车线了你才走，算抢行 */
 if(m==='turn'&&R.mode==='stop'&&R.tG!=null&&R.entered&&!(R.lastLook>R.stopAt))ev('noLook2');      // 绿灯下转弯途中停车让行，再起步前要再看右后方                      // 从哪里开始转
 R.mode=m;mk()}
function pickTgt(){return null}
// 松开“观察路口”：按住的时候一直看左边，松开就转回前方
function cmdUp(m){if(m==='creep'&&R&&R.mode==='creep'){R.mode='stop';R.stopA=4;R.stopT=R.u+R.v*R.v/8;mk();return}if(m==='mir'&&R){R.mHold=false;return}if(m==='look'&&R){R.lkHold=false;return}if(m!=='scan'||!R||!R.scHold)return;R.scHold=false;R.scUp=R.scT}
// ---------- 每一帧 ----------
function step(dt){if(!playing||R.over)return;R.t+=dt;gt=R.t;let v=R.v,u=R.u,m=R.mode;
 if(R.flQ&&R.flQ.length&&R.t>=R.flQ[0].t)flash(R.flQ.shift().s);
 if(m==='drive'&&R.entered){R.mode=m='turn';mk()}      // 一直没按停车、直接滑进路口转了弯：转完照常加速到 60，开完结束（没有停车＝严重错误）
 if(m==='drive'){const vt=vDrive(u);v=v>vt?Math.max(vt,v-4*dt):Math.min(vt,v+2*dt)}    // 不停车的话会慢慢滑过停车线
 else if(m==='creep'){R.crept=true;v=Math.min(1.3,v+1.5*dt)}      /* 前移不设界限：玩家自己决定挪到哪里、什么时候走 */
 else if(m==='stop'){const dS=R.stopT-u;if(dS>.05)v=Math.min(v,Math.sqrt(2*R.stopA*dS));else v=0}
  else if(m==='turn'){const fz0=front(u)[1],cr=fz0<-13&&!R.goN;const vt=cr?1.3:4.2+2.8*ss(ce-6,ce+14,u)+9.7*ss(ce+6,ce+70,u);      /* 转完弯后正常加速到 60 左右（G2、G 都是） */v=Math.min(vt,v+(cr?1.5:2.2)*dt)}      // 车头进横向道路之前慢慢往前挪（creep），随时可以按停车
 if(v<.05&&m==='stop'){v=0;R.stT+=dt;if(R.stopAt==null||R.stT<dt*1.5)R.stopAt=R.t;if(!R.full&&front(u)[1]<-11.5){R.full=true;R.fullT=R.t;const fz=front(u)[1];if(fz>=-15.1)ev('stopXw');else if(fz>-17)ev('stopOver')}}      // 第一次完全停车：停在哪里都算停了，但停过线、停在人行横道上要扣分else R.stT=0;      // 车头在停车线后完全停住
 u+=v*dt;R.v=v;R.u=u;
 const a=myPath(u),f=front(u);
 dlStep(dt,a,f);
 // 没有完全停车就过了停车线
 if(!R.full&&!R.ns&&R.tG==null&&f[1]>-11.5){R.ns=true;ev('noStop')}
 if(R.s4rel&&!R.s4go&&R.t>=R.s4rel){R.s4go=true;setHeads(CHEADS,'g');setPedSig('X','walk');R.TR.list.forEach(c=>c.stop=false)}      // 右边的左转车转完，横向直行变绿灯
 if(GSTD()&&!R.gA&&(R.full||f[1]>-11.5)){R.gA=true;if(R.lastMir==null)ev('gMirA');if(R.lastLook==null)ev('gBlindA')}      // G 牌：接近路口（到第一次停稳为止）要看过镜子、看过盲点（两个分开的扣分项）
 if(GSTD()&&u<ce){if(v<.05){if(R.wS==null){R.wS=R.t;R.wOb=false}if(R.lookT>=0||R.scT>=0)R.wOb=true}else if(v>.3&&R.wS!=null){if(R.t-R.wS>2&&!R.wOb)ev('gWait');R.wS=null}}      // G 牌：停车等候超过 2 秒，起步前这段时间里要有观察
 gUI();if(GSTD()&&u>ce&&!R.mcJ&&!R.crash&&(v>=15||u>=UEND)){R.mcJ=true;if(R.lastMirC==null)ev('gMirC')}      // G 牌：转完弯后、加速到车流速度之前要看一眼中镜      // 一直没停就开进了横向道路
 // 停在人行横道上
 // 开始转弯（车头进入横向道路）：检查观察和让行
 if(!R.entered&&f[1]>-9.5){R.entered=true;
  if(R.tG==null&&R.goOK?false:lConf())ev('yieldL');      // 车头进横向道路时，对面左转车还在路口里、没转过你要进的地方，才算抢；它已经转过去了（哪怕你在它转的时候就起步了），不算      // 车头进入横向道路的这一刻，对面左转车正在转或马上开出来：没有让行（车头进横向道路之前停下都算让行）
  if(!(R.lastScan!=null&&R.lastScan>=(R.fullT==null?0:R.fullT)))ev('noScan');
  else if(R.full&&R.tG==null&&!R.scanClear)ev('noCreep');      // 观察时视线真的被挡、看不到左边远处，才算没有挪出来看      // 车头要挪进人行横道约 1 米，才看得清 SUV 后面的远处      // 看过左边，但只是在 SUV 后面看的，没有挪出来看
}
 // G 标准：车头进入右侧人行横道之前，做过右后观察就算有效（真有行人还来得及停）
 if(!R.rrc&&f[0]>=11.5&&f[1]>-12&&R.tG!=null){R.rrc=true;if(!(R.lastLook!=null&&R.lastLook>=R.tG)&&!R.ev.some(e=>e.key==='noLook2'))ev('noLastLook')}      // 绿灯后右转：和绿灯右转一样，进右侧人行横道前要最后看一次右后方
 if(STD==='g'&&!R.rrc&&f[0]>=11.5&&f[1]>-12){R.rrc=true;if(!(R.lastLook!=null&&R.lastLook>=(R.fullT==null?0:R.fullT)))ev('noRR')}
 if(R.entered&&a[0]<14&&v>.3){
  R.TR.list.forEach(s=>{const tArr=(a[0]-s.x)/Math.max(1,s.cv);if(s.x<a[0]+1&&(s.x>-14||tArr<3.2))ev('yieldX')});      // 横向车还没开过你的位置，并且已经在路口里或 3 秒内就到
  R.peds.forEach(p=>{if(p.hit)return;const c=pedPos(p,R.t);if(p.bike){if(Math.abs(c[1]+8.75)<.5&&c[0]>a[0]-14&&c[0]<a[0]+1.5)ev('yieldK')}})}
 // 行人：在你车头前的人行横道上、离你的路线很近时你还在动
 if(v>.3&&f[1]>-15.05)R.peds.forEach(p=>{if(p.bike||p.hit||p.k==='A')return;const c=pedPos(p,R.t);if(c[1]>-15&&c[1]<-11.5&&Math.abs(c[0])<10.5&&Math.abs(c[0]-f[0])<3.2)ev('yieldP')});
 // 本方绿灯后：和绿灯右转同一套判定——车身压到右侧人行横道时，人行横道上有行人就是没有让行；停在人行横道后面等不算
 if(GR.inBand(a))R.peds.forEach(p=>{if(p.k!=='A'||p.hit||!(p.dd!=null||pedSeg(p,R.t).v>0))return;if(GR.zone(pedPos(p,R.t)[1],p.side)===2)ev(p.side==='far'?'pedA':'pedB')});
 if(m==='stop'&&v<.05&&R.hitT==null&&!R.crash&&!R.crept&&GR.onE(a))ev('xwalk');      /* 红灯时自己前移出来观察、停在人行横道上不扣 */      // 停车时车身压在右侧人行横道上
 // 撞到行人或自行车：倒地，急停
 R.peds.forEach(p=>{if(p.hit)return;const c=pedPos(p,R.t),dx=c[0]-a[0],dz=c[1]-a[1],fw=dx*Math.sin(a[2])+dz*Math.cos(a[2]),lat=dx*Math.cos(a[2])-dz*Math.sin(a[2]);
  if(Math.abs(fw)<2.45&&Math.abs(lat)<1.05&&v>.4){p.hit=true;p.dd=pedD(p,R.t);p.sg=[{t:0,v:0}];ev(p.bike?'hitB':'hitP');R.mode=m='stop';R.stopA=7;R.stopT=u+v*v/14;R.hitT=R.t;mk()}});
 if(R.hitT!=null&&R.t-R.hitT>3){finish();return}
 if(R.crash&&R.t-R.crash.t>3){finish();return}
 // 行人遇到挡在人行横道上的车，会停下等
 R.peds.forEach(p=>{if(p.bike||p.hit)return;const n=p.path(p.off+pedD(p,R.t)+1.6),dx=n[0]-a[0],dz=n[1]-a[1],blk=Math.abs(dx*Math.sin(a[2])+dz*Math.cos(a[2]))<2.6&&Math.abs(dx*Math.cos(a[2])-dz*Math.sin(a[2]))<1.3;
  if(p.k==='A'){if(p.dd==null&&!(pedSeg(p,R.t).v>0&&blk))return;if(p.dd==null){p.dd=pedD(p,R.t);p.wv=pedSeg(p,R.t).v}
   if(p.det){const D=p.det,z=p.path(p.off+p.dd)[1],uu=(z-D.zs)/(2*(D.zc-D.zs));p.dd+=p.wv*dt;if(uu>=1){p.ox=0;p.det=null}else p.ox=D.A*(.5-.5*Math.cos(2*Math.PI*Math.max(0,uu)));return}      // 绕着你的车走一个弧线
   if(blk&&!p.free){p.bt=(p.bt||0)+dt;      // 你的车停在人行横道上挡住了他：先等一会儿，再绕过去
    if(p.bt>1.6){const z0=p.path(p.off+p.dd)[1],dir=Math.sign(p.path(p.off+p.dd+1)[1]-z0)||1;let zc=a[1];if((zc-z0)*dir<1.5)zc=z0+1.5*dir;
     const px=p.path(p.off+p.dd)[0],A1=Math.max(1.2,f[0]+1.3-px),A2=a[0]-2.35*Math.sin(a[2])-1.3-px;p.det={zs:z0,zc,A:Math.abs(A1)<=Math.abs(A2)?A1:A2};p.free=true}}
   else p.dd+=p.wv*dt;return}      // 你挡在它前面：停下等你过去
  if(blk&&!(f[1]>=-15))blk=false;      // 车头没进人行横道：行人从车头前走过，不算挡住
  if(blk&&!p.det){p.bt=(p.bt||0)+dt;if(p.bt>.8&&!R.ev.some(e=>e.key==='blockP')){R.ev=R.ev.filter(e=>e.key!=='stopXw');ev('blockP')}if(p.bt>1.6)p.det=true}      /* 只有真的挡住了过街的行人才算错；没人过街时停在人行横道上观察没问题 */if(p.det){const fz=f[1]+1.4,cz=p.path(p.off+pedD(p,R.t))[1];p.oz=(p.oz||0)+Math.max(-dt,Math.min(dt,(Math.abs(n[0]-f[0])<4?fz-cz:0)-(p.oz||0)))}   // 等一会儿，再从车头前绕过去
  if((blk&&!p.det)||p.dd!=null){if(p.dd==null)p.dd=pedD(p,R.t);p.wv=p.wv||p.sg[0].v;p.dd+=(blk&&!p.det?0:p.wv)*dt}});
 // 横向车：按时间表开，前面有车或你的车挡在车道上就减速
 R.TR.list.forEach(s=>{if(s.crash){s.cv=0;return}let vt=s.v;R.TR.list.forEach(o=>{if(o!==s&&o.lane===s.lane&&o.x>s.x&&o.x-s.x<45)vt=Math.min(vt,Math.max(0,o.cv+(o.x-s.x-4.6-Math.max(2.4,FGAP(o.cv)))*1.2))});      /* 跟前车：看得远一点（45 米），按前车的速度跟 */
  if(s.stop)vt=Math.min(vt,Math.sqrt(7*Math.max(0,-19.6-s.x)));      // 横向黄灯、红灯：停在停车线后
  const g=a[0]-s.x;if(Math.abs(a[1]-s.lane)<2.6&&g>0&&g<45){if(s.seeT==null)s.seeT=R.t;if(R.t-s.seeT>.7)vt=Math.min(vt,Math.max(0,(g-6)*1.3));if(g<22&&!R.honked){R.honked=true;honk()}}      /* 你开进它的车道：司机约 0.7 秒后才踩刹车，太近就会撞上 */
  s.cv=s.cv>vt?Math.max(vt,s.cv-7*dt):Math.min(vt,s.cv+2.5*dt);s.x+=s.cv*dt;
  R.TR.list.forEach(o=>{if(o!==s&&o.lane===s.lane&&o.x>s.x-.01&&o.x-s.x<5.6){s.x=o.x-5.6;s.cv=Math.min(s.cv,o.cv)}})});      /* 无论如何不会开进前车里 */
 bgFlows.forEach(f=>{let vb=f.crash?0:f.v;const x=f.p(f.off)[0];
  if(R.cyc&&R.cy.ph>=3){if(f.go===undefined)f.go=x<31;if(f.lx!=null&&x>f.lx+50)f.go=false;      // 黄灯时已经很近的车开过去；其他的停在对面停车线后排队
   if(!f.go){const q=bgFlows.filter(g=>g.go===false).map(g=>g.p(g.off)[0]).sort((a,b)=>a-b),i=q.indexOf(x);vb=Math.min(vb,Math.sqrt(7*Math.max(0,x-(19.6+Math.max(0,i)*6.9))))}}
  f.lx=x;f.off+=vb*dt});
 if(R.cyc)cycle(dt);
 // 转向灯检查
 if(!R.sigChk&&f[1]>-17){R.sigChk=true;if(!R.sig)ev('sig');else if(R.sigU>uS-12)ev('sig','sigL')}
 if(R.sig&&u>ce+2){R.sig=false;$('sg').style.display='none';mk()}
 // 观察路口：已经停在线前，左-右-左里重点看左边（看久一点）
 if(R.scT>=0){R.scT+=dt*LOOKK*SCANK;const sT=R.scT;
  const ex=a[0]-.38,ez=a[1]-.2,see=(x,z)=>R.tG!=null||R.suvGone||!hitBox(ex,ez,x,z,1.7,3.8,-21.7,-16.4);
  if(R.scQ){      // 从驾驶座看出去，视线有没有被左边的 SUV 挡住
   if(R.scRel==null&&!R.scHold&&sT>.8)R.scRel=sT;      /* 离路口近：点一下看一眼左边就转回；按住就一直看左边，松开转回 */const tg=R.scRel==null?-1.35:0,ok=SACC(R,tg,dt);if(R.scRel!=null&&ok){R.scT=-1;R.scRel=null;R.yaw=0;R.sac=null}}
  else{const tg=sT<.75?-1.1:sT<1.5?.9:sT<2.2?-1.1:0,ok=SACC(R,tg,dt);if(sT>2.2&&ok){R.scT=-1;R.yaw=0;R.sac=null}}      /* 左-右-左：跳过去、定住（不缩头） */
  if(sT>.3&&R.scT>=0){R.lastScan=R.t;R.scanFront=Math.max(R.scanFront==null?-99:R.scanFront,f[1]);if(see(-40,-2.75)&&see(-40,-6.25))R.scanClear=true}}
 // 右后观察：中镜→右镜→右后盲区
 if(R.lookT>=0){R.lookT+=dt*1.4*LOOKK*(R.lookT<1?MSLOW:1);if(R.mHold&&!R.lkQ){if(R.lkK==='mir'&&R.lookT>.95)R.lookT=.95;if(R.lkK==='mirC'&&R.lookT>.45)R.lookT=.45}      /* 按住“中、侧镜”：头停在中镜和右镜之间，两面都看得到 */const lt=R.lookT,k9=Math.min(1,dt*12);
  const K=R.lkK,E=K==='mirC'?.5:K==='mir'?1:0;
  if(K==='mir'&&lt>=.5&&!GSTD()&&!R.mirLk){R.mirLk=true;R.lastLook=R.t}      /* G2：看镜子也算做过右后观察（G2 不分镜子和盲点） */
  if(E&&lt>=E&&K==='mir'&&R.lkQ==='bs'){R.lkK='bs';R.lkQ=null;mk()}      // 镜子看完、排着盲点：不转回来，接着多转一点看盲点
  else if(E&&lt>=E){R.yaw+=(0-R.yaw)*k9;R.pit+=(0-R.pit)*k9;if(lt-E>.35)endLook()}      // 只看镜子：看完转回正前方
  else if(lt<.5){R.yaw+=(MYAW-R.yaw)*k9;R.pit+=(MPIT-R.pit)*k9}else if(lt<1){const hm=R.mHold&&lt>=.9;R.yaw+=((hm?(MRYAW+MYAW)/2:MRYAW)-R.yaw)*k9;R.pit+=((hm?(MRPIT+MPIT)/2:MRPIT)-R.pit)*k9}
  else{R.lastLook=R.t;R.pit+=(0-R.pit)*k9;      // 盲点：转到约 129°，按住就一直看着
   if(R.lkHold&&lt>1.9)R.lookT=1.9;
   if(lt>=2&&(R.lkQ==='mir'||R.lkQ==='mirC'))startLook(R.lkQ);      // 盲点看完、排着镜子：直接转到中镜、右镜
   else if(lt<2){R.yaw+=(2.25-R.yaw)*Math.min(1,dt*12)}else{R.yaw+=(0-R.yaw)*Math.min(1,dt*14);if(lt>2.5)endLook()}}}
 // 和其他车相撞：两车都停下，被撞的车被撞歪，路考结束
 if(!R.crash){const me=[a[0],a[1],a[2],2.3,.95],O=[];
  R.TR.list.forEach(s=>O.push([[s.x,s.lane,Math.PI/2,2.3,.95],s]));bgFlows.forEach(f=>{const q=f.p(f.off);O.push([[q[0],q[1],q[2],2.3,.95],f])});
  if(R.cyc){R.cy.LT.forEach(L=>{if(!L.gone){const q=LTP(L.u);O.push([[q[0],q[1],q[2],2.3,.95],L])}});R.cy.OL.forEach(L=>{if(!L.gone){const q=OLP(L.u);O.push([[q[0],q[1],q[2],2.4,1.05],L])}});R.cy.MOV.forEach(m=>O.push([[m.x,m.z,m.h,2.4,1.05],m]))}
  const H=O.find(o=>obbHit(me,o[0]));
  if(H){const o=H[1],b=H[0],side=Math.sign((a[0]-b[0])*Math.cos(b[2])-(a[1]-b[1])*Math.sin(b[2]))||1;o.crash=true;o.spin0=R.t;o.spinD=-side*(.25+Math.min(.25,(o.cv||o.v||0)*.02));o.spin=0;
   R.crash={t:R.t,o,v0:v};R.v=0;R.mode='stop';R.stopT=R.u;R.stopA=7;mk();crashSnd();
   CTIP(TT(TXT.crash[0]),R.TR.list.includes(o)?'红灯右转路权最低，请确认左侧空档再走':bgFlows.includes(o)?'红灯右转路权最低，请让行横向车':(R.cy&&R.cy.LT.includes(o))?'对面左转车也可能转进来，请确认安全':null);ev('crash')}}      /* 按撞上的是谁给教练提示 */
 if(R.crash){const o=R.crash.o;o.spin=o.spinD*Math.min(1,(R.t-o.spin0)/.35)}      // 被撞的车 0.35 秒内被撞歪
 // 后车跟着你
 {const fo=R.fol;const gap=u-fo.u-4.6;let vt=Math.max(0,Math.min(R.v+3,2.2*(gap-2.5)));if(myPath(fo.u)[1]>-19.6)vt=Math.min(vt,Math.sqrt(2*4*Math.max(0,uS-fo.u)));fo.v=fo.v>vt?Math.max(vt,fo.v-6*dt):Math.min(vt,fo.v+3*dt);fo.u=Math.min(fo.u+fo.v*dt,u-4.6)}
 if(u>=UEND||R.t>90+R.lead)finish()}
// ---------- 变灯：横向黄灯 → 横向红灯（全红 2 秒）→ 两个方向左转箭头 → 箭头变黄 → 本方直行绿灯 ----------
// 停稳以后：没有明显车流、行人、左转车，还一直不走——后车按喇叭，判延误交通（简单、困难、G2、G 都一样）；再不走，过一会儿再按一次
function rrClear(a){const t=R.t;
 if(R.TR.list.some(s=>s.x<a[0]+1&&(s.x>-14||(a[0]-s.x)/Math.max(1,s.cv||s.v||1)<5)))return false;      // 横向车在路口里或 5 秒内就到
 if(R.peds.some(p=>{if(p.hit)return false;const c=pedPos(p,t),mv=pedSeg(p,t).v>0;
  if(p.bike)return Math.abs(c[1]+8.75)<1&&c[0]>a[0]-35&&c[0]<a[0]+2;
  if(p.k==='A')return mv&&c[1]>-11.5&&c[1]<9.6;
  if(!(c[1]>-17&&c[1]<-9))return false;const n=pedPos(p,t+.5),vx=n[0]-c[0];      // 人行横道上：在你车头前到右转路线这一段，或正朝这一段走过来；已经走远（往左走开）的不算
  return (c[0]>-4&&c[0]<12.5)||(c[0]<=-4&&c[0]>-9&&vx>.05)||(c[0]>=12.5&&c[0]<17&&vx<-.05)}))return false;      // 人行横道上、正要走上来的行人，骑过来的自行车
 if(lConf())return false;return true}
function dlStep(dt,a,f){if(!R.full||R.entered||R.v>.05||R.mode!=='stop'||R.over){R.dlT=0;return}
 if(!rrClear(a)){if(!R.dlN)R.dlT=0;return}
 R.dlT=(R.dlT||0)+dt;const see=R.scanClear||R.tG!=null,T0=see?3:6;      // 视线被挡、还没挪出来看：多给几秒
 if(!R.dlN&&R.dlT>T0){R.dlN=1;honk();ev('delay')}else if(R.dlN===1&&R.dlT>T0+6){R.dlN=2;honk()}}
function cycle(dt){const C=R.cy,t=R.t;
 if(C.ph===0&&t>=C.Tc-5){C.ph=1;setPedSig('X','flash')}      // 行人灯先闪，再变红手，然后横向才变黄
 if(C.ph===1&&t>=C.Tc-3){C.ph=2;setPedSig('X','hand')}
 if(C.ph===2&&t>=C.Tc){C.ph=3;setHeads(CHEADS,'y');R.TR.list.forEach(s=>{if(!s.run&&s.x<-18)s.stop=true});banner('横向黄灯','#ffc21a')}
 if(C.ph===3&&t>=C.Tc+2){C.ph=4;setHeads(CHEADS,'r');banner('四面红灯','#ff5a5a')}
 const both=C.kind==='both',onc=a=>C.MOV.push({o:OC[a[0]],x:-6.25,z:OCP[a[0]][1],h:Math.PI,t0:t+a[1],v:0});
 if(C.ph===4&&t>=C.Tc+4){C.ph=5;C.tA=t;C.LT.forEach((L,i)=>L.rel=t+.8+i*.9+(i>=C.slowK?C.slowD:0));
  if(both){setArrow('g');C.OL.forEach((L,i)=>L.rel=t+.8+i*.9);banner('红灯 + 左转箭头','#2ee66b')}      // 两个方向同时左转
  else{setHeads(dirHeads(OPP),'g');setArrow('g',OPP);[[1,1],[2,2.2]].forEach(onc);banner('本方红灯','#ff5a5a')}}      // 对面已经是绿灯 + 左转箭头（你看不到），这里只说你看到的      // 只有对面放行：你这边灯不变，只看得到对面左转车开始转、对面直行车开过来
 if(C.ph===5&&(C.LT.length>=3?(C.LT[2].u>=98.5||t>C.tA+16):t>C.tA+15)){C.ph=6;C.tY=t;setArrow('y',both?null:OPP);if(both){C.LT.forEach(L=>{if(L.u<99.5&&100.4-L.u>=L.v*L.v/7)L.hold=true});banner('左转箭头变黄','#ffc21a')}}      // 3 辆转过去，箭头变黄；后面能停的停下
 if(C.ph===6&&t>=C.tY+1.5){C.ph=7;R.tG=t;setArrow('off');setHeads(HEADS,'g');setPedSig('M','walk');banner('绿灯 · 右转让行人','#2ee66b');
  if(both)[[1,1],[2,2.2]].forEach(onc);else[[SUV,2.75,-19.05,0,1.2],[SUV2,2.75,-26.5,0,2.4]].forEach(a=>C.MOV.push({o:a[0],x:a[1],z:a[2],h:a[3],t0:t+a[4],v:0}));
  R.peds.forEach(p=>{if(p.k==='A')p.sg.push({t:t+.7+Math.random()*.8+(p.late?1.5:0),v:1.25+Math.random()*.3})})}
 // 绿灯后还在线后等的左转车：让你先转（你有优先权）；你一直不走，它等一会儿再走
 // 圆灯绿灯：右转比对面左转优先。你在等行人时左转车也等；你转完了它才走；没有行人、你又一直不走（约 5 秒），它才先走
 if(C.ph===7){const walk=R.peds.some(p=>{if(p.k!=='A'||p.hit)return false;const c=pedPos(p,t);return pedSeg(p,t).v>0&&c[1]>-11.5&&c[1]<9.6});
  C.idle=(R.v<.05&&!walk)?(C.idle||0)+dt:0;C.LT.forEach(L=>{if((L.hold||L.wait)&&(R.u>ce+1||C.idle>5)){L.hold=false;L.wait=false}})}
 C.MOV.forEach(m=>{if(t<m.t0||m.crash){if(m.crash)place(m.o,m.x,m.z,m.h+m.spin);return}let vm=16;const dir=Math.cos(m.h);      /* 前面（路口里）还有没转完的左转车、或者别的车：减速、停下等，不会开进它里面 */
  [...C.LT.filter(L=>!L.gone).map(L=>LTP(L.u)),...C.OL.filter(L=>!L.gone).map(L=>OLP(L.u)),...C.MOV.filter(o=>o!==m&&t>=o.t0).map(o=>[o.x,o.z])].forEach(q=>{if(Math.abs(q[0]-m.x)>2.6)return;const d=(q[1]-m.z)*dir;if(d>0&&d<40)vm=Math.min(vm,Math.sqrt(2*5*Math.max(0,d-6.5)))});
  m.v=m.v>vm?Math.max(vm,m.v-8*dt):Math.min(vm,m.v+2.5*dt);m.z+=Math.cos(m.h)*m.v*dt;m.o.visible=Math.abs(m.z)<330;place(m.o,m.x,m.z,m.h)});
 C.LT.forEach((L,i)=>{if(L.gone)return;if(L.crash){L.v=0;return}const ah=C.LT[i-1];let vt=L.u<104?9:L.u<LTU1?7:11;
  if(L.rel==null||t<L.rel)vt=0;
  if(L.hold||(R.v>.3&&R.mode==='turn'&&R.u<ce+3&&L.u<101.5&&(C.ph>=7?(R.entered||R.goN):R.goOK&&C.ph>=4)))      /* 只在你正在开出来转弯时让你；你停着不动它们就走 */vt=Math.min(vt,Math.sqrt(7*Math.max(0,100.4-L.u)));      // 停在停车线后（黄箭头停车，或让已经在转的你）
  if(L.wait)vt=Math.min(vt,Math.sqrt(7*Math.max(0,111-L.u)));      // lead：第 4 辆开进路口里等，本方变绿灯后它的路权低于你和直行车
  if(L.u<LTX&&R.peds.some(p=>{if(p.k!=='A')return false;const c=pedPos(p,t);return c[1]>-6.5&&c[1]<3.5}))vt=Math.min(vt,Math.sqrt(7*Math.max(0,LTX-L.u)));   // 让人行横道上的行人
  if(ah&&!ah.gone)vt=Math.min(vt,Math.max(0,1.5*(ah.u-L.u-6.6)));
  L.v=L.v>vt?Math.max(vt,L.v-6*dt):Math.min(vt,L.v+2.5*dt);L.u+=L.v*dt;if(L.u>240){L.gone=true;L.c.visible=false}});
 C.OL.forEach((L,i)=>{if(L.gone)return;if(L.crash){L.v=0;const q=OLP(L.u);place(L.c,q[0],q[1],q[2]+L.spin);return}const ah=C.OL[i-1];let vt=L.u<104?9:L.u<LTU1?7:11;if(L.rel==null||t<L.rel)vt=0;      // 本方左转车（SUV 打头）
  if(ah&&!ah.gone)vt=Math.min(vt,Math.max(0,1.5*(ah.u-L.u-7)));L.v=L.v>vt?Math.max(vt,L.v-6*dt):Math.min(vt,L.v+2.5*dt);L.u+=L.v*dt;
  if(i===0&&L.u>102.5)R.suvGone=true;if(L.u>240){L.gone=true;L.c.visible=false}else{const q=OLP(L.u);place(L.c,q[0],q[1],q[2])}})}
function cardsHtml(list){return'<div class="cards">'+list.map(e=>`<div class="card"><img src="${e.img}"><b>${e.title}${SER.includes(e.tk)?'<span class="tag s">严重</span>':'<span class="tag">扣分项</span>'}</b><span>${e.text}</span></div>`).join('')+'</div>'}
function finish(){R.over=true;R.sig=false;$('sg').style.display='none';mk();const o=$('ov');let h;
 const turned=R.u>=ce;
 if(!R.ev.length)h=turned?'<h2>驾驶总结</h2><div class="st">★★★</div><p>完全停车、看清左边、找到空档再转，红灯右转处理得很好。</p>':'<h2>驾驶总结</h2><p>你一直没有转弯。红灯右转不是必须的，看不清或没有把握时可以等绿灯；但路考时考官通常希望你在安全的空档里完成右转。</p>';
 else h='<h2>驾驶总结</h2><p>这一趟有 '+R.ev.length+' 处需要注意：</p>'+cardsHtml(R.ev);
 if(window.SITUI&&SITUI.cur!=null&&R.hard!==false&&(R.sit!=null||SITUI.cur==='mix')&&!window.MOCK){SITUI.mark(SITUI.cur);h+=`<p style="color:#666;font-size:13px">${SITUI.curLine()}</p>`;SITUI.refresh()}
 o.innerHTML=`<div class="pn">${h}<br><button id="again">再来一次</button> <button id="home" style="background:#6b7280">返回选择</button></div>`;o.style.display='flex';
 $('again').onclick=()=>{o.style.display='none';newRun(true);playing=true};$('home').onclick=()=>{o.innerHTML=HOME;o.style.display='flex';bindHome()}}
// ================= 渲染循环 =================
let last=0,fovH=FOVD;
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0),HY=headS(R,dt);last=ts;step(dt);const t=R.t;
 R.TR.list.forEach(s=>{place(s.c,s.x,s.lane,Math.PI/2+(s.spin||0));s.c.visible=s.x>-160&&s.x<160});
 if(R.RL)R.RL.forEach(L=>{const d=86+8*(t-L.ti);L.c.visible=d>0&&d<RLP.len-1;if(d>0){const q=RLP(Math.min(d,RLP.len-1));place(L.c,q[0],q[1],q[2])}});      // 右边横路的左转车
 bgFlows.forEach(f=>{const q=f.p(f.off);place(f.c,q[0],q[1],q[2]+(f.spin||0))});
 R.peds.forEach(p=>{const q=p.path(Math.min(p.off+pedD(p,t),Math.min(p.len,p.path.len)-.06));p.o.visible=true;place(p.o,q[0]+(p.ox||0),q[1]+(p.oz||0),q[2],.1);
  if(p.hit){p.o.rotation.order='YXZ';if(p.bike){p.o.rotation.z=Math.min(1.45,(p.o.rotation.z||0)+.12);p.o.position.y=.15}else{p.o.rotation.x=Math.max(-1.45,(p.o.rotation.x||0)-.12);p.o.position.y=.2}return}
  const sp=p.bike?p.sg[0].v:p.k==='A'?(p.dd!=null&&p.dd===p.ldd?0:pedSeg(p,t).v):(p.sg[0].v||1.3),s=sp?Math.sin(t*(sp*5+2))*(.45+sp*.1):0,u=p.o.userData;p.ldd=p.dd;
  if(p.bike){u.wh.forEach(w=>w.rotation.x=t*sp/.36);u.l.rotation.x=-.3;u.r.rotation.x=-.3}else{u.l.rotation.x=s;u.r.rotation.x=-s;u.al.rotation.x=-s*.8;u.ar.rotation.x=s*.8}});
 pedSigTick(ts);
 if(R.cyc){const b=Math.sin(ts/1000*15)>0;R.cy.LT.forEach(L=>{if(L.gone)return;const q=LTP(L.u);place(L.c,q[0],q[1],q[2]+(L.spin||0));L.c.userData.bl.forEach(m=>m.visible=b&&L.u<LTU1)});      // 左转车打着左转灯，转完才关
  R.cy.OL.forEach(L=>L.c.userData.bl.forEach(m=>m.visible=b&&!L.gone&&L.u<LTU1))}
 if(R.fol){const fq=myPath(R.fol.u);place(R.fol.car,fq[0],fq[1],fq[2])}
 if(R.sig&&playing&&!R.over){const on=Math.sin(ts/1000*9.4)>0;$('sg').style.opacity=on?1:.15;if(on!==loop.sgOn){loop.sgOn=on;tick(on)}}
 const q=myPath(R.u);place(mine,q[0],q[1],q[2]);
 if(view===1){const h=q[2]+HY.y+yawD,L=R.lookT>=0||R.scT>=0?14:10;cam.fov=Math.min(105,2*Math.atan(Math.tan(fovH*Math.PI/360)/cam.aspect)*180/Math.PI);cam.updateProjectionMatrix();R.ln=R.ln||0;{const tg=(R.u>uS-8&&!(R.mode==='turn'&&R.v>.5&&front(R.u)[1]>-14))?1:0;R.ln+=Math.max(-dt*.6,Math.min(dt*1.2,tg-R.ln))}      /* 停在线前、慢慢往前挪的时候头往右偏一点，让左 A 柱让开对面左转车道；开始转弯后慢慢（约 1.7 秒）坐回去，不会一下子缩回去 */
  R.lf=R.lf||0;{const tg=R.scT>=0&&R.yaw<-.5?Math.max(0,Math.min(1,(q[2]-.06)/.18)):0;R.lf+=Math.max(-dt*1.5,Math.min(dt*1.5,tg-R.lf))}      /* 车身已经斜向右了还往左看路口：B 柱会挡住远处，头往前探再往左看（只在这种情况） */
  const lf=R.lf*R.lf*(3-2*R.lf);if(window.PANOSP){PANOSP.rotation.y=.3*lf;if(window.PANOROT)PANOROT.value=.3*lf}      // 车内全景图只是一张图，没有远近，头往前探时把它往后转一点，近处的 B 柱就往后让开
  const lk=R.ln*R.ln*(3-2*R.ln),lx=.38-.06*lk,lz=.16*lf,ox=lx*Math.cos(q[2])-lz*Math.sin(q[2]),oz=lx*Math.sin(q[2])+lz*Math.cos(q[2]),bx0=-q[0]+Math.sin(q[2])*.2,bz0=q[1]-Math.cos(q[2])*.2;const sk=R.crash&&R.t-R.crash.t<.7?(1-(R.t-R.crash.t)/.7)*.12:0;cam.position.set(bx0+ox+(Math.random()-.5)*sk,1.25+(Math.random()-.5)*sk,bz0+oz+(Math.random()-.5)*sk);      // 撞车时镜头晃一下
 cam.lookAt(-q[0]-Math.sin(h)*L+ox,1.25+L*BASEP+HY.p*L,q[1]+Math.cos(h)*L+oz);
  cockpit.visible=true;cockpit.position.set(bx0,1.25,bz0);cockpit.rotation.y=-q[2];
  const dh=normA(q[2]-lastH)/Math.max(dt,.001);lastH=q[2];wheel.rotation.z+=((Math.max(-2.6,Math.min(2.6,dh*2.4)))-wheel.rotation.z)*Math.min(1,dt*10)}
 else{cockpit.visible=false;if(cam.fov!==62){cam.fov=62;cam.updateProjectionMatrix()}cam.position.set(0,64,-9);cam.lookAt(0,0,-1)}      /* 俯视：固定从本方向（南边）往前看，不能转 */
 $('sp').textContent=Math.round(R.v*3.6);if(cluster)cluster(Math.round(R.v*3.6));
 if(view===1&&((loop.fc=(loop.fc||0)+1)&1)===0){const m=MR[(loop.fc>>1)%MR.length],sa=ren.shadowMap.autoUpdate;cockpit.updateMatrixWorld(true);
  m.c.position.copy(cockpit.localToWorld((m.cp||m.pos).clone()));m.c.lookAt(m.c.position.clone().add(m.dir.clone().transformDirection(cockpit.matrixWorld)));
  cockpit.visible=false;ren.shadowMap.autoUpdate=false;const mv=mine.visible;if(m!==MRI)mine.visible=true;ren.setRenderTarget(m.rt);ren.render(scene,m.c);mine.visible=mv;ren.setRenderTarget(null);ren.shadowMap.autoUpdate=sa;cockpit.visible=true}
 ren.render(scene,cam);requestAnimationFrame(loop)}
rs();newRun(false);setView(1);requestAnimationFrame(loop);
const HOME=$('ov').innerHTML;
function bindHome(){document.querySelectorAll('.md').forEach(b=>b.onclick=()=>{STD=b.dataset.std;const r=document.querySelector('input[name=df]:checked');DIFF=r?r.value:'easy';$('ov').style.display='none';newRun(true);playing=true})}
bindHome();
$('hm').onclick=()=>{if(R)R.over=true;playing=false;const o=$('ov');o.innerHTML=HOME;o.style.display='flex';bindHome()};

addEventListener('load',()=>{if(window.SGPAIR)SGPAIR('bs','bt',()=>R.mode==='stop')});      // 停车／行驶合成一个键
