// ============================================================
// green-left.js — 项目：绿灯左转（进入路口等候 → 看对面直行车的空档、右转车、行人、自行车 → 安全再转）
// ============================================================
// 路口：主路有左转专用道（页面里 IXO={ltl:1,hwM:13}）。每段路：驶入一侧左转道紧贴路中线（0–3.5，中心 1.75）、直行道 5.25 和 8.75、自行车道 11.25；隔离带在驶离一侧（0–3.5），正对对面那段路的左转道
// 路线：左转专用道（x=1.75）向北；过了停车线做一个小 S 形（Zig-Zag）向左移到 x=0（左转道左边的黄线上方），车正轮正停在路口里等候；再左转进西边道路的内侧车道（z=2.75）
const cub=(P,t)=>{const u=1-t;return[0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k])};
// Zig-Zag：车头一过停车线就往左打方向、再往右回正，车正轮正停在对面直行车道线（x=-4.5）旁边、不压线；然后顺着自然的弧线左转（不是直角弯）
const SDZ=-3,SDS=-(hwX+7.75)-2.35-.4,XL=1.75,XW=0,SL=-(hwX+7.75),OSZ=-SL+2.35;      // SL：本方停车线（横路加宽后约 -20.75）      // 在左转专用道里靠左（靠隔离带的黄线）开；出白线后 Zig-Zag 向左约 1.5 米（一次调整，不要太多），停在对面待转车的左边（两车错开，对面车不挡你看对面直行车道）；起步时边往前开边左打方向
// 两条路线：S＝出白线后做 Zig-Zag（按“S-停车”）；N＝直着开进路口（按“直行停车”）。停车线以前两条路线完全一样
// 左转路线（参考现实）：先直着开进路口，开始转后打方向盘约 75°（半径约 8 米），然后斜着穿过对面车道，
// 借着中间隔离带末端的弧形尖头斜着进入目标车道（内侧车道 z=5.25），进去以后再慢慢回正（车身在隔离带尖头之后才完全摆正）
const TZ=5.25,TZR=8.75;      // 左转进西边那条路的左车道（z=5.25，紧挨着隔离带）；右车道 z=8.75
const TURN={R:8,L1:2.5,TH:70*Math.PI/180,L3:10,Z0:-10.6,END:-(hwM+13.5),W:1.2};
function turnShape(D,TH){const T=TURN,ds=.05,out=[[0,0]];let x=0,z=0,h=0,n=0;const go=k=>{h+=k*ds;x-=Math.sin(h)*ds;z+=Math.cos(h)*ds;if(++n%8===0)out.push([x,z])};
 const La=T.R*(TH-T.L1/T.R);for(let s=0;s<T.L1;s+=ds)go(s/T.L1/T.R);for(let s=0;s<La;s+=ds)go(1/T.R);for(let s=0;s<T.L1;s+=ds)go((T.L1-s)/T.L1/T.R);
 for(let s=0;s<D;s+=ds)go(0);const dh=Math.PI/2-h,km=2*dh/T.L3;for(let s=0;s<T.L3;s+=ds)go(km*(s<T.L3/2?s/(T.L3/2):(T.L3-s)/(T.L3/2)));out.push([x,z]);return out}
// 开始转弯的位置固定（Z0），斜着进车道后约在 END 摆正；两者之间的斜穿角度按路线自动选（约 65°–80°）
function turnPts(x0){let best=null;for(let d=60;d<=82;d+=.5){const TH=d*Math.PI/180,a=turnShape(0,TH);let D=(TZ-TURN.Z0-a[a.length-1][1])/Math.cos(TH);if(D<0)continue;let b=turnShape(D,TH);D+=(TZ-TURN.Z0-b[b.length-1][1])/Math.cos(TH);b=turnShape(D,TH);const e=Math.abs(x0+b[b.length-1][0]-TURN.END);if(!best||e<best.e)best={e,b}}
 return best.b.map(q=>[x0+q[0],TURN.Z0+q[1]])}
function mkPath(xw,zs){const TR=turnPts(xw),z0=TR[0][1],zW=z0-TURN.W,SP=zs==null?[[XL,SL-2.05],[XL,SL+1.4],[xw,zW-2.2],[xw,zW]]:[[XL,zs],[XL,zs+(zW-zs)*.4],[xw,zW-(zW-zs)*.4],[xw,zW]];      /* zs：已经开进路口后才按 Zig-Zag，从现在的位置斜着挪过去（距离短就挪得少一点） */      // Zig-Zag 做完停在等候点；起步后先直走一小段再转
 const zA=zs==null?SL-2.05:zs,zB=zW-1,xA=zs==null?XL:XL,N=Math.max(2,Math.ceil((zW-zA)/.25)),pre=[[XL,-220],...Array.from({length:N+1},(_,i)=>{const z=zA+(zW-zA)*i/N,k=Math.max(0,Math.min(1,(z-zA)/(zB-zA))),S=k*k*k*(k*(k*6-15)+10);return[xA+(xw-xA)*S,z]})],      /* 标准 Zig-Zag：整辆车平移到左边，最后车身摆正、轮子也摆正（S 曲线两头的方向、弯度都是 0），再直走 1 米到等候点 */pts=[...pre,...TR,[-900,TZ]],p=path(pts);
 let L=0,cs=0,ce=0;for(let i=1;i<pts.length;i++){L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(i===pre.length)cs=L;if(i===pts.length-2)ce=L}
 const at=zz=>{for(let u=0;u<L;u+=.05)if(p(u)[1]>=zz)return u;return L};
 const ZC={};[-1.75,-5.25,-8.75,-11.25].forEach(Ln=>{for(let u=cs;u<L;u+=.05){const q=p(u);if(q[0]<=Ln){ZC[Ln]=q[1];break}}});
 return{pts,len:L,p,cs,ce,uW:at(zW-.05),ZC}}
const PK={S:mkPath(XW),N:mkPath(XL)};
let myPts,myLen,myPath,myPathRaw,cs,ce,UEND,uW,ZC;
// 广告牌原则：任务做完、结束前的 2～3 秒里玩家看得到——换到右车道以后，前方约 120 米右边路边慢慢出现一块，结束时它还在前面
const BBX=-380,BBK=billboard('turn-left');placeBB(BBK,BBX,17.5,-Math.PI/2);
if(typeof ixScenery==='function')ixScenery({hwM,hwX});      /* 路口周边：行道树、围栏后的独立屋、加油站、小商铺 */
const BB1=-210;placeBB(billboard('turn-left/2'),BB1,17.5,-Math.PI/2);      // 转完弯在左车道等后车超过去时，右边路边就能看到
      // 路的远处再一块
[35].forEach(d=>{const g=speedSign(-(d+hwM),hwX+1.7);g.rotation.y=Math.PI})      /* 限速 60：放远一些（不和路口的灯杆、右边车门柱挡在一起），后面再立一块 */      // 左转进去以后约 30 米：限速 60      // 一直立在那里：转完弯就能远远看见，换完线后越来越近，结束时还在前面 40 多米
function usePath(k){const P=PK[k];myPts=P.pts;myLen=P.len;myPathRaw=P.p;myPath=u=>latPath(P.p,u);cs=P.cs;ce=P.ce;uW=P.uW;ZC=P.ZC;UEND=ce+215}      // 转完弯以后再往前开约 190 米：在这一段里要换到右车道      // 转完弯以后再往前开 30 米（经过路边的广告牌）
// 转完弯后换车道：在路线上加一个往右（+z）的横向偏移，按走过的距离平顺地过去
const qn=k=>k*k*k*(10-15*k+6*k*k),qd=k=>30*k*k*(1-k)*(1-k);
var KRS=null;      // 转完弯后换车道的状态（和 R.kr 是同一个；路线函数比 R 先用到）
function latOff(u){const K=KRS;if(!K)return[0,0];if(!K.lc)return[K.off,0];const L=K.lc,k=Math.max(0,Math.min(1,(u-L.u0)/L.len));return[L.a+(L.b-L.a)*qn(k),(L.b-L.a)*qd(k)/L.len]}
function latPath(p,u){const q=p(u);if(!KRS)return q;const o=latOff(u);return[q[0],q[1]+o[0],q[2]+Math.atan(o[1])]}
usePath('N');
const ZC0=PK.S.ZC,AB=4;      // 排车流时间表用的位置
const uAt=zz=>{for(let u=0;u<myLen;u+=.05)if(myPath(u)[1]>=zz)return u;return myLen};
const uS=uAt(SL-2.7),      // 停车线后的停车位置（车头离停车线约 0.6 米）
      uDiv=uAt(SL-2.05),uZZ=uAt(SL-1.0);      // uZZ：到这里之前都还能选 Zig-Zag（前面有车待转、你停得稍微过了停车线一点，只要没到人行横道，也可以）     // 两条路线从这里分开
const front=u=>{const a=myPath(u);return[a[0]+2.35*Math.sin(a[2]),a[1]+2.35*Math.cos(a[2])]};
const OLT=path(myPts.map(p=>[-p[0],-p[1]]));      // （对面车也做 Zig-Zag 时用的路线，现在先不用）
// 对面左转车：不做 Zig-Zag，进路口后把车头歪向它自己的左边等着（车头不进你这边的直行车道）——不对的做法，但生活中很常见
const BKP=path([[-1.75,120],...Array.from({length:41},(_,i)=>cub([[-1.75,15.5],[-1.75,1],[6,-5.25],[26,-5.25]],i/40)),[500,-5.25]]);
// 对面右转车：转进西边道路的外侧车道（z=5.25）
const ORT=path([[-8.75,150],...Array.from({length:31},(_,i)=>cub([[-8.75,33],[-8.75,20],[-(hwM-1),8.75],[-(hwM+10),8.75]],i/30)),[-900,8.75]]);      // 对面外侧直行道右转，转进西边道路的外侧车道
const mine=car(C[0]);
let DIFF='easy',R=null,round=0,playing=false,gt=0,view=1,yawD=0,az=2.4,el=.85,drag=false,lx=0,ly=0,STD='g2',LASTK=null;
const live=[];
// ---------- 困难练习分情况：标题按钮点开下拉菜单切换（模拟考、左转箭头页面不用） ----------
const MKP=/[?&]mock=/.test(typeof location!=='undefined'?location.search:'');
const SITS=[['行人和自行车',{PW:1,BI:1}],['对面右转车',{RT:1}],['对面左转车挡视线',{BK:1,BKS:1}],['你是第二辆',{LC:1}],['黄灯 · 抢黄灯',{Y:1}],['炫光 · 黄灯摩托车',{Y:1,GL:1,MC:1}]];
const SITK='rt_sit_green-left';let SIT=null,CUR=null;      // SIT：玩家指定的（null＝自动选没练过的，'mix'＝综合）；CUR：这一局实际的
const sitDone=()=>{try{return JSON.parse(localStorage.getItem(SITK)||'[]')}catch(e){return[]}};
const sitMark=i=>{try{const d=sitDone();if(!d.includes(i)){d.push(i);localStorage.setItem(SITK,JSON.stringify(d))}}catch(e){}};
function sitPick(){let c;if(SIT!=null)c=SIT;else{const d=sitDone(),O=[...SITS.map((x,i)=>i),'mix'],L=O.filter(i=>!d.includes(i));      /* 随机：没练完时按编号顺序出下一个没打勾的（综合最后）；全练过以后在所有项里真正随机，不连着出同一项 */
 if(L.length)c=L[0];else{let last=null;try{last=JSON.parse(localStorage.getItem(SITK+'_last'))}catch(e){}const P=O.filter(i=>i!==last);c=P[Math.random()*P.length|0]}}
 try{localStorage.setItem(SITK+'_last',JSON.stringify(c))}catch(e){}return c}
const sitOn=()=>!MKP;
function ttlSet(){const t=$('ttl');if(!t)return;const base=TT(AM?'左转箭头':'绿灯左转');
 if(sitOn()){t.textContent=base+'-'+(DIFF!=='hard'?TT('简单'):AM?TT('困难'):CUR==='mix'?SITS.length+1:CUR+1)+(window.LICT?' · '+LICT():'')+' ▾';t.classList.add('dd')}else{t.textContent=base;t.classList.remove('dd')}}
function sitMenu(open){const m=$('sitm');if(!m)return;
 if(!open){m.style.display='none';if(sitMenu.was)playing=true;sitMenu.was=false;return}
 sitMenu.was=playing&&R&&!R.over;playing=false;const d=sitDone();
 const it=(v,label,on)=>`<button data-v="${v}" class="${on?'cur':''}">${label}</button>`;
 const H=DIFF==='hard';if(AM)m.innerHTML=it('easy',TT('简单'),!H)+it('mix',TT('困难'),H);else m.innerHTML=it('easy',TT('简单（没有对面车）'),!H)+`<div class="hd">${TT('困难')} · ${TT('已练')} ${d.length}/${SITS.length+1}</div>`+it('auto',TT('随机'),H&&SIT==null)+SITS.map((x,i)=>it(i,(i+1)+'  '+TT(x[0])+(d.includes(i)?'  ✓':''),H&&SIT===i)).join('')+it('mix',(SITS.length+1)+'  '+TT('综合（多种叠加）')+(d.includes('mix')?'  ✓':''),H&&SIT==='mix');
 m.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();const v=b.dataset.v;if(v==='easy'){DIFF='easy';SIT=null}else{DIFF='hard';SIT=v==='auto'?null:v==='mix'?'mix':+v}LASTK=null;sitMenu.was=false;m.style.display='none';$('ov').style.display='none';newRun(true);playing=true});
 m.style.display='block'}
const pedD=(p,t)=>{if(p.dd!=null)return p.dd;let d=0;const g=p.sg;for(let i=0;i<g.length;i++){const a=g[i].t,b=i+1<g.length?g[i+1].t:1e9;if(t<=a)break;d+=g[i].v*(Math.min(t,b)-a)}return d};
const pedSeg=(p,t)=>{let c=p.sg[0];for(const g of p.sg)if(t>=g.t)c=g;return c};
const pedPos=(p,t)=>{const q=p.path(Math.min(p.off+pedD(p,t),Math.min(p.len,p.path.len)-.06));return[q[0]+(p.ox||0),q[1]+(p.oz||0),q[2]]};
// ---------- 对面直行车流（两条车道，向 -z 开）：tc＝车身中心经过你路线的时间 ----------
// sc：这一局的情况。K＝L1 只有车流；RT 右转车；BK 视线被挡；PW 行人；BI 自行车；Y 等候时变黄；Y7 到路口前变黄；LC 你是第二辆
let LEADL=0;      // 现在从更远的地方开过来（多开 40 米）：对面车流、变黄灯、行人等时间都往后推 LEADL 秒
function makeOpp(sc){if(sc.E)return{list:[],G:{s:0,e:1e9,a0:0,a1:0}};const L=[],v0=()=>Math.random()<.12?18.06:16.67,lane=()=>Math.random()<.5?-5.25:-8.75;let t=-1;const push=tt=>L.push({lane:lane(),tc:tt,v:v0()});
 const G={};
 if(sc.LC){G.a0=10+Math.random();G.a1=G.a0+11}      /* 前车大约 7.7 秒开到路口里等候；你开到停车线前（约 10～11 秒）时它找到空档转走：你要先停在停车线后，等它走了再开进路口 */      /* 空档对准你开上来停下的时间，留够前车安全转走的时间 */      /* 你是第二辆：前车在路口里等，等你开上来停下后，用这个空档转走 */
 const skipLC=tt=>sc.LC&&tt>G.a0-.6&&tt<G.a1;
 const sp=()=>sc.LC&&t<G.a1?2.6+Math.random()*2.2:sc.LITE?2.8+Math.random()*2.6:1.3+Math.random()*1.5;      /* LITE：箭头页面困难，对面直行车少一些 */      /* 有前车左转时，它转走之前对面车少、车距大 */
 if(sc.Y){while(t<sc.Ty+16){t+=sp();if(!skipLC(t))push(t)}      // 一直很密，等不到空档
  if(sc.rush){      /* 困难模式：1～2 辆车黄灯时加速抢灯。最后一辆：车头过白线时还是黄灯，车尾过白线时已经红灯 */
   const ln=-5.25,ln2=-5.25,/* 都走内侧车道：外侧车道有右转车减速会挡住 */add=(lane,dz)=>{const v=16.67,tc=sc.Ty+(OSZ+dz-ZC0[lane])/v;for(let i=L.length-1;i>=0;i--)if(L[i].lane===lane&&Math.abs(L[i].tc-tc)<1.3)L.splice(i,1);L.push({lane,tc,v,rush:1})};
   add(ln,34.3+Math.random()*.6);if(sc.rush>1)add(ln2,11+Math.random()*3);L.sort((a,b)=>a.tc-b.tc)}
  if(sc.MC){      /* 最后抢灯的是摩托车：黄灯前跟着车流开（60），灯一变黄它离停车线约 56 米，猛加速到约 80 km/h，车头过停车线前 0.7 秒灯已经变红（闯红灯）。它前后同一车道的车拿掉，免得挡住它 */
   const ln=-5.25,v=16.67,z0=OSZ+56,tc=sc.Ty+(z0-ZC0[ln])/v;
   for(let i=L.length-1;i>=0;i--){const q=L[i];if(q.lane!==ln)continue;const z=ZC0[ln]+q.v*(q.tc-sc.Ty);if(z>OSZ-3&&z<z0+30)L.splice(i,1)}      /* 它这条车道：停车线到它身后 30 米没有别的车（包括抢黄灯的汽车），它是最后一个抢灯的 */
   L.push({lane:ln,tc,v,vmc:22.2,rush:1,mc:1});
   /* 旁边车道（外侧）一辆汽车：比摩托车离路口近、稍慢（约 50）。灯一变黄它离停车线约 16 米，决定停车、用力刹住，灯变红前后刚好停在线前——就在这时摩托车从它后面冲进路口 */
   {const l2=-8.75,v2=13.9,z2=OSZ+16,tc2=sc.Ty+(z2-ZC0[l2])/v2;for(let i=L.length-1;i>=0;i--){const q=L[i];if(q.lane!==l2)continue;const z=ZC0[l2]+q.v*(q.tc-sc.Ty);if(z>OSZ-3&&z<z2+30)L.splice(i,1)}L.push({lane:l2,tc:tc2,v:v2,yst:1})}
   L.sort((a,b)=>a.tc-b.tc)}
  L.forEach(s=>{const z=ZC0[s.lane]+s.v*(s.tc-sc.Ty);if(s.yst)return;if(s.rush||z>0&&z<OSZ+s.v*s.v/9+3)s.run=true});      // 黄灯时离停车线太近、停不下来的车照直开过去（等它们过去才能转）
  return{list:L,G}}
 const G1=sc.LC?G.a1+9+Math.random()*3:17+LEADL+Math.random()*3;      /* 你慢慢溜进路口大约要 15 秒；第二辆：前车走后你还要开进路口 */while(t<G1){t+=sp();if(skipLC(t)){t=G.a1;push(t)}else push(t)}
 t+=3.6+Math.random()*.8;push(t);t+=1.4+Math.random();push(t);      // 一个看起来像空档、其实不够的 4 秒间隔
 const len=(sc.RT||sc.PW||sc.BI)?13+Math.random()*2:8.5+Math.random()*1.5;G.s=t;G.e=t+len;t+=len;push(t);      // 足够的空档（有右转车、行人、自行车时更长）
 while(t<G.e+30){t+=1.4+Math.random()*1.5;push(t)}
 return{list:L,G}}
// ================= 左转箭头（ARROW 页面）=================
// A：本方和对面都是 红灯 + 左转箭头（两边左转车同时转）；B：本方 绿灯 + 左转箭头，对面红灯（看不到它们的灯）
const AM=typeof ARROW!=='undefined'&&!!ARROW,ME=0,OPP=Math.PI,dirHeads=r=>HEADS.filter(l=>Math.abs(l.rot-r)<.01);
const ATG=0,AMZ=-110;      /* AMZ：箭头页面开局车头位置（刚进左转专用道，离停车线约 90 米） */      /* 左转箭头页面：开局就是箭头绿灯，你从刚进左转道的地方开过来 */      /* 左转箭头页面：开局先红灯、大家排队停着，4 秒后才亮箭头（先看清路口、排队情况） */
const ocBlock=q=>!!(R&&R.OC)&&R.OC.some(s=>!s.gone&&Math.abs(s.z-q[1])<6&&obbHit([q[0],q[1],q[2],2.25,.9],[s.lane,s.z,Math.PI,2.25,.9]));      // 这个位置会不会和对面直行车叠在一起
function vLead(P,u){return u<P.cs?Math.min(11,5.5+Math.max(0,P.cs-6-u)*.35):5.5+3*ss(P.ce-6,P.ce+14,u)+8.2*ss(P.ce+8,P.ce+60,u)}      /* 前面的左转车：转完弯后也加速到 60 左右，不挡着你 */
function stepAQ(Ls,t,dt){const P=PK.N;Ls.forEach((L,k)=>{if(L.gone)return;let vt=t<L.rel?0:vLead(P,L.u);const ah=Ls[k-1];if(ah&&!ah.gone)vt=Math.min(vt,Math.max(0,(ah.u-L.u-7)*1.5));
  if(L.hold)vt=Math.min(vt,Math.sqrt(2*3*Math.max(0,L.uH-L.u)));L.v=L.v>vt?Math.max(vt,L.v-4*dt):Math.min(vt,L.v+3*dt);L.u+=L.v*dt;if(ocBlock(P.p(L.u))){L.u-=L.v*dt;L.v=0}if(L.u>P.len-3)L.gone=true})}
function stepOA(Ls,t,dt,us){Ls.forEach((L,k)=>{if(L.gone)return;const q=BKP(L.u);let vt=t<L.rel?0:L.u<us?Math.min(11,7+(us-L.u)*.3):(q[0]<14?7:9);const ah=Ls[k-1];if(ah&&!ah.gone)vt=Math.min(vt,Math.max(0,(ah.u-L.u-7)*1.5));
  if(L.hold)vt=Math.min(vt,Math.sqrt(2*3*Math.max(0,us-.3-L.u)));L.v=L.v>vt?Math.max(vt,L.v-4*dt):Math.min(vt,L.v+3*dt);L.u+=L.v*dt;if(ocBlock(BKP(L.u))){L.u-=L.v*dt;L.v=0}if(q[0]>420)L.gone=true})}
const PN=()=>PK.N,uOfZ=zz=>{const P=PK.N;for(let u=0;u<P.len;u+=.05)if(P.p(u)[1]>=zz)return u;return 0},frontZ=u=>{const q=PK.N.p(u);return q[1]+2.35*Math.cos(q[2])};
function mkAQ(n,rel0){const L=[];for(let k=0;k<n;k++)L.push({u:uOfZ(SL-.6-2.35-k*7.2),v:0,rel:rel0+k*.9});return L}
function newRun(inc){live.forEach(o=>{scene.remove(o);freeObj(o)});live.length=0;if(inc)round++;KRS=null;
 ['bg','bc','bs2','bs','bt'].forEach(id=>{const e=$(id);if(e)e.style.display=''});['bsl','bsr','bob','blc'].forEach(id=>{const e=$(id);if(e)e.style.display='none'});{const g=GSTD();['bmi','bsh'].forEach(id=>{const e=$(id);if(e)e.style.display='none'});['bcL','bcR','bcm'].forEach(id=>{const e=$(id);if(e)e.style.display=g?'':'none'});const e=$('bcR');if(e)e.style.bottom=''}      /* Zig-Zag 放在“行驶”左边，右边一列（中镜、右侧观察、行驶）一直对齐 */      /* G 牌：左边“左侧观察”（左侧、左盲点、左边人行横道），右边“中镜”“右侧观察”（路口右边：意外情况、紧急车辆），一直都在，不用“观察路口”键 */      /* G 牌：左转前也有“中、侧镜”“盲点”两个键（在 Zig-Zag 上面）；G2 左转前不要求 */      // 换右车道的按键先藏起来
 const hard=DIFF==='hard',P=a=>a[Math.random()*a.length|0];
 let sc={};
 CUR=sitOn()&&hard&&!AM?sitPick():null;
 if(hard&&CUR!=null&&CUR!=='mix')sc=Object.assign({},SITS[CUR][1]);      /* 困难练习：这一局只出这一种情况（对面车流、后车照常） */
 else if(hard){sc={BK:1,RT:1,PW:1,BI:Math.random()<.6,Y:Math.random()<.8,LC:Math.random()<.4,BKS:Math.random()<.5};if(sc.Y&&Math.random()<.25){sc.GL=1;sc.MC=1}      /* 约四分之一的黄灯局：傍晚太阳炫光＋最后抢灯的是高速摩托车 */      /* BKS：我们这边直行车一直很密，对面左转车一直走不了，一直挡着你的视线 */      /* 困难模式：约 80% 的局会变黄灯 */}
 else sc={E:1};      /* 简单：对面没有直行车，也没有行人、自行车、右转车，绿灯直接转 */
 if(AM){const A={type:Math.random()<.5?'A':'B',pos:hard?4:(Math.random()<.5?1:2)};sc=hard?{BK:1,RT:1,LITE:1,PL:1}:{};sc.AR=A}      /* 箭头左转不放行人、自行车（绿灯左转里已经练过） */
 if(typeof FORCE!=='undefined'&&FORCE)sc=Object.assign({},FORCE);      // 测试用
 {const VAR=(typeof location!=='undefined'&&new URLSearchParams(location.search).get('var'))||null;      // 模拟考试用：var=green 一直是绿灯（找对面车流的空档），var=amber 等候时变黄灯
  if(!AM&&VAR==='amber'){if(hard)sc.Y=1;else sc={AR:{type:Math.random()<.5?'A':'B',pos:1}};delete sc.Y7}      /* 简单：黄灯那一项换成左转箭头，直接转 */
  if(!AM&&VAR==='green'){delete sc.Y;delete sc.Y7}}
 LEADL=!AM&&!sc.Y7?40/11:0;
 let Tay=null,T0=1e9;      /* 箭头变黄的时刻（第 4 辆车头刚要过停车线）；T0：箭头结束后放行（A：两边圆绿灯；B：对面绿灯） */
 if(sc.AR&&sc.AR.pos===4){const L=mkAQ(3,0);for(let t=0;t<60;t+=1/60){stepAQ(L,t,1/60);if(frontZ(L[2].u)>SL+5){Tay=t;break}}
  if(AM){sc.AR.rel0=.6;Tay+=.6;sc.AR.z0=Math.min(AMZ,SL-32-2.35-11*Tay)}else Tay+=ATG+.6;      /* 箭头页面困难：你开到离停车线约 32 米时，前面第 3 辆车刚进路口、箭头变黄——看得到箭头，其实赶不上，要停在线后（红灯）或开进路口按圆灯左转（绿灯） */
  T0=Tay+(sc.AR.type==='A'?3:1.5)}      /* 困难：你排第 4。前面第 3 辆车开进路口（车头过停车线约 5 米）时箭头变黄；箭头黄灯 1.5 秒；B：箭头一灭对面就变绿起步；A：再全红 1.5 秒后两边圆灯变绿 */      /* 箭头黄灯 1.5 秒；B：箭头一灭对面就变绿起步；A：再全红 1.5 秒后两边圆灯变绿 */
 if(sc.Y){sc.Ty=23+LEADL+Math.random()*3;sc.run=hard||Math.random()<.5;if(hard&&sc.rush==null)sc.rush=Math.random()<.5?2:1}
 if(typeof GLARE!=='undefined'){if(sc.GL){const h0=PK.N.p(0)[2],A=15*Math.PI/180,E=5*Math.PI/180,d=new T.Vector3(Math.sin(h0)*Math.cos(A)+Math.cos(h0)*Math.sin(A),0,Math.cos(h0)*Math.cos(A)-Math.sin(h0)*Math.sin(A)).normalize();      /* 车头方向往司机的左边转 15°（11～12 点钟方向）（镜头朝 +z 时，画面左边是 +x） */d.y=Math.tan(E);GLARE.on(d.normalize())}else GLARE.off()}      /* 炫光：太阳在 11～12 点钟方向（车头往左约 15°），离地平线约 5° */
 const OP=sc.AR&&!Tay?{list:[],G:{s:1e9,e:1e9}}:makeOpp(sc),G=OP.G;
 if(sc.AR&&Tay){OP.list.forEach(s=>s.tc+=T0);G.s+=T0;G.e+=T0}
 const U0=AM&&sc.AR?uOfZ(sc.AR.z0!=null?sc.AR.z0:AMZ):uAt((sc.Y7?-105:sc.AR?(sc.AR.pos===2?-62:-70):-75)-LEADL*11);      /* 箭头左转：开局停在排队的位置上 */
 usePath('N');R={q:[],look:null,t:0,u:U0,v:11,mode:'go',PK:'N',over:false,sc,G,ev:[],light:'g',sig:false,sigChk:false,lookT:-1,scT:-1,yaw:0,pit:0,stT:0,hitT:null,lastScan:null,peds:[],OC:[],SD:[],XQ:[],Tay,T0,arrow:null,honked:false,cmtArm:true,kr:null,look:null,q:[],mT2:null,oT2:{}};
 R.OC=OP.list.map(s=>{const c=s.mc?motorcycle([0x15171b,0xc0161a,0x2e6fd6,0xe9eef2][Math.random()*4|0]):car(C[1+Math.random()*8|0]);live.push(c);return Object.assign(s,{c,z:ZC0[s.lane]+s.v*s.tc,cv:s.v})});
 if(sc.AR){[-5.25,-8.75].forEach(ln=>{for(let k=0;k<3;k++){const c=car(C[1+Math.random()*8|0]);live.push(c);R.OC.push({c,lane:ln,tc:0,v:16.67,z:OSZ+.4+k*7.3,cv:0})}});R.OC.forEach(s=>{if(s.z>OSZ-.5)s.stop=true})}      /* 对面直行车：红灯时在停车线后排队 */
 // 你前面的左转车（你是第二辆）
 if(sc.LC){const c=car(C[[3,5,7][Math.random()*3|0]]);live.push(c);R.LC={c,u:U0+38,v:11,st:'drive',goAt:G.a0+.3}}
 // 对面在路口里等左转的大车（挡住你看对面外侧车道）
 if(sc.BK){const c=car(0xd8d8d0);c.scale.set(1.15,1.7,1.12);live.push(c);let us=0,uw=0;for(let u=0;u<200;u+=.05){const q=BKP(u);if(!us&&q[1]<=OSZ+.3)us=u;if(!uw&&Math.abs(normA(q[2]-Math.PI))>=.55){uw=u;break}}R.BK={c,us,uw,u:sc.AR?us-(sc.AR.type==='A'?3*7.2:0)-.3:us-50,v:sc.AR?0:11,go:false,goAt:sc.Y?sc.Ty+2.8:sc.BKS?1e9:G.s+.6}}      // 对面左转车：从它的左转专用道开过来，也做 Zig-Zag，停在和你对称的位置
 // 我们这个方向的直行车（在你右边的两条直行车道）：对面左转车要等它们有空档才能转
 {const L=[],gap=sc.BKS?()=>1.3+Math.random()*1.3:()=>1.5+Math.random()*3.5,w=R.BK&&!sc.BKS&&!sc.Y?[R.BK.goAt-1.5,R.BK.goAt+7]:null;let t=-9;
  while(t<65){t+=gap();if(w&&t>w[0]&&t<w[1])t=w[1];L.push(t)}
  R.SD=L.map(tc=>{const c=car(C[1+Math.random()*8|0]);live.push(c);const v=Math.random()<.12?18.06:16.67;return{c,lane:Math.random()<.5?5.25:8.75,z:SDZ-16.67*tc,v,cv:16.67}});
  if(sc.AR&&(sc.AR.type==='A'||AM))R.SD.forEach(s=>{if(s.z<SDS-1)s.stop=true})}      /* A：本方圆灯是红灯，我们这边直行车也在停车线后等；箭头左转开局大家都是红灯 */      /* A：本方圆灯是红灯，我们这边直行车也在停车线后等 */
 // 对面右转车：在大空档开始时到达，打右转灯，慢下来转进西边道路
 if(sc.RT){const c=car(C[1+Math.random()*8|0]);live.push(c);c.userData.bl.forEach(m=>m.position.x=-m.position.x);const tA=sc.Y?sc.Ty-5.5-Math.random()*1.5:G.s+(sc.PW?2.2:.6);      /* 右转车在对面直行车、行人刚过完时开到路口：你还得接着让它（以前常常离得很远，不用让） */      /* 黄灯情况：右转车有时刚好赶上黄灯开过去，有时还没到停车线、停下来 */R.RT={c,u:Math.max(0,150-30-16*tA+8),v:16,gone:false,t0:tA-7.5}}      // 大约 tA 时开到停车线附近
 // 行人：西边人行横道（你要转入的那条路），本方绿灯，他们有路权
 if(sc.PW){const n=hard?2:P([1,1,2]);for(let i=0;i<n;i++){const S=Math.random()<.5,x=-16.75+(i?(S?.35:-.35):0),v=1.25+Math.random()*.3,o=ped(PCOL[Math.random()*5|0]);live.push(o);
   const tMeet=(sc.Y?sc.Ty-11:G.s-3.5)+i*1.2+Math.random()*1.5,d0=S?hwX+1.7+2.75:hwX+1.7-2.75,ex=v*tMeet-d0,L=ex>0?Math.min(150,ex+2):0,z0=S?-hwX-1.7:hwX+1.7;      // 大约 tMeet 时走到你的路线（z≈2.75）
   const pts=(L?[[x-L,z0]]:[]).concat(S?[[x,-hwX-1.7],[x,hwX+1.7],[x,150]]:[[x,hwX+1.7],[x,-hwX-1.7],[x,-150]]);      /* 来得早的行人：不在路口角上站着等，而是从西边那条路的人行道远处慢慢走过来，走到角上接着过马路 */
   const pp={k:'W',dir:S?1:-1,o,path:path(pts),len:170+L,sg:[{t:0,v}],off:0};pp.off=Math.max(0,d0+L-v*tMeet);
   if(d0+L-v*tMeet<0){pp.sg=[{t:0,v:0},{t:tMeet-(d0+L)/v,v}]}R.peds.push(pp)}}
 // 箭头页面困难：左后方人行道上的行人，等对面右转车快转完时开始过西边的人行横道（你左转要经过的那条）
 if(sc.PL){const o=ped(PCOL[Math.random()*5|0]);live.push(o);const x=-16.75+(Math.random()-.5)*.5,tA=R.RT?R.RT.t0+7.5:G.s+.4,L=Math.max(12,Math.min(150,1.4*tA)),zs=-hwX-3;      /* 从西边那条路的人行道远处走过来，到路口角上左转走上人行横道 */
  R.peds.push({k:'W',dir:1,o,path:path([[x-L,zs],[x,zs],[x,hwX+1.7],[x,150]]),len:L+200,sg:[{t:0,v:1.4}],off:0,dd:0,wv:1.4,sync:L+3})}
 // 自行车：对面自行车道（x=-8.75）直行过来
 if(sc.BI){const o=cyclist(PCOL[Math.random()*5|0]);live.push(o);const v=5+Math.random(),tMeet=sc.Y?sc.Ty-6:G.s+1+Math.random()*2;
  R.peds.push({k:'K',o,bike:true,path:path([[-11.25,150],[-11.25,-150]]),len:300,sg:[{t:0,v}],off:Math.max(0,150-ZC0[-11.25]-v*tMeet)})}
 // 横向等红灯的车（两边各两条车道）：只有黄灯情况下横向变绿后才开
 [[-1,-5.25],[-1,-8.75],[1,5.25],[1,8.75]].filter(a=>!(DIFF==='hard'&&a[0]>0&&a[1]>8)).forEach((a,i)=>{const c=car(C[[2,4,6,8][i]]);live.push(c);R.XQ.push({c,dir:-a[0],z:a[1],x:a[0]*(hwM+10.1),h:a[0]<0?Math.PI/2:-Math.PI/2,cv:0})});
 {const fc=car(C[Math.random()*9|0]);live.push(fc);R.fol={car:fc,u:R.u-16,v:R.v}}
 setHeads(HEADS,'g');setHeads(CHEADS,'r');setArrow('off');banner('绿灯左转','');setPedSig('M','walk');setPedSig('X','hand');
 if(sc.AR&&AM){R.arrow=null;setArrow('off');setHeads(HEADS,'r');R.light='r';setPedSig('M','hand');      /* 开局红灯，ATG 秒后亮箭头（lights() 里） */
  const A=sc.AR;R.AQ=mkAQ(A.pos-1,A.rel0!=null?A.rel0:ATG+.6);R.AQ.forEach(L=>{L.c=car(C[[3,5,7,2][Math.random()*4|0]]);live.push(L.c)});
  R.OA=[];if(A.type==='A'){const us=R.BK?R.BK.us:(()=>{for(let u=0;u<200;u+=.05)if(BKP(u)[1]<=OSZ+.3)return u})();R.OAus=us;for(let k=0;k<3;k++){const c=car(C[1+Math.random()*8|0]);live.push(c);R.OA.push({c,u:us-.3-k*7.2,v:0,rel:(A.rel0!=null?A.rel0:ATG+.6)+k*.9})}}}
 else if(sc.AR){const A=sc.AR;R.arrow='g';setPedSig('M','hand');
  if(A.type==='A'){setHeads(HEADS,'r');setArrow('g');R.light='r';banner('红灯 + 左转箭头','#2ee66b')}else{setHeads(dirHeads(OPP),'r');setArrow('g',ME);banner('绿灯 + 左转箭头','#2ee66b')}
  R.AQ=mkAQ(A.pos-1,A.pos===5?1:.6);R.AQ.forEach(L=>{L.c=car(C[[3,5,7,2][Math.random()*4|0]]);live.push(L.c)});      /* 你前面排队的左转车 */
  R.OA=[];if(A.type==='A'){const us=R.BK?R.BK.us:(()=>{for(let u=0;u<200;u+=.05)if(BKP(u)[1]<=OSZ+.3)return u})();R.OAus=us;for(let k=0;k<3;k++){const c=car(C[1+Math.random()*8|0]);live.push(c);R.OA.push({c,u:us-.3-k*7.2,v:0,rel:(A.pos===5?1:.6)+k*.9})}}}      /* A：对面左转车也同时转 */
  gt=0;mk();$('sp').textContent='0';ttlSet();ltDot(R.light);if(!MKP){clearTimeout(banner.h);$('bn').style.display='none'}}
function setHeads(L,c){L.forEach(lm=>{for(const k of ["r","y","g"])lm[k].m.material=k===c?lm[k].on:lm[k].off})}
function banner(t,col){const b=$('bn');if(MKP){b.textContent=t;b.style.color=col;return}      /* 模拟考照旧 */
 if(!/^考官/.test(t))return;b.textContent=t;b.style.color=col||'#ffe27a';b.style.display='';clearTimeout(banner.h);banner.h=setTimeout(()=>{b.style.display='none'},7000)}      /* 练习：标题位置不再显示灯色、箭头提示，只在标题下面显示考官指令 7 秒 */
function ltDot(c){const d=$('lt');if(!d)return;const k={g:'#2ee66b',y:'#ffc21a',r:'#ff3b3b'}[c]||'#ff3b3b';d.style.background=k;d.style.boxShadow='0 0 8px '+k}      // 左上角的灯色圆点跟着圆灯变
function setLight(c){R.light=c;ltDot(c);setHeads(HEADS,c);banner({g:'绿灯左转',y:'黄灯！',r:'红灯'}[c],{g:'',y:'#ffc21a',r:'#ff5a5a'}[c])}
function mk(){const K=R.kr,on={sig:!!R.sig,turn:R.mode==='go',stopN:R.mode==='stop',stopS:R.mode==='enter',sigL:K&&K.sig==='L',sigR:K&&K.sig==='R',mir:(R.look&&R.look.k==='M')||R.q.includes('mir'),sho:(R.look&&R.look.k==='O')||R.q.includes('sho'),mirC:(R.look&&R.look.k==='C')||R.q.includes('mirC'),obs:!!K&&(!!R.look||R.q.includes('sho')),lc:K&&(!!K.lc||R.q.includes('lc'))};const lb=(id,c)=>{const b=document.getElementById(id);if(!b)return;const h=c?'取消换线<small>Cancel</small>':R.q.includes('lc')?'换线<small>已按 · 稍等</small>':'换线<small>Go</small>';if(b.innerHTML!==h)b.innerHTML=h};lb('blc',K&&K.lc&&!K.lc.cancel&&!K.lc.cross);document.querySelectorAll('.b').forEach(b=>b.classList.toggle('on',!!on[b.dataset.m]))}
function flash(t){const f=$('fl');f.textContent=t;f.style.opacity=1;clearTimeout(flash.h);flash.h=setTimeout(()=>f.style.opacity=0,1800)}
// ---------- 提示 ----------
const TXT={
 sig:["转弯前没有打左转灯","左转前一定要打左转灯，一般在停车线前约 30 米就打开。"],
 sigL:["左转灯打得太晚","离停车线不到 15 米才打左转灯，后车和对面的车来不及反应。"],
 wheels:["待转时没有车正轮正","在路口里等候左转时，车身要摆正、车轮朝正前方。你停下来时车头已经往左歪了（车轮已经打了方向），如果被后车追尾，会被推进对面的车流。不要提前开始转弯，停在路口里车正轮正地等。"],
 delayE:["延误交通","路口里没有对面直行车、右转车，也没有行人过马路，没有任何需要让行的，应该直接转过去。你停下来超过 3 秒，后车按喇叭了。"],
 noEnter:["延误交通：没有进入路口等候","你是第一辆左转车，绿灯时应该开过停车线，进入路口里等候（车头大约在路口中间前面，车轮朝正前方）。停在停车线后面等，会延误后面的车，也更难找到空档。"],
 enter2:["前车还在路口里等，你也跟着开进了路口","一次只能有一辆左转车在路口里等候。前面已经有车在路口里等左转时，你要停在停车线后面，等它转走了再开进路口。"],
 noScanL:["转弯前没有观察路口（左-右-左）","左转前要按“观察路口”做左-右-左观察——特别是你要转入那条路的人行横道上有没有行人，再确认对面车流的空档。"],
 yieldMC:["炫光下没有看到抢灯的摩托车","灯变红时，对面最后一辆抢灯的摩托车正高速开过来，你就开始转了。傍晚太阳低、正对着你，对面的车不容易看清，摩托车又小又快。灯变黄变红时要等对面车都停下、确认最后一辆抢灯的也过去了再转完；被阳光晃眼时更要放慢、多看一眼（可以放下遮阳板，眯眼看清再走）。"],
 yieldO:["没有让行对面直行车","对面直行车的空档不够你就转了。左转要让对面直行车：两条车道都要看，要等到两条车道都有足够的空档（你能在对面车到达之前完全转过去）再转。"],
 yieldRT:["没有让行对面右转车","对面有车打着右转灯，要转进你要去的同一条路。对面右转车比你优先，要等它转完（或者确认它停下来让行人），两车不要同时转进同一条路。"],
 yieldBk:["没有让行对面直行的自行车","对面自行车道里有自行车直行过来。自行车和对面直行车一样有路权，要等它过去再转。"],
 yieldPL:["有行人还开始转弯","你要转入那条路的人行横道上有行人正在过（或者正要从你这一侧走过来）。左转要先确认能让行人、同时对面直行车有空档，两样都满足才转；有行人就在路口里原地等。"],
 stuckO:["转到一半停下，挡在对面直行车道上","你已经开始转弯，却停在了对面的车道上，挡住了对面直行车，非常危险，也会堵塞交通。开始转之前就要确认行人和对面车流都允许你一次转过去。"],
 stuckRed:["变红后还停在路口里","你已经完全进了路口、在待转位置等候，灯变黄、变红后，对面的车停下来了，你应该在安全时尽快完成左转、清空路口。停在路口里不走，会挡住横向的车。"],
 stopOverL:["停车越过了停车线","黄灯、红灯时要停在停车线后面。稍微过了线、车头还没进人行横道，就停在那里等下一个绿灯（不要倒车），不算严重错误，但要注意提早减速。"],
 stopXwL:["停车压在了人行横道上","黄灯、红灯时车头进了人行横道，会挡住过马路的行人。就停在那里等下一个绿灯（不要倒车），下次要提早减速、停在停车线后面。"],
 yelIn:["黄灯时开进了路口","灯变黄时你离停车线还有足够的距离，能安全停下，就应该停在停车线后面，不要再开进路口。路考中，黄灯时能安全停下却没停，就算闯黄灯，是严重错误（这和有些司机平时的习惯不一样）。"],
 redIn:["闯红灯","红灯时越过了停车线。"],
 yelA:["左转箭头变黄时开进了路口","箭头变黄时你离停车线还有足够的距离，能安全停下。本方圆灯是红灯，箭头一熄灭就不能再左转，应该停在停车线后面，等圆灯变绿再按绿灯左转的方法进路口等候。路考中，箭头变黄时能安全停下却没停，就算闯黄灯，是严重错误（这和有些司机平时的习惯不一样）。"],
 arrowWait:["左转箭头绿灯时停着不走","左转箭头是绿灯，这时左转有保护（对面直行车是红灯），应该跟着前车顺畅地转过去。停着不走会延误后面的车，还可能错过箭头。"],
 crash:["发生碰撞","你的车和其他车辆撞上了。没有让行、抢着转弯，就会造成碰撞，路考立即结束。"],
 hitP:["撞到了行人","你的车撞到了正在过马路的行人。"],
 hitB:["撞到了自行车","你的车撞到了对面骑过来的自行车。"],
 noRight:["左转后一直没有换到右车道","左转要转进最近的左车道；转完以后，在安全时（打右转灯、看后视镜、回头看右边盲点）换到右车道。左边是超车道，右边是行车道，不应长期占据超车道。"],
 lcNoSig:["换车道前没有打右转灯","换到右车道前要先打右转灯，闪几下再换。"],
 lcSigShort:["右转灯刚打就换车道","打了转向灯要先闪一会儿（至少 3 秒），让后面的车看到，再开始换。"],
 lcNoMir:["换车道前没有看后视镜","换车道前要看后视镜，确认后面和右后方的车离得够远。"],
 lcNoSho:["换车道前没有回头看右边盲点","后视镜看不到右后方的盲区：换车道前要回头看一眼右边盲点。"],
 lcUnsafeN:["换线时离右车道的前车太近","右车道上那辆车在你斜前方，离你太近。换过去会紧贴在它车尾后面，它一刹车就会追尾。要等它开远一些、留出安全距离再换。"],
 lcUnsafeB:["右车道的车就在你旁边（盲区里）还换线","换线那一刻，右车道上有车和你并排或在你右后方的盲区里，换过去会撞上它。看后视镜、回头看右边盲点，确认旁边没有车再换。"],
 lcUnsafeR:["右后方的车开过来太近还换线","右车道后面的车比你快、离你太近，你换过去会逼它急刹车。要等它超过去，或者后面有足够空档再换。"],
 lcUnsafeF:["换到右车道前车后面太近","右车道前面的车比你慢、离你太近，换过去你会追到它车尾。要等前面拉开距离再换。"],
 lcUnsafe:["右车道空档不够就换了车道","右后方的车正在开过来（或者就在你旁边的盲区里），你换过去会逼它急刹车，甚至撞上。要等它超过去、右车道有足够空档再换。"],
 lcSigOn:["换完车道后没有关转向灯","换好车道后要关掉转向灯，不然后面的车会以为你还要再换。"]};
const CWS=-(hwX+5.5),CWE=-(hwX+2),CWB=CWE+2.5;      // 你这边人行横道的近边、远边（车头位置）：过了停车线但没进人行横道＝可以停着等；过了人行横道＝已经进了路口
const SER=['arrowWait','delayE','noEnter','lcUnsafe','yieldO','yieldMC','yieldRT','yieldBk','yieldPL','stuckO','stuckRed','redIn','yelIn','yelA','crash','hitP','hitB'];
function snap(){const c=document.createElement('canvas');c.width=280;c.height=200;const x=c.getContext('2d'),X=a=>(a+31)*4.5,Y=a=>(22-a)*4.5;
 x.fillStyle='#7bbf52';x.fillRect(0,0,280,200);x.fillStyle='#6c6c75';x.fillRect(X(-hwM),0,hwM*9,200);x.fillRect(0,Y(hwX),280,hwX*9);
 x.fillStyle='#f3f3f3';for(let i=0;i<2*hwX;i++)x.fillRect(X(-hwM-5.5),Y(-hwX+i+.5),15.75,2.25);for(let i=0;i<2*hwM;i++)x.fillRect(X(-hwM+i),Y(-hwX-2),2.25,15.75);
 x.fillStyle='#9b9da3';x.fillRect(X(0),0,3.5*4.5,Y(hwX+9)-0);x.fillRect(X(-3.5),Y(-hwX-9),3.5*4.5,200);x.fillRect(0,Y(3.5),X(-hwM-9),3.5*4.5);x.fillRect(X(hwM+9),Y(0),280,3.5*4.5)      // 隔离带：各段在驶离一侧
 const cr=(q,col,l,w)=>{x.save();x.translate(X(q[0]),Y(q[1]));x.rotate(q[2]);x.fillStyle=col;x.fillRect(-(w||4.3),-(l||10),2*(w||4.3),2*(l||10));x.restore()};
 R.peds.forEach(p=>{const a=pedPos(p,R.t);x.fillStyle='#ff8a1f';x.beginPath();x.arc(X(a[0]),Y(a[1]),4,0,7);x.fill()});
 R.OC.forEach(s=>{if(!s.gone&&Math.abs(s.z)<45)cr([s.lane,s.z,Math.PI],'#eceff1')});
 if(R.BK){const q=BKP(R.BK.u);cr(q,'#d8d8d0',12,5)}if(R.RT&&!R.RT.gone)cr(ORT(R.RT.u),'#ffd28a');if(R.LC)cr(PK.S.p(R.LC.u),'#9aa4b5');
 cr(myPath(R.u),'#2e6fd6');return c.toDataURL()}
// G 牌标准（单项练习选了“G 牌标准”，或 G 牌模拟考）：左转前也有“中、侧镜”“盲点”两个键，接近、停车等候、转完各有观察要求（docs/G-requirements.md）
const GSTD=()=>{if(window.MOCK)return MOCK.level==='g';if(window.LIC)return LIC==='g';try{const q=new URLSearchParams(location.search).get('lic');if(q)return q==='g';return localStorage.getItem('rt_lic')==='g'}catch(e){return false}};
Object.assign(TXT,{
 gMirA:["接近路口时没有看后视镜","G 牌路考：接近路口准备左转时，要先看中镜（按“中镜”），了解后方的车。这是单独的扣分项。"],
 gBlindA:["接近路口时没有看左盲点","G 牌路考：接近路口准备左转时，除了看中镜，还要转头看左边（按“左侧观察”）：左后盲点、左边人行道上有没有要过街的行人。和后视镜是两个分开的扣分项。"],
 gWait:["停车等待时没有观察","G 牌路考：在路口里停车等候时，不能一直盯着一个地方，要继续观察（按“左侧观察”“中镜”或“右侧观察”），情况随时会变。"],
 gMirC:["转完弯后没有看中镜","G 牌路考：完成转弯、车身回正以后，在加速到车流速度之前要看一眼中镜（按“中、侧镜”），了解后面的车有没有跟上来、距离多远。"]});
function ev(key,tk,o){if(R.ev.some(e=>e.key===key))return;if(!GSTD()&&['noScanL'].includes(tk||key))return;      /* G2：转弯不查观察路口（不扣分就不提示；真有冲突没让，照样判没有让行） */const t=TXT[tk||key];R.ev.push({key,tk:tk||key,title:TT(t[0]),text:t[1]+(o&&o.add?((typeof EN!=='undefined'&&EN===true)?(o.addE||''):o.add):''),img:snap3D(o&&o.focus)||snap()});coachFlash(TT(t[0]))}
// ---------- 冲突判断 ----------
// 你从现在开始一直开，车尾离开某条对面车道要多久
function tClear(L){let u=R.u,v=R.v,t=0;while(t<12){const a=myPath(u);if(a[0]-2.35*Math.sin(a[2])<L-1.9)return t;const vt=vGo(u);v=Math.min(vt,v+2.5*.05);u+=v*.05;t+=.05}return t}
// 对面车开到冲突点要多久：停着或刚起步的车按 2.5 m/s² 加速算（排队的车绿灯起步）
function tReach(d,v0,vm){if(d<=0)return 0;const a=2.5,ta=Math.max(0,(vm-v0)/a),da=v0*ta+.5*a*ta*ta;return d<=da?(-v0+Math.sqrt(v0*v0+2*a*d))/a:ta+(d-da)/vm}
// 摩托车被撞：车倒向一侧，朝你车的行驶方向滑出去，慢慢停下；骑手从车上飞出，朝他自己前进的方向（-z）翻滚着飞出去，落地再滑一段，最后趴在地上
function mcFly(s){const F=s.fly,t=R.t-F.t0,g=s.c,U=g.userData;
 if(!F.init){F.init=1;F.cd=[Math.sin(F.carH),Math.cos(F.carH)];F.bv=Math.max(5,F.carV*1.2+F.v*.25);F.side=Math.random()<.5?1:-1;F.spin=(Math.random()-.5)*1.4;
  g.position.set(F.p0[0],0,F.p0[1]);g.rotation.set(0,Math.PI,0);g.updateMatrixWorld(true);
  const piv=new T.Group();scene.add(piv);live.push(piv);const c=new T.Vector3(0,1.15,-.1).applyMatrix4(g.matrixWorld);piv.position.copy(c);piv.rotation.y=Math.PI;piv.updateMatrixWorld(true);if(U.rider)piv.attach(U.rider);
  F.piv=piv;F.c0=c.clone();F.rv=Math.max(8,F.v*.65);F.vz=3.2;F.tl=(F.vz+Math.sqrt(F.vz*F.vz+4*4.9*(F.c0.y-.25)))/9.8;F.thL=F.tl*5;F.thF=F.thL+((Math.PI/2-F.thL)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)}
 const ab=7,tb=Math.min(t,F.bv/ab),d=F.bv*tb-.5*ab*tb*tb,rk=Math.min(1,t/.45);
 g.rotation.order='YXZ';g.position.set(F.p0[0]+F.cd[0]*d,.24*rk,F.p0[1]+F.cd[1]*d);g.rotation.set(0,Math.PI+F.spin*Math.min(1,t/.9),F.side*Math.PI/2*rk);
 if(U.wh)U.wh.forEach(w=>w.rotation.x+=Math.max(0,F.bv-ab*t)/60/.31);
 const P=F.piv;let dist,y,th;
 if(t<F.tl){dist=F.rv*t;y=F.c0.y+F.vz*t-4.9*t*t;th=t*5}
 else{const ts=t-F.tl,v1=F.rv*.55,dc=6,t2=Math.min(ts,v1/dc);dist=F.rv*F.tl+v1*t2-.5*dc*t2*t2;y=.25;const e=Math.min(1,ts/.7);th=F.thL+(F.thF-F.thL)*(1-(1-e)*(1-e))}
 P.position.set(F.c0.x,y,F.c0.z-dist);P.rotation.set(0,0,0);P.rotation.order='YXZ';P.rotation.y=Math.PI;P.rotation.x=th}
function oppConf(){const tc={};let n=0;
 R.OC.forEach(s=>{if(s.gone||s.stop)return;const zc=ZC[s.lane];if(s.z+2.35<zc-1.3)return;      // 已经开过去了，或者黄灯红灯时正在停车线前停下
  if(tc[s.lane]==null)tc[s.lane]=tClear(s.lane);const d=s.z-2.35-(zc+1.3),tA=tReach(d,s.cv,s.v);if(tA<tc[s.lane]+.8){n++;if(s.mc)R.oppMC=1;if(!R.oppB||tA<R.oppB.tA)R.oppB={s,tA,tc:tc[s.lane],d,v:s.cv==null?s.v:s.cv}}});return n}      /* 记下最危险的那辆（配图、说明里用） */
// 前面那辆左转车起步前：对面直行车（包括抢黄灯的）离冲突点都还有 4.8 秒以上，或者已经停下／开过去了，才走（系统里的车之间不会相撞）
function lcSafe(){return R.OC.every(s=>{if(s.gone||s.crash)return true;const zc=ZC[s.lane];if(s.z+2.35<zc-1.3)return true;if(s.cv!=null&&s.cv<.6&&!s.rush&&s.z-2.35>zc+3)return true;      /* 停着的车（在等灯，或者正在让左转车）：它会一直让 */return (s.z-2.35-(zc+1.3))/Math.max(s.rush?19.5:(s.cv==null?s.v:s.cv),1)>7})}
function sdClear(){return R.SD.every(s=>s.gone||s.z>SDZ+3.5||(s.stop&&s.z<SDS+.5)||(SDZ-3.5-s.z)/Math.max(.5,s.cv)>4.5)}      // 对面左转车穿过我们这边两条直行车道：要有约 4.5 秒的空档
const rtAct=()=>R.RT&&!R.RT.gone&&!R.RT.stop&&ORT(R.RT.u)[0]>-22&&ORT(R.RT.u)[1]<45;
// 你起步左转的那一刻：对面右转车还没开始转（车头还在停车线一带），或者虽然在转、但 2.5 秒内还开不出路口 → 会同时进入同一条路，算没让行
// 它已经在弯道里、马上就开出去了（不会和你同时进入），你动起来不算错
let URT_OUT=0;for(let u=0;u<400;u+=.2){if(ORT(u)[0]<=-(hwM+4)){URT_OUT=u;break}}
const rtGoConf=()=>{if(!rtAct())return false;const T=R.RT,q=ORT(T.u);if(q[1]>20)return true;return (URT_OUT-T.u)/Math.max(T.v,3)>2.5};
function bikeConf(){return R.peds.some(p=>{if(!p.bike||p.hit)return false;const c=pedPos(p,R.t),zc=ZC[-11.25];if(c[1]<zc-1.5)return false;return (c[1]-(zc+1.2))/p.sg[0].v<tClear(-11.25)+.8})}
const walking=p=>p.dd!=null||pedSeg(p,R.t).v>0;
const pedConf=p=>{if(p.bike||p.hit||!walking(p))return false;const c=pedPos(p,R.t);if(c[0]<-(hwM+6.8)||c[0]>-(hwM+.7))return false;if(c[1]>hwX-.2||c[1]<-hwX+.2)return false;return p.dir>0?c[1]<hwX-2.2:c[1]>0};      /* 从你这一侧走过去的行人：离对面人行道不到 2.2 米（快走到了）就不算 */      // 已经走上人行道（路边 z=±9.5）的不算      /* 和绿灯右转一样：从对面（北边）走来的行人过了路中线就可以转；从你这一侧（南边）走过去的行人要走到对面人行道上 */
// ---------- 操作 ----------
function cmd(m){if((m==='mir'||m==='sho'||m==='mirC')&&R)R.hk=m;if(!playing||R.over||R.crash)return;if(R.kr){krCmd(m);return}if(R.u>=ce+1)return;if(m==='look')return;
 if(m==='mir'||m==='sho'||m==='mirC'){R.q=R.q||[];if(R.look||R.q.length){if(R.q.length<2)R.q.push(m);mk();return}R.scT=-1;krAct(m);return}      // 左转前（G 牌）：中镜＋左镜、左盲点
 if(m==='sig'){R.sig=!R.sig;$('sg').style.display=R.sig?'block':'none';if(R.sig){tick(true);if(R.sigU==null)R.sigU=R.u}mk();return}
 if(m==='scan'){R.look=null;R.q=[];R.scT=0;R.scRel=null;yawD=0;R.scQ=R.u>=uS-3;R.scHold=true;return}
 if(m==='scanL'||m==='scanR'){R.scT=0;R.scRel=null;yawD=0;R.scQ=true;R.scSide=m==='scanL'?'L':'R';R.scHold=true;return}      // 路口里等候：左侧观察（人行横道上的行人）、右侧观察（紧急车辆）分开两个键，按住一直看
 // 和绿灯右转一样：不按停车，车就一直开进路口、转弯；玩家决定什么时候停、停在哪里。玩家不能打方向盘，所以 Zig-Zag 单独一个键：出白线前按，系统做 Zig-Zag 并停在等候点
 if(m==='stopN')m='stop';
 if(m==='stopS'){if(R.u<uZZ&&R.mode!=='enter'){usePath('S');R.PK='S';m='enter'}else if(zzLate()){const zc=myPathRaw(R.u)[1],zW=TURN.Z0-TURN.W,xt=XL-Math.max(0,Math.min(XL-XW,(zW-zc)*.45));PK.Z=mkPath(xt,zc);usePath('Z');R.PK='S';m='enter'}else return}
 if(m==='turn')m='go';      // 行驶
 if(m===R.mode)return;
 if(m==='stop'&&R.mode!=='stop'&&R.u<uS-15){R.stopA=3;R.stopT=uS;R.mode='stop';mk();return}      /* 离停车线 15 米以外按停车：照常开过去，到停车线后再停（不在半路停） */
 if(m==='stop'){R.stopA=Math.max(5,Math.min(7,R.v*R.v/8));R.stopT=R.u+R.v*R.v/(2*R.stopA);if(uW!=null&&R.u<uW-.2&&R.stopT>uW&&R.stopT-uW<6){R.stopT=uW;R.stopA=Math.min(8.5,R.v*R.v/(2*Math.max(.3,uW-R.u)))}}      /* 在路口里按停车、本来会停到已经开始转弯的地方：停在等候点（车正轮正），不歪着停 */      // 从现在的位置果断刹车停下（低速时不再往前溜太多）
 R.mode=m;mk()}
function zzLate(){return R&&!R.kr&&R.PK==='N'&&R.u<cs-.5&&R.mode!=='enter'&&myPathRaw(R.u)[1]<=TURN.Z0-TURN.W-.8}      // 已经开进路口（过了 Zig-Zag 的分叉点）但还没开始转：还可以按 Zig-Zag 往左挪一点
function scanOK(){return R.lastScan!=null&&R.lastScan>=(R.lineT==null?R.t:R.lineT)-25}      // 离停车线约 3 米前 15 秒以内（含在路口里等候时）看过路口
function cmdUp(m){if(R&&(m==='mir'||m==='sho'||m==='mirC')&&R.hk===m){R.hk=null;return}if(!/^scan/.test(m)||!R||!R.scHold)return;R.scHold=false}
// 开进路口等候：到停车线前减到很慢，出白线后极慢地溜出去做 Zig-Zag，到等候点停住（约 6 km/h）
// 默认（不按停车）的车速：快到路口时慢下来，顺着弧线转
const vGo=u=>u<uS-20?11:u<cs?Math.max(5.2,11-(u-(uS-20))*.3):5.2+4.3*ss(cs+.4*(ce-cs),ce+6,u)+7.2*ss(ce+6,ce+55,u);      /* 转完弯后加速到约 60 km/h（这条路限速 60） */      // 转弯时约 19 km/h，后半段（斜进目标车道后）边回正边加速
const crawl=(u,uw)=>{uw=uw||uW;      // enter：开到停车线再慢慢溜进路口等候点
 return u<uS?Math.min(11,Math.sqrt(2*2.2*Math.max(0,uS-u))+1.7):u<uw?Math.min(1.7,Math.sqrt(2*1.2*Math.max(0,uw-u))+.05):0};
// ---------- 每一帧 ----------
function step(dt){if(!playing||R.over)return;R.t+=dt;gt=R.t;let v=R.v,u=R.u,m=R.mode;const sc=R.sc;
 lights();
 // 你的车：drive＝开到路口里等候点停住；go＝转弯；stop＝停车
 let vt=11;
 if(m==='enter')vt=crawl(u);
 else if(m==='go')vt=vGo(u);
 if(R.kr)vt=Math.min(vt,krFollow());
 if(R.LC&&m!=='stop'){const g=R.LC.u-u-7;vt=Math.min(vt,Math.max(0,g*1.5));}
 if(R.AQ){stepAQ(R.AQ,R.t,dt);stepOA(R.OA,R.t,dt,R.OAus);if(m!=='stop')R.AQ.forEach(L=>{if(!L.gone&&L.u>u)vt=Math.min(vt,Math.sqrt(L.v*L.v+2*3.5*Math.max(0,L.u-u-7)),Math.max(0,(L.u-u-7)*1.5)+L.v)})}
 /* 你是第二辆：前车在路口里等时不再自动停车，由玩家自己决定停在哪里（正确：白线后） */
 if(m==='stop'){const dS=R.stopT-u;v=dS>.05?Math.min(v,Math.sqrt(2*R.stopA*dS)):0;if(R.LC)v=Math.min(v,Math.max(0,(R.LC.u-u-6.5)*1.5));if(R.AQ)R.AQ.forEach(L=>{if(!L.gone&&L.u>u)v=Math.min(v,Math.max(0,(L.u-u-6.5)*1.5))})}
 else v=v>vt?Math.max(vt,v-4*dt):Math.min(vt,v+2.5*dt);
 if(v<.02)v=0;
 u+=v*dt;R.v=v;R.u=u;
 const a=myPath(u),f=front(u);
 if(v===0&&(m==='enter'&&u>=uW-.3||m==='stop'&&front(u)[1]>SL)&&u<cs&&R.atW==null)R.atW=R.t;      // 停在路口里等候
 // 过停车线：黄灯、红灯
 if(!R.lineX&&f[1]>SL){R.lineX=R.t;if(R.arrow==='g'||(AM&&R.light==='g')){}else if(R.arrow==='y'||R.light==='y'){if(R.arrow==='y'?(R.light!=='g'&&R.yD>R.yV*R.yV/8+1.5):R.yD>13){if(R.arrow==='y')ev('yelA');else R.yelPend=1}}      /* 黄灯能停却过了停车线：停在人行横道前后只算停车过线，开进路口才算“黄灯开进路口” */else if(R.light==='r')R.redPend=1;      /* 红灯时过了停车线：停在人行横道前后还不算闯红灯，真的开进路口才算 */      /* 箭头绿灯可以走；本方圆灯绿灯时箭头变黄、熄灭也可以开进路口等候 */}
 if(!R.e2c&&f[1]>SL+3){R.e2c=1;if(R.LC&&R.LC.st!=='go')ev('enter2')}      /* 车头过了停车线 3 米（真的开进路口）才算跟进；只出线一点点不算 */
 if(R.lineT==null&&u>=uS-3)R.lineT=R.t;
 // 第一辆左转车：绿灯时停在停车线后面不进路口
 const firstCar=(!R.LC||R.LC.st==='go'&&R.LC.u>PK.S.ce-4)&&!(R.AQ&&R.AQ.some(L=>!L.gone&&L.u>u&&L.u-u<16));
 if(dawdle(R,'aw',(AM||R.arrowL!=null)&&R.arrow==='g'&&firstCar,v===0,dt,2.5)){{ev('arrowWait');if(!R.hkT||R.t-R.hkT>8){R.hkT=R.t;honk()}}}      /* 箭头绿灯时停着不走（停停走走累计） */
 if(dawdle(R,'E',sc.E&&R.light==='g'&&u<ce&&!R.crash&&!(R.cmt&&a[0]<-4),v===0,dt,3)){{ev('delayE');if(!R.hkT||R.t-R.hkT>8){R.hkT=R.t;honk()}}}      /* 简单：路口没有对面车、行人，停下来超过 3 秒＝延误交通，后车按喇叭 */
 if(dawdle(R,'clr',!sc.E&&f[1]>SL&&!R.cmt&&R.light==='g'&&!R.crash&&!oppConf()&&!rtGoConf()&&!bikeConf()&&!R.peds.some(pedConf),v===0,dt,6)&&(!R.hkT||R.t-R.hkT>8)){R.hkT=R.t;honk();ev('delayE')}      /* 在路口里等：已经安全了还一直不转，后车按喇叭催 */
 if(dawdle(R,'ne',!sc.E&&f[1]<SL&&R.light==='g'&&R.arrow!=='g'&&firstCar,v===0,dt,3.5)){{ev('noEnter');if(!R.hkT||R.t-R.hkT>8){R.hkT=R.t;honk()}}}      // 后车按喇叭催（停停走走累计）
 // 开始转弯的那一刻：检查对面车、右转车、自行车、行人、有没有观察
 if(m==='go'&&R.Ty!=null&&!R.mcChk&&v>.05&&!R.cmt){R.mcChk=1;const M=R.OC.find(o=>o.mc&&!o.gone);if(M){const zc=ZC[M.lane];if(M.z+1>zc-1.3&&(M.z-1-(zc+1.3))/Math.max(M.cv,1)<3)ev('yieldMC')}}      /* 黄灯以后你起步去转弯的那一刻：抢灯的摩托车 3 秒内就会冲到你的转弯路线上 */
 if(m==='go'&&f[0]<-3.4&&v>.05&&R.cmtArm){      // 车头开始伸向对面车道：真正开始转弯的那一刻
 R.cmtArm=false;R.cmt=true;
R.oppMC=0;R.oppB=null;if(oppConf()){const B=R.oppB;if(AM&&R.arrow!=='g'&&!R.oppMC)CTIP(TT(TXT.yieldO[0]),'圆筒绿灯左转车路权最低，须让直行车，请注意安全空档');      /* 左转箭头没赶上、变成圆灯绿灯后没让直行车 */ev(R.oppMC?'yieldMC':'yieldO',null,B?{focus:[B.s.lane,B.s.z],add:'（当时这辆对面车离你的转弯路线约 '+Math.max(1,Math.round(B.d))+' 米，车速约 '+Math.round(B.v*3.6)+' km/h，约 '+Math.max(.5,B.tA).toFixed(1)+' 秒就开到）',addE:' (That oncoming car was about '+Math.max(1,Math.round(B.d))+' m from your turning path at about '+Math.round(B.v*3.6)+' km/h — there in about '+Math.max(.5,B.tA).toFixed(1)+' s away.)'}:null)}if(rtGoConf())ev('yieldRT');if(bikeConf())ev('yieldBk');if(R.peds.some(pedConf))ev('yieldPL');
  if(R.arrow!=='g'&&!scanOK())R.scDue=R.t+2}      /* 观察路口：快到路口以后看过就算；转弯刚开始 2 秒内补看一眼也算 */
 if(R.scDue!=null&&(scanOK()||R.t>=R.scDue)){if(!scanOK())ev('noScanL');R.scDue=null}
 if(R.cmt&&v===0)R.cmtArm=true;
 // 在路口里停下等候时车身已经歪了（车轮已经往左打）：没有车正轮正
 if(v===0&&m==='stop'&&f[1]>SL&&f[0]>-3.4&&!R.cmt&&R.light==='g'&&Math.abs(a[2])>.1){R.wsT=(R.wsT||0)+dt;if(R.wsT>1)ev('wheels')}else R.wsT=0;
 // 转到一半停在对面车道上
 if(R.cmt&&v===0&&a[0]<-4&&a[0]>-13&&!R.crash&&R.hitT==null){R.stO=(R.stO||0)+dt;if(R.stO>.6)ev('stuckO')}else R.stO=0;
 // 转弯时车头压进人行横道，前面有行人
 if(v>.3&&f[0]<-14.8&&a[0]>-20.5)R.peds.forEach(p=>{if(!pedConf(p))return;const c=pedPos(p,R.t);if(Math.abs(c[1]-a[1])<3.4)ev('yieldPL')});      // 转弯时车头进了人行横道：只算还没让完的行人（对面来的过了中线、你这侧的上了人行道都不算）
 if(R.redPend===1&&f[1]>CWB&&R.arrow!=='g'){R.redPend=2;ev('redIn')}
 if(R.yelPend===1&&f[1]>CWB){R.yelPend=2;ev('yelIn')}
 // 黄灯、红灯时停下：稍微过了停车线（没进人行横道）＝扣分项，进了人行横道＝扣分项；都可以停着等下一个绿灯
 if(v===0&&R.light!=='g'&&R.arrow!=='g'&&!R.cmt&&f[1]>SL+.3&&f[1]<=CWB&&!R.slEv){R.slEv=1;ev(f[1]<=CWS+.5?'stopOverL':'stopXwL')}
 // 变红后还停在路口里
 if(R.light==='r'&&R.arrow!=='g'&&R.arrow!=='y'&&f[1]>CWB&&u<ce&&v===0&&!R.crash){      /* 只有车头过了人行横道、已经进了路口才要清空路口 */const mov=R.OC.some(s=>!s.gone&&!s.stop&&s.cv>.5&&s.z+2.35>ZC[s.lane]-1.3&&s.z<40)||rtAct()||bikeConf()||R.peds.some(pedConf);      /* 还有车、自行车或行人要让，就不算 */R.srT=mov?0:(R.srT||0)+dt;if(R.srT>2.5)ev('stuckRed')}
 // 撞到行人或自行车
 R.peds.forEach(p=>{if(p.hit)return;const c=pedPos(p,R.t),dx=c[0]-a[0],dz=c[1]-a[1],fw=dx*Math.sin(a[2])+dz*Math.cos(a[2]),lat=dx*Math.cos(a[2])-dz*Math.sin(a[2]);
  if(Math.abs(fw)<2.45&&Math.abs(lat)<1.05&&v>.4){p.hit=true;p.dd=pedD(p,R.t);p.sg=[{t:0,v:0}];ev(p.bike?'hitB':'hitP');R.mode=m='stop';R.stopA=7;R.stopT=u+v*v/14;R.hitT=R.t;mk()}});
 if(R.hitT!=null&&R.t-R.hitT>3){finish();return}
 if(R.crash&&R.t-R.crash.t>3){finish();return}
 // 还在路口角上等着要过街的行人：你的车正在穿过人行横道时，他们先不走
 {const busy=R.cmt&&u<ce+6&&a[0]>-(hwM+10);      // 你已经开始转弯
 R.peds.forEach(p=>{if(p.bike||p.hit)return;
  if(p.dd==null&&p.sg.length>1&&p.sg[0].v===0&&R.t<p.sg[1].t+.2){const s1=p.sg[1];if(busy&&R.t>=s1.t-.3)s1.t+=dt;return}
  const c=pedPos(p,R.t),toward=p.dir*c[1]<0;      // 还在人行道上、正要走上人行横道
  if(busy&&Math.abs(c[1])>hwX-.2&&Math.abs(c[1])<hwX+1.9&&toward&&walking(p)){if(p.dd==null){p.dd=pedD(p,R.t);p.wv=pedSeg(p,R.t).v}p.hold=true}else p.hold=false})}
 // 行人：被你的车挡住就停下等一会儿，再绕过去
 R.peds.forEach(p=>{if(p.bike||p.hit)return;const n=p.path(p.off+pedD(p,R.t)+1.6),dx=n[0]-a[0],dz=n[1]-a[1],blk=Math.abs(dx*Math.sin(a[2])+dz*Math.cos(a[2]))<2.6&&Math.abs(dx*Math.cos(a[2])-dz*Math.sin(a[2]))<1.3;
  if(p.dd==null&&!(pedSeg(p,R.t).v>0&&blk))return;if(p.dd==null){p.dd=pedD(p,R.t);p.wv=pedSeg(p,R.t).v}
  if(p.det){const D=p.det,z=p.path(p.off+p.dd)[1],uu=(z-D.zs)/(2*(D.zc-D.zs));p.dd+=p.wv*dt;if(uu>=1){p.ox=0;p.det=null}else p.ox=D.A*(.5-.5*Math.cos(2*Math.PI*Math.max(0,uu)));return}
  if(blk&&!p.free){p.bt=(p.bt||0)+dt;if(p.bt>1.6){const z0=p.path(p.off+p.dd)[1];let zc=a[1];if((zc-z0)*p.dir<1.5)zc=z0+1.5*p.dir;
    const px=p.path(p.off+p.dd)[0],A1=Math.min(-1.2,f[0]-1.3-px),A2=a[0]-2.35*Math.sin(a[2])+1.3-px;p.det={zs:z0,zc,A:Math.abs(A1)<=Math.abs(A2)?A1:A2};p.free=true}}
  else if(!p.hold)p.dd+=p.wv*dt});
 // 对面直行车：按时间表开；跟前车；黄灯能停的停；你的车开进它的车道，约 0.7 秒后才刹车
 
 R.OC.forEach(s=>{if(s.gone)return;if(s.crash){s.cv=0;return}let vt=s.v;
  R.OC.forEach(o=>{if(o!==s&&!o.gone&&o.lane===s.lane&&o.z<s.z&&s.z-o.z<45)vt=Math.min(vt,Math.max(0,o.cv+(s.z-o.z-7)*1.2))});      /* 跟前车：看 45 米 */
  if(s.lane===-8.75&&R.RT&&!R.RT.gone&&R.RT.on){const q=ORT(R.RT.u);if(q[0]>-(hwM-1.7)&&q[1]<s.z&&s.z-q[1]<24)vt=Math.min(vt,Math.max(0,(s.z-q[1]-7)*1.5))}
  {const X=[];if(R.AQ){R.AQ.forEach(L=>{if(!L.gone){const q=PK.N.p(L.u);X.push(q)}});R.OA.forEach(L=>{if(!L.gone)X.push(BKP(L.u))})}if(R.LC)X.push(PK.S.p(R.LC.u));R.XQ.forEach(q=>X.push([q.x,q.z,q.h]));if(R.fol.go&&!R.fol.free)X.push(myPathRaw(R.fol.u));
   if(R.AQ)R.AQ.forEach(L=>{if(!L.gone)[4,8].forEach(d=>X.push(PK.N.p(L.u+d)))});      /* 对面直行车有路权，不给前面那辆左转车让路：左转车自己找安全空档 */      /* 转弯车再往前走几米会到哪里：提前让 */
   X.forEach(q=>{if(Math.abs(q[0]-s.lane)<2.6&&q[1]<s.z&&s.z-q[1]<40)vt=Math.min(vt,Math.max(0,(s.z-q[1]-7)*1.2))})}      /* 路口里还有转弯的车挡在它的车道上：减速、停住等它过去 */
  if(s.rush&&R.Ty!=null)vt=19.5;if(s.mc&&R.Ty!=null)vt=s.vmc;      /* 摩托车：黄灯时猛加速到约 80 km/h */      /* 抢黄灯：加速到约 70 km/h */
  if(s.stop&&!s.mc)vt=Math.min(vt,Math.sqrt((s.yst?13:7)*Math.max(0,s.z-OSZ)));      /* yst：旁边那辆决定停车的车，用力刹（约 6.5 m/s²） */
  const g=s.z-a[1];if(Math.abs(a[0]-s.lane)<2.6&&g>0&&g<45){if(s.seeT==null)s.seeT=R.t;if(R.t-s.seeT>.7)vt=Math.min(vt,Math.max(0,(g-5.5)*1.3));if(g<22&&!R.honked&&s.cv>3){R.honked=true;honk()}      /* 只有开着的车被你逼得刹车才按喇叭；停在停车线后等灯的车不按 */}
  s.cv=s.cv>vt?Math.max(vt,s.cv-7*dt):Math.min(vt,s.cv+(s.mc?4:2.5)*dt);
  if(R.LC&&s.cv>0){const q=PK.S.p(R.LC.u);if(obbHit([s.lane,s.z-s.cv*dt-1.5,Math.PI,2.3,.95],[q[0],q[1],q[2],2.3,.95]))s.cv=0}      /* 保险：系统里的车绝不会开进前面那辆左转车（不会相撞、卡死） */
  s.z-=s.cv*dt;
  R.OC.forEach(o=>{if(o!==s&&!o.gone&&o.lane===s.lane&&o.z<s.z+.01&&s.z-o.z<5.6){s.z=o.z+5.6;s.cv=Math.min(s.cv,o.cv||0)}});
  {const B=[a];if(R.AQ){R.AQ.forEach(L=>{if(!L.gone)B.push(PK.N.p(L.u))});R.OA.forEach(L=>{if(!L.gone)B.push(BKP(L.u))})}if(R.LC)B.push(PK.S.p(R.LC.u));R.XQ.forEach(q=>B.push([q.x,q.z,q.h]));if(R.fol.go&&!R.fol.free)B.push(myPathRaw(R.fol.u));
   B.forEach((q,bi)=>{const sn=Math.sin(q[2]),cs=Math.cos(q[2]),gp=bi===0?2.15:2.6;[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([f,l])=>{const cx=q[0]+sn*2.3*f+cs*.95*l,cz=q[1]+cs*2.3*f-sn*.95*l;if(Math.abs(cx-s.lane)<.95&&cz<s.z+2.3&&s.z-gp-cz<.01){s.z=Math.max(s.z,cz+gp);s.cv=0}})})}      /* 对你的车：最多刚好碰上（算撞车），不会开进去 */      /* 你的车、转弯的车挡在它车道上：它停在前面，不会开进去 */if(s.z<-170)s.gone=true});      /* 无论如何不会开进前车里 */
 // 对面右转车：慢下来转弯，让人行横道上的行人
 if(R.RT&&!R.RT.gone&&R.t>=R.RT.t0-.05&&!R.RT.on){const q=ORT(R.RT.u);if(R.OC.some(o=>!o.gone&&o.lane===-8.75&&Math.abs(o.z-q[1])<14))R.RT.t0+=.3;else R.RT.on=true}      /* 右转车出现的时候，同一车道上不能正好有直行车（不然两辆车叠在一起） */
 if(R.RT&&!R.RT.gone&&R.RT.on){const T=R.RT,q=ORT(T.u);if(T.crash)T.v=0;else{let vt=q[1]>45?16:q[1]>16?Math.max(4.5,16-(45-q[1])*.45):4.5;if(q[0]<-(hwM+10))vt=Math.min(19.4,4.5+(-(hwM+10)-q[0])*.6);      /* 转进去以后加速到约 65 km/h，跟上车流 */if(T.stop)vt=Math.min(vt,Math.sqrt(14*Math.max(0,q[1]-OSZ)));if(q[0]>-(hwM-1.7))R.OC.forEach(o=>{if(!o.gone&&o.lane===-8.75&&o.z<q[1]&&q[1]-o.z<30)vt=Math.min(vt,Math.max(0,o.cv+(q[1]-o.z-8)*1.2))});      /* 跟着前面的直行车，不会撞上去 */
   const pb=R.peds.some(p=>{if(p.bike||p.hit||!walking(p))return false;const c=pedPos(p,R.t);return c[0]>-(hwM+6.8)&&c[0]<-(hwM+.7)&&(c[1]>5&&c[1]<hwX+1||(p.dir>0&&c[1]>-hwX&&c[1]<=5))});
   if(pb&&q[0]>-12.3)vt=Math.min(vt,Math.sqrt(7*Math.max(0,q[0]+12.3)));      // 车头停在人行横道前
   T.v=T.v>vt?Math.max(vt,T.v-(T.stop?7:5)*dt):Math.min(vt,T.v+(q[0]<-(hwM+4)?3:2.2)*dt);T.u+=T.v*dt;if(q[0]<-880)T.gone=true}}
 // 对面在路口里等的大车：时机到了就左转
 // 我们这边的直行车：跟车；黄灯能停的停在停车线后；对面左转车挡在车道上时减速
 R.SD.forEach(s=>{if(s.gone)return;if(s.crash){s.cv=0;return}let vt=s.v;
  R.SD.forEach(o=>{if(o!==s&&!o.gone&&o.lane===s.lane&&o.z>s.z&&o.z-s.z<45)vt=Math.min(vt,Math.sqrt(o.cv*o.cv+2*5*Math.max(0,o.z-s.z-4.6-Math.max(2.2,FGAP(o.cv)*.8))))});      /* 跟车：留够刹车距离，排队时车距约 2 米 */
  if(R.BK){const q=BKP(R.BK.u);if(Math.abs(q[0]-s.lane)<2.6&&q[1]>s.z&&q[1]-s.z<35)vt=Math.min(vt,Math.max(0,(q[1]-s.z-6)*1.3))}
  if(s.stop)vt=Math.min(vt,Math.sqrt(7*Math.max(0,SDS-s.z)));
  s.cv=s.cv>vt?Math.max(vt,s.cv-7*dt):Math.min(vt,s.cv+2.5*dt);s.z+=s.cv*dt;if(s.z>170)s.gone=true});
 if(R.BK&&!R.BK.crash){const B=R.BK;if(!B.go&&R.t>=B.goAt&&B.u>=B.uw-.5&&sdClear())B.go=true;      /* 对面左转车也要等我们这边直行车有足够空档才转 */      // 两车各自顺着弧线转，路线不交叉，可以同时转
  if(R.sc.AR&&R.t<R.T0&&!B.go&&R.OA)R.OA.forEach(L=>{if(!L.gone&&L.u>B.u)B.v=Math.min(B.v,Math.max(0,(L.u-B.u-7)*1.5))});
  let vt=B.go?(BKP(B.u)[0]<14?7:9):R.sc.AR&&R.t<R.T0?Math.min(11,Math.sqrt(2*2.2*Math.max(0,B.us-.3-B.u))):B.u<B.us?Math.min(11,Math.sqrt(2*2.2*Math.max(0,B.us-B.u))+1.7):Math.min(3,Math.sqrt(2*1.5*Math.max(0,B.uw-B.u))+.05);{const q=BKP(B.u);R.XQ.forEach(x=>{if(x.dir>0&&Math.abs(x.z-q[1])<2.6&&x.x>q[0]){const g=x.x-q[0]-4.6;if(g<40)vt=Math.min(vt,Math.sqrt((x.cv||0)**2+2*4*Math.max(0,g-3)))}})}      /* 转进去以后前面有横向开过来的车：跟着它，不会开进它里面 */
  B.v=B.v>vt?Math.max(vt,B.v-6*dt):Math.min(vt,B.v+2*dt);B.u+=B.v*dt}
 // 你前面的左转车
 if(R.LC){const L=R.LC,P=PK.S;let vt=11;if(L.st==='drive'){const us=uAt(SL-2.7);vt=L.u<us?11:Math.min(2.6,Math.sqrt(2*1.2*Math.max(0,P.uW-L.u))+.05);if(L.u>=P.uW-.3&&L.v<.1)L.st='wait'}
  if(R.v===0)R.stopAt=R.stopAt==null?R.t:R.stopAt;else R.stopAt=null;
  if(L.st==='wait'&&R.t>=L.goAt&&lcSafe())L.st='go';      /* 前车一到路口里就找空档：对面车少、车距大，它很快就能安全转走 */
  if(L.st==="wait"&&(R.t>=R.G.s+.3||R.Ty!=null&&R.t>=R.Ty+1.5)&&lcSafe())L.st="go";      /* 黄灯、红灯时对面停下了，也转走（清空路口） */      /* 万一错过了空档，就用后面那个大空档 */if(L.st==='wait')vt=0;if(L.st==='go')vt=L.u<P.cs-6?11:5.5+3*ss(P.ce-6,P.ce+14,L.u)+9*ss(P.ce+14,P.ce+70,L.u);      /* 转完弯以后加速到 60 出头（这段限速 60），不会在左车道前面慢慢开挡着你 */
  L.v=L.v>vt?Math.max(vt,L.v-4*dt):Math.min(vt,L.v+3*dt);L.u+=L.v*dt;if(ocBlock(P.p(L.u))){L.u-=L.v*dt;L.v=0}if(L.u>myLen-2)L.u=myLen-2;if(L.u>myLen-40)L.c.visible=false}      /* 开到路的尽头（远处雾里）就去掉 */      /* 前面那辆左转车：不会开进对面直行车里 */
 // 横向车：横向变绿后起步；你挡在它的车道上就不走
 const inBox=Math.abs(a[0])<hwM&&f[1]>CWE&&a[1]<hwX+2&&u<ce;      // 你过了停车线、还在路口里      // 你还在路口里：横向的车看到了，先不走
 R.XQ.forEach(q=>{if(R.xgT==null||R.t<R.xgT+1.3||q.crash){q.cv=0;return}let vt=inBox&&q.dir*q.x<-(hwM+4)?0:(q.dir<0&&q.x<-(hwM+2)?19.4:18);if(q.dir<0)wCars().forEach(o=>{if(o.o===q||Math.abs(o.z-q.z)>2.4)return;const al=q.x-o.x;if(al>0&&al<60)vt=Math.min(vt,Math.sqrt(o.v*o.v+2*4*Math.max(0,al-4.6-Math.max(7,FGAP(o.v)))))});const g=(a[0]-q.x)*q.dir;if(Math.abs(a[1]-q.z)<2.6&&g>0&&g<40)vt=Math.min(vt,Math.max(0,(g-6)*1.3));if(q.dir>0&&R.BK){const b=BKP(R.BK.u);if(Math.abs(b[1]-q.z)<2.6){const al=b[0]-q.x;if(al>0&&al<60)vt=Math.min(vt,Math.sqrt(R.BK.v*R.BK.v+2*4*Math.max(0,al-4.6-4)))}}
  q.cv=q.cv>vt?Math.max(vt,q.cv-7*dt):Math.min(vt,q.cv+2*dt);q.x+=q.dir*q.cv*dt});
 // 转向灯
 if(!R.sigChk&&f[1]>SL){R.sigChk=true;if(!R.sig)ev('sig');else if(R.sigU>uS-12)ev('sig','sigL')}
 if(R.sig&&u>ce+2){R.sig=false;$('sg').style.display='none';mk()}
 {const inI=!R.kr&&(R.mode==='enter'||R.PK==='S'||u>=uZZ),sh=(id,on)=>{const e=$(id);if(e&&(e.style.display==='none')===on)e.style.display=on?'':'none'};if(GSTD()){sh('bc',false);sh('bcL',!R.kr);sh('bcR',!R.kr);sh('bcm',!R.kr)}else{sh('bc',!R.kr&&!inI);sh('bcL',inI);sh('bcR',inI)}if(!R.kr)sh('bs2',!inI||zzLate())}      /* 进了路口：观察分成左侧、右侧两个键；Zig-Zag 键不用了 */
 // 观察路口：离路口远时左-右-左；到了停车线附近或在路口里，点一下看一眼左边，按住一直看
 if(R.scT>=0){R.scT+=dt*LOOKK*SCANK;const sT=R.scT;
  if(R.scQ&&R.scSide){if(R.scRel==null&&!R.scHold&&sT>.8)R.scRel=sT;const tg=R.scRel==null?(R.scSide==='R'?1.05:-1.35):0,ok=SACC(R,tg,dt);      /* 和绿灯右转一样：眼睛“跳”过去、定住，再跳回（不缩头） */
   if(sT>.5){R['scD'+R.scSide]=R.t;R.lastScan=R.t}      /* 路口里：看左边或右边都算观察过 */if(R.scRel!=null&&ok){R.scT=-1;R.scRel=null;R.scSide=null;R.yaw=0;R.sac=null}
   if(R.scDL!=null&&R.scDR!=null&&Math.abs(R.scDL-R.scDR)<12)R.lastScan=Math.min(R.scDL,R.scDR)}      /* 左右都看过（12 秒内）才算观察过路口 */
  else if(R.scQ){if(R.scRel==null&&!R.scHold&&sT>1.5)R.scRel=sT;const tg=sT<.7?1.05:R.scRel==null?-1.35:0,ok=SACC(R,tg,dt);if(R.scRel!=null&&ok){R.scT=-1;R.scRel=null;R.yaw=0;R.sac=null}}      /* 路口里：先看右边（有没有紧急车辆），再看左边（人行横道上的行人）；按住就一直看左边 */
  else{const tg=sT<1.1?-1.1:sT<2.1?.9:0,ok=SACC(R,tg,dt);if(sT>2.1&&ok){R.scT=-1;R.yaw=0;R.sac=null}}      /* 左-右：和绿灯右转一样，跳过去、定住 */
  if(!R.scSide&&(R.scQ?sT>.9:sT>.3)&&R.scT>=0)R.lastScan=R.t}
 // 在路口里等候时，司机会稍微偏头、身体往左探，看对面远处的直行车
 {const w=R.atW!=null&&v===0&&m!=='go'&&R.scT<0&&!R.look&&u<cs;R.lean=(R.lean||0)+((w?1:0)-(R.lean||0))*Math.min(1,dt*(R.look?12:2.5))}      /* 待转时头稍偏左；一按镜子／盲点就先把头摆正，转头幅度才和平时一样 */
 // 和其他车相撞
 if(!R.crash){const me=[a[0],a[1],a[2],2.3,.95],O=[];
  R.OC.forEach(s=>{if(!s.gone)O.push([[s.lane,s.z,Math.PI,2.3,.95],s])});
  if(R.RT&&!R.RT.gone&&R.RT.on){const q=ORT(R.RT.u);O.push([[q[0],q[1],q[2],2.3,.95],R.RT])}
  if(R.BK){const q=BKP(R.BK.u);O.push([[q[0],q[1],q[2],2.6,1.1],R.BK])}
  if(R.LC){const q=PK.S.p(R.LC.u);O.push([[q[0],q[1],q[2],2.3,.95],R.LC])}
  if(R.fol.free&&!R.fol.gone)O.push([[R.fol.x,R.fol.z,R.fol.h,2.3,.95],R.fol]);R.XQ.forEach(q=>O.push([[q.x,q.z,q.h,2.3,.95],q]));R.SD.forEach(s=>{if(!s.gone)O.push([[s.lane,s.z,0,2.3,.95],s])});if(R.AQ){R.AQ.forEach(L=>{if(!L.gone){const q=PK.N.p(L.u);O.push([[q[0],q[1],q[2],2.3,.95],L])}});R.OA.forEach(L=>{if(!L.gone){const q=BKP(L.u);O.push([[q[0],q[1],q[2],2.3,.95],L])}})}
  const H=O.find(o=>obbHit(me,o[0]));
  if(H){const o=H[1],b=H[0],side=Math.sign((a[0]-b[0])*Math.cos(b[2])-(a[1]-b[1])*Math.sin(b[2]))||1;o.crash=true;if(o.lane!=null&&o.z!=null){for(let k=0;k<40&&obbHit(me,[o.lane,o.z,Math.PI,2.3,.95]);k++)o.z+=o.cv>=0?.1:-.1}      /* 撞上的那一刻把对方往回挪到刚好碰到，不叠在一起 */o.spin0=R.t;o.spinD=-side*.08;o.spin=0;if(o.mc&&!o.fly)o.fly={t0:R.t,p0:[o.lane,o.z],v:Math.max(o.cv||0,8),carH:a[2],carV:v};      /* 撞上的是摩托车：车倒地滑出、骑手飞出去 */
   R.crash={t:R.t,o,v0:v};R.v=0;R.mode='stop';R.stopT=R.u;R.stopA=7;mk();crashSnd();
   CTIP(TT(TXT.crash[0]),o.mc?'炫光下请特别留意，可能有车抢灯':R.OC.includes(o)?(AM&&R.arrow!=='g'?'圆筒绿灯左转车路权最低，须让直行车，请注意安全空档':'请确认好安全车距再转'):o===R.RT?'对面右转车路权更高，请让行':(o===R.LC||(R.AQ||[]).includes(o))?'请和前车保持安全距离':(R.SD||[]).includes(o)?'换线前请看清右后方和盲点':null);ev('crash')}}      /* 按撞上的是谁、当时的情况给教练提示 */
 if(R.crash){const o=R.crash.o;o.spin=o.spinD*Math.min(1,(R.t-o.spin0)/.35)}
 // 后车：你开进路口后，它停在停车线后面
 // 后车：你开进路口后，它停在停车线后面。困难模式：你转完弯后，它看对面没有车也跟着左转，然后快速换到右车道超你
 R.peds.forEach(p=>{if(p.sync==null||p.hit)return;let v=1.4;const T=R.RT;if(T&&!T.gone&&p.dd<p.sync){const q=ORT(T.u),dz=q[1]-OSZ,tR=T.on?(dz>0?dz/Math.max(T.v,2):0):T.t0+7.5-R.t;if(tR>0)v=Math.max(.7,Math.min(2.2,(p.sync-p.dd)/tR))}p.wv=v;p.sg=[{t:0,v}]});      /* 走的距离由下面的行人逻辑按 wv 往前加 */      // 左后方的行人：边走边调整快慢，几乎和对面右转车进路口同时走上人行横道
 folStep(dt,u);
 if(!R.kr&&u>=ce+1&&!R.crash)krEnter();
 if(R.kr)krStep(dt);else if(R.look)lookStep(dt,R.t);
 gChk(dt);
 // 结束
 {const x=a[0],K=R.kr,ok=K&&K.right&&K.doneT!=null&&R.t-K.doneT>2,busy=K&&(K.lc||(!K.right&&(K.sig==='R'||R.look||R.q.length)));if(ok&&R.endX==null)R.endX=x>BB1+22?BB1+22:BBX+22;if(ok&&x<R.endX||!ok&&!busy&&x<BBX+22||x<BBX-60){finish();return}}      /* 结束时机：早早换到右车道的，开到第一块广告牌前约 22 米（看清楚了）结束；换得晚的，到第二块广告牌前结束；到第二块还没换（也没在换）＝没有换到右车道 */
 if(R.t>150+LEADL||R.t>110+LEADL&&!(R.kr&&(R.kr.lc||R.look||R.q.length||R.kr.sig==='R'&&!R.kr.right)))finish()}      // 时间到了，但你正在观察／换线就等你做完
// ---------- 信号灯：黄灯情况 ----------
function lights(){const sc=R.sc,t=R.t,f=front(R.u);
 if(sc.AR){const A=sc.AR;
  if(AM&&!R.armed){if(t<ATG)return;R.armed=true;R.arrow='g';      // 亮箭头：A 红灯 + 箭头；B 绿灯 + 箭头（对面红灯）
   if(A.type==='A'){setArrow('g');banner('红灯 + 左转箭头','#2ee66b')}else{setHeads(dirHeads(ME),'g');R.light='g';ltDot('g');setArrow('g',ME);R.SD.forEach(s=>s.stop=false);banner('绿灯 + 左转箭头','#2ee66b')}}
  if(A.pos===4&&R.Tay==null&&R.AQ&&R.AQ[2]&&!R.AQ[2].gone&&frontZ(R.AQ[2].u)>SL+5){R.Tay=t;R.T0=t+(A.type==='A'?3:1.5)}      /* 困难：你是第 4 辆。前面第 3 辆车开进路口（车头过停车线约 5 米）时箭头变黄：紧跟着起步的，这时已经到停车线、停不下来，可以跟着过；起步慢、和前车拉开了距离的，要看圆灯——红灯就停在停车线后等绿灯，绿灯就开进路口按绿灯左转 */
  if(R.Tay==null)return;
  if(R.arrow==='g'&&t>=R.Tay){R.arrow='y';R.yD=SL-f[1];R.yV=R.v;setArrow('y',A.type==='A'?null:ME);banner(A.type==='A'?'左转箭头变黄':'左转箭头变黄（圆灯仍是绿灯）','#ffc21a');
   R.AQ.forEach(L=>{if(frontZ(L.u)<SL-.3&&SL-frontZ(L.u)>=L.v*L.v/7&&A.type==='A'){L.hold=true;L.uH=uOfZ(SL-.6-2.35)}});R.OA.forEach(L=>{if(L.u<R.OAus-.5)L.hold=true})}
  if(R.arrow==='y'&&t>=R.Tay+1.5){R.arrow='off';setArrow('off');banner(A.type==='A'?'红灯':'绿灯左转',A.type==='A'?'#ff5a5a':'')}
  if(!R.rel0&&t>=R.T0){R.rel0=true;R.OC.forEach(s=>s.stop=false);setPedSig('M','walk');
   if(A.type==='A'){setHeads(HEADS,'g');R.light='g';ltDot('g');banner('绿灯左转','');R.SD.forEach(s=>s.stop=false)}else setHeads(dirHeads(OPP),'g')}
  return}
 if(sc.Y7&&R.Ty==null){if(!R.p1&&f[1]>=-98-3.5){R.p1=1;setPedSig('M','flash')}if(R.p1===1&&f[1]>=-74-3.5){R.p1=2;setPedSig('M','hand')}if(f[1]>=-48.5){R.Ty=t;R.yD=SL-f[1]}}      // 到停车线前约 28 米时变黄
 if(sc.Y&&R.Ty==null){if(!R.p1&&t>=sc.Ty-5){R.p1=1;setPedSig('M','flash')}if(R.p1===1&&t>=sc.Ty-3){R.p1=2;setPedSig('M','hand')}if(t>=sc.Ty){R.Ty=t;R.yD=SL-f[1]}}
 if(R.Ty==null)return;
 if(R.light==='g'){setLight('y');R.OC.forEach(s=>{if(s.yst){s.run=false;s.stop=true;return}if(s.z-OSZ<=s.cv*s.cv/9+1&&s.z>0)s.run=true});
  {const cap=Math.random()<.15?3:Math.random()<.4?1:2,L=R.OC.filter(s=>s.run&&!s.mc&&s.z>OSZ-1).sort((a,b)=>a.z-b.z);L.slice(cap).forEach(s=>{s.run=false;s.rush=false;s.stop=true})}}      /* 抢黄灯直行过去的车：常见 1～2 辆，偶尔 3 辆，再后面的都停下 */      // 黄灯时已经离停车线很近、停不下来的车照直开过去
 if(R.light!=='g')R.SD.forEach(s=>{if(!s.run&&!s.stop){if(SDS-s.z>s.cv*s.cv/9+1)s.stop=true;else if(s.z<SDS+3)s.run=true}});      /* 我们这边的直行车：黄灯能停的停 */
 if(R.light!=='g'){R.OC.forEach(s=>{if(s.run&&!s.rush&&s.z-OSZ>s.cv*s.cv/9+.5){s.run=false}if(!s.run&&!s.stop&&s.z-OSZ>s.cv*s.cv/9+1)s.stop=true});      // 原来停不下的车被前车挡慢了、现在能停：也停      // 黄灯、红灯：还没到停车线、能安全停下的直行车和右转车都要停（后来才开到的车也一样）
  if(R.RT&&!R.RT.gone&&!R.RT.stop&&!R.RT.go){const q=ORT(R.RT.u);if(q[0]>-9.8&&q[1]-OSZ>R.RT.v*R.RT.v/14+.3)R.RT.stop=true;else R.RT.go=true}}      // 对面右转车车头还没过它的停车线：停（它转弯前车速很慢，基本都停得住）；已经过线、进了路口：正常转完
 if(R.light==='y'&&t>=R.Ty+2)setLight('r');
 // 本方变红 1.5 秒后横向绿灯（横向直行车起步）；绿灯约 7 秒 → 黄灯 2 秒 → 红灯；再过 1 秒，还没转的左转车得到左转箭头绿灯（最大路权，直接左转）
 if(R.xgT==null&&t>=R.Ty+3.5){R.xgT=t;setHeads(CHEADS,'g');setPedSig('X','walk')}
 if(R.xgT!=null&&R.xyT==null&&t>=R.xgT+7){R.xyT=t;setHeads(CHEADS,'y');setPedSig('X','hand')}
 if(R.xyT!=null&&R.xrT==null&&t>=R.xyT+2){R.xrT=t;setHeads(CHEADS,'r')}
 if(R.xrT!=null&&R.arrowL==null&&t>=R.xrT+1&&R.u<ce&&!R.cmt){R.arrowL=t;R.arrow='g';setArrow('g',ME);banner('左转箭头绿灯：可以直接左转','#2ee66b')}}
function cardsHtml(list){return'<div class="cards">'+list.map(e=>`<div class="card"><img src="${e.img}"><b>${e.title}${SER.includes(e.tk)?'<span class="tag s">严重</span>':'<span class="tag">扣分项</span>'}</b><span>${e.text}</span></div>`).join('')+'</div>'}
function finish(){R.over=true;R.sig=false;$('sg').style.display='none';mk();const o=$('ov');let h;if(CUR!=null)sitMark(CUR);ttlSet();
 const turned=R.u>=ce;
 if(turned&&R.kr&&!R.kr.right&&!R.crash&&R.hitT==null&&!R.ev.some(e=>e.key==='keepRight'))ev('noRight');
 if(R.kr&&R.kr.doneT!=null&&R.kr.sig&&R.kr.sigT<R.kr.doneT)ev('lcSigOn');      // 换完车道到结束一直没关转向灯      // 转完弯一直到结束都没有换到右车道（考官也没来得及提醒）：扣最低一档
 if(!R.ev.length)h=turned&&R.arrowL!=null?'<h2>驾驶总结</h2><div class="st">★★★</div><p>灯变黄时停在了停车线后面，等横向绿灯过去，左转箭头亮了再左转，处理正确。</p>':turned?'<h2>驾驶总结</h2><div class="st">★★★</div><p>进入路口等候，看清对面车流、右转车和行人，空档足够再转，绿灯左转处理得很好。</p>':R.sc.Y7&&R.light==='r'?'<h2>驾驶总结</h2><div class="st">★★★</div><p>灯变黄时你离停车线还有足够距离，停在了停车线后面，处理正确。</p>':'<h2>驾驶总结</h2><p>你一直没有完成左转。</p>';
 else h='<h2>驾驶总结</h2><p>这一趟有 '+R.ev.length+' 处需要注意：</p>'+cardsHtml(R.ev);
 if(CUR!=null)h+='<p class="mu">'+TT('这次的情况')+'：'+(CUR==='mix'?(SITS.length+1)+' '+TT('综合（多种叠加）'):(CUR+1)+' '+TT(SITS[CUR][0]))+(SIT==null?' · '+TT('已练')+' '+sitDone().length+'/'+(SITS.length+1):'')+'</p>';
 const nxS=DIFF==='hard'&&!AM&&CUR!=null;      // 困难练习：“选择情况 ▾”＝打开和游戏里标题一样的下拉菜单
 o.innerHTML=`<div class="pn">${h}<br><button id="again">再来一次</button>${nxS?' <button id="nextSit" style="background:#12a383">'+TT('选择情况')+' ▾</button>':''} <button id="home" style="background:#6b7280">返回选择</button></div>`;o.style.display='flex';
 $('again').onclick=()=>{o.style.display='none';newRun(true);playing=true};if(nxS)$('nextSit').onclick=e=>{e.stopPropagation();sitMenu($('sitm').style.display!=='block')};$('home').onclick=()=>{o.innerHTML=HOME;o.style.display='flex';bindHome()}}
// ================= 左转后换到右车道（靠右行驶） =================
// 西边那条路上往西开的车：后车（超车的）、对面右转进来的车、横向绿灯后直行过来的车
function wCars(){const L=[];const fo=R.fol;if(fo&&fo.free&&!fo.gone)L.push({o:fo,x:fo.x,z:fo.z,v:fo.v});
 if(R.RT&&!R.RT.gone&&R.RT.on){const q=ORT(R.RT.u);if(q[0]<-(hwM+2))L.push({o:R.RT,x:q[0],z:q[1],v:R.RT.v})}
 R.XQ.forEach(q=>{if(q.dir<0&&q.x<-(hwM+2))L.push({o:q,x:q.x,z:q.z,v:q.cv})});return L}
function krFollow(){const a=myPath(R.u);let vt=99;wCars().forEach(c=>{if(Math.abs(c.z-a[1])>2.6)return;const al=a[0]-c.x;if(al>0&&al<70)vt=Math.min(vt,Math.sqrt(c.v*c.v+2*4*Math.max(0,al-4.6-Math.max(8,FGAP(c.v)))))});return vt}
// G 牌左转的观察判分
function gChk(dt){if(!GSTD()||R.crash)return;const u=R.u,v=R.v,f=front(u);
 if(!R.gA&&f[1]>SL){R.gA=true;if(R.mC==null&&R.mT2==null)ev('gMirA');if((!R.oT2||R.oT2.L==null)&&R.scDL==null)ev('gBlindA')}      // 接近路口（车头过停车线为止）：镜子、盲点分开扣
 if(!R.cmt&&u<ce){if(v<.05){if(R.wS==null){R.wS=R.t;R.wOb=false}if(R.look||R.scT>=0)R.wOb=true}else if(v>.3&&R.wS!=null){if(R.t-R.wS>2&&!R.wOb)ev('gWait');R.wS=null}}      // 停车等候超过 2 秒：起步前要有观察
 if(R.tCe==null&&u>=ce)R.tCe=R.t;
 if(R.tCe!=null&&!R.mcJ&&(v>=15||u>=ce+60)){R.mcJ=true;if(!(R.mC!=null&&R.mC>=R.tCe-1))ev('gMirC')}}      // 转完弯后、加速到车流速度之前（或开出 60 米之前）看一眼中镜
function krEnter(){R.kr=KRS={lane:'L',off:0,lc:null,sig:null,sigT:0,u0:R.u};R.look=null;R.q=[];R.yaw=0;R.pit=0;R.scT=-1;
 ['bg','bc','bcL','bcR','bcm','bs2','bs','bt'].forEach(id=>{const e=$(id);if(e)e.style.display='none'});['bsl','bsr','bmi','bsh','blc'].forEach(id=>{const e=$(id);if(e)e.style.display=''});{const e=$('bob');if(e)e.style.display='none';const h=$('bsh');if(h)h.style.bottom=''}mk()}      // 换线：镜子、盲点两个键（G2、G 都是），连着按动作连贯
function krSetSig(sd){const K=R.kr;K.sig=K.sig===sd?null:sd;K.sigT=R.t;const e=$('sg');e.style.display=K.sig?'block':'none';e.textContent=K.sig==='R'?'➡':'⬅';if(K.sig)tick(true);mk()}
function krCmd(m){if(m==='sigL'||m==='sigR'||m==='sig'){krSetSig(m==='sigR'?'R':'L');return}
 if((m==='mir'||m==='mirC')&&R.kr.lc&&R.look&&R.look.k!=='O'){R.look=null;R.q=R.q.filter(x=>x==='lc');krAct(m);return}      /* 换线中再按镜子：马上重新看（不排队），按当时车身位置看哪一侧 */
 if(m==='obs'){if(R.look||R.q.length)return;krAct('mir');R.q.push('sho');return}      // 右侧观察：中镜＋右镜，接着回头看右盲点
 if(m==='lc'&&R.kr.lc){krCancel();return}
 if(m==='mir'||m==='sho'||m==='lc'){if(R.look||R.q.length){if(R.q.length<3&&!(m==='lc'&&R.q.includes('lc')))R.q.push(m);mk();return}      /* 换线键只记一次（多按不会变成取消），按下后显示“已按 · 稍等” */krAct(m)}}
function krAct(m){if(m==='lc'){if(R.kr&&R.kr.lc)krCancel();else if(R.kr)krStart();return}R.look={k:m==='mir'?'M':m==='mirC'?'C':'O',t:0,side:R.kr?krSide():'L'};      /* 换线中（G2、G 都一样）：车身过半之前看要去的那一侧（右），过半以后看原来那一侧（左） */mk()}
function krSide(){const K=R.kr,L=K&&K.lc;if(L&&!L.cancel)return (R.u-L.u0)/L.len>=.5?L.from:L.to;return K&&K.lane==='L'?'R':'L'}
function krGap(laneZ){const a=myPath(R.u);let w=null;wCars().forEach(c=>{if(w||Math.abs(c.z-laneZ)>1.6)return;const al=a[0]-c.x,dv=c.v-R.v;      // al>0：那辆车在你前面
  if(al>=1.5&&al<5.6)w='N';else if(al<1.5&&al>-12)w='B';else if(al<0){const g=-al-4.6;if(g<Math.max(6,.6*c.v)+Math.max(0,dv)**2/4)w='R'}else{const g=al-4.6+dv*2;if(g<Math.max(3,.2*R.v))w='F'}});return w}
function krNext(){while(R.q.length&&!R.look){const n=R.q.shift();krAct(n)}mk()}      /* 排着的动作一个接一个做完（“换线”不是转头动作，做完要接着做下一个） */
function krStart(){const K=R.kr;if(K.lc||R.crash||K.right)return;      /* 已经换到右道：不能再换 */const to=K.lane==='L'?'R':'L',t=R.t;
 if(K.sig!==to)ev('lcNoSig');else if(t-K.sigT<2)ev('lcSigShort');
 if(!(R.mT2!=null&&t-R.mT2<10))ev('lcNoMir');if(!(R.oT2[to]!=null&&t-R.oT2[to]<10))ev('lcNoSho');
 K.lc={a:K.off,b:to==='R'?TZR-TZ:0,u0:R.u,len:Math.max(20,R.v*3.4),to,from:K.lane};mk()}      /* 空档等压线那一刻再判 */
function krCancel(){const K=R.kr,L=K.lc;if(!L||L.cancel||L.cross)return;const o=latOff(R.u)[0];K.lc={a:o,b:L.from==='R'?TZR-TZ:0,u0:R.u,len:Math.max(8,R.v*1.6),to:L.from,from:L.from,cancel:true};flash('取消换线，回到原车道');mk()}
function krStep(dt){const K=R.kr,t=R.t,u=R.u;
 if(K.lc&&!K.lc.cancel&&!K.lc.cross&&Math.abs(latOff(u)[0]-K.lc.a)>.8){K.lc.cross=1;{const w=krGap(K.lc.to==='R'?TZR:TZ);if(w)ev('lcUnsafe','lcUnsafe'+w)}mk()}      /* 车轮压线：判空档，之后不能取消 */
 if(K.lc&&u>=K.lc.u0+K.lc.len){const c=K.lc.cancel;K.off=K.lc.b;K.lane=K.lc.to;K.lc=null;if(!c){K.doneT=t;if(K.lane==='R'){K.right=true;const e=$('blc');if(e)e.style.display='none'}}mk()}      /* 换完右道：“换线”键不再出现 */
 if(K.doneT!=null&&K.sig&&K.sigT<K.doneT&&t-K.doneT>5)ev('lcSigOn');
 if(!K.right&&!K.lc&&!K.told&&u>=ce+10){if(krGap(TZR))K.gapT=0;else K.gapT=(K.gapT||0)+dt}      /* 右车道真的空着（有空档可以换）才计时；右边有车、只能等的时候不算 */
 // 转完弯不再有考官提醒换右车道：自己在安全时换；一直没换，结束时扣最低一档（noRight）
 lookStep(dt,t)}
// 看后视镜／回头看盲点（和换线项目一样）：换线时用，G 牌左转前也用
function lookStep(dt,t){
 if(R.look){const L=R.look,k9=Math.min(1,dt*12),sd=L.side==='L'?-1:1;L.t+=dt*LOOKK*(L.k==='M'&&L.t<1.35||L.k==='C'&&L.t<.75?MSLOW:1);if(L.k==='M'&&R.hk==='mir'&&L.t>1.2)L.t=1.2;if(L.k==='O'&&R.hk==='sho'&&L.t>.9)L.t=.9;      /* 按住“中、侧镜”：头停在中镜和侧镜之间，两面镜子都看得到；按住“盲点”：一直回头看着 */
  if(L.k==='C'){if(R.hk==='mirC'&&L.t>.7)L.t=.7;if(L.t<.75){R.yaw+=(MYAW-R.yaw)*k9;R.pit+=(MPIT-R.pit)*k9;if(L.t>.3)R.mC=t}      /* G 牌左转前、路口里：只看中镜（按住一直看） */
   else{R.yaw+=(0-R.yaw)*k9;R.pit+=(0-R.pit)*k9;if(L.t>1.2){R.look=null;R.yaw=0;R.pit=0;mk();krNext()}}}
  else if(L.k==='M'){if(R.kr&&R.kr.lc&&L.t<.55)L.side=krSide();if(L.t>.3)R.mC=t;if(L.t<.55){R.yaw+=(MYAW-R.yaw)*k9;R.pit+=(MPIT-R.pit)*k9}else if(L.t<1.35){{const hm=R.hk==='mir'&&L.t>=1.1,ty=sd<0?MLYAW:MRYAW,tp=sd<0?MLPIT:MRPIT;R.yaw+=((hm?(ty+MYAW)/2:ty)-R.yaw)*k9;R.pit+=((hm?(tp+MPIT)/2:tp)-R.pit)*k9}      /* 左侧观察：中镜、左镜、左盲点都转得少一点，总的转动量和右侧观察一样 */if(L.t>1)R.mT2=t}
   else if(R.q[0]==='sho'){R.look=null;mk();krNext()}      /* 右侧观察：看完右镜直接转头看右盲点，中间不回到前方 */
   else{R.yaw+=(0-R.yaw)*k9;R.pit+=(0-R.pit)*k9;if(L.t>1.7){R.look=null;R.yaw=0;R.pit=0;mk();krNext()}}}
  else{if(L.t<.95){R.yaw+=((sd<0?-2.2:2.25)-R.yaw)*Math.min(1,dt*10);R.pit+=(-.03-R.pit)*k9;if(L.t>.6)R.oT2[L.side]=t}
   else{R.yaw+=(0-R.yaw)*Math.min(1,dt*12);R.pit+=(0-R.pit)*k9;if(L.t>1.3){R.oT2[L.side]=t;R.look=null;R.yaw=0;R.pit=0;mk();krNext()}}}}}
// 后车：停在停车线后面等下一次绿灯（简单模式：转完弯后后面没有车）。
// 困难模式：你转完弯开出约 14 米时，后面路口出来一辆车，在左车道快速追上来，打右转灯换到右车道，从右边超过你——你要等它过去再换
function folStep(dt,u){const fo=R.fol;if(fo.gone)return;
 if(DIFF==='hard'&&!fo.go&&!fo.free&&R.light==='g'&&u>uS+2&&fo.u<uS-.5&&!R.crash)fo.go=true;      /* 困难：你开进路口等着转弯时，后面那辆车也跟进来（第二辆跟进路口，生活中常见），等在你后面；你转完它也转，直接转进右车道，从右边超过你——你要等它过去再换 */
 if(!fo.free){if(u>=ce&&!fo.go){fo.v=0;return}      /* 你转走了：它停在停车线后面等 */const gap=u-fo.u-4.6;let vt=Math.max(0,Math.min(11,2.2*(gap-2.5)));
  if(!fo.go)vt=Math.min(vt,Math.sqrt(2*3*Math.max(0,uS-fo.u)));else vt=Math.min(Math.max(vt,0),vGo(fo.u)+(fo.u>ce?3:0));
  if(fo.go&&fo.u<ce-2&&R.OC.some(s=>!s.gone&&!s.stop&&s.z>-8&&s.z<14&&myPathRaw(fo.u)[0]<-3))vt=0;
  if(fo.go&&fo.u>uS-1&&R.peds.some(p=>{if(p.hit)return false;const q=myPathRaw(fo.u),c=pedPos(p,R.t),dx=c[0]-q[0],dz=c[1]-q[1],fw=dx*Math.sin(q[2])+dz*Math.cos(q[2]),lat=dx*Math.cos(q[2])-dz*Math.sin(q[2]);return fw>0&&fw<10&&Math.abs(lat)<2.2}))vt=0;      /* 行人、自行车在它前面：停下让 */
  if(fo.go&&fo.u<uW+1&&R.OC.some(s=>!s.gone&&!s.stop&&s.z>-8&&s.z<14+Math.max(s.cv||0,8)*4.5))vt=Math.min(vt,Math.sqrt(2*3*Math.max(0,uW-fo.u)));      /* 对面直行车还近：它在路口里等（停在等候位置），有空档再转 */      /* 万一：对面有车到了冲突点就停 */
  fo.v=fo.v>vt?Math.max(vt,fo.v-6*dt):Math.min(vt,fo.v+3*dt);fo.u=Math.min(fo.u+fo.v*dt,u-4.6);
  if(fo.go&&fo.u>=ce+2){const q=myPathRaw(fo.u);Object.assign(fo,{free:true,x:q[0],z:TZ,h:-Math.PI/2,lane:'L'});const a=myPath(u),cl=wCars().every(c=>c.o===fo||Math.abs(c.z-TZR)>1.6||Math.abs(c.x-fo.x)>16);if(cl&&!(Math.abs(a[1]-TZR)<2.4&&Math.abs(a[0]-fo.x)<16))fo.lc={t0:R.t,T:2.2}}      /* 转完弯直接开进右车道（不打灯），然后加速从右边超过你 */
  return}
 if(fo.crash){fo.v=Math.max(0,fo.v-9*dt);fo.x-=fo.v*dt;return}
 const a=myPath(u);let vt=19.4;      /* 右边超你的车开到约 70 km/h，很快超过去，你换右车道的机会来得早一些 */
 // 跟前车（你的车在它车道上也算）
 const ahead=[{x:a[0],z:a[1],v:R.v}].concat(wCars().filter(c=>c.o!==fo));
 ahead.forEach(o=>{if(Math.abs(o.z-fo.z)>2.4)return;const al=fo.x-o.x;if(al>0&&al<70)vt=Math.min(vt,Math.sqrt(o.v*o.v+2*4*Math.max(0,al-4.6-Math.max(6,FGAP(o.v)))))});
 // 你在左车道、它追上来了：右车道空着就打右转灯换过去，从右边超过你
 if(!fo.lc&&fo.lane==='L'&&Math.abs(a[1]-TZ)<2&&fo.x-a[0]<40){const clear=wCars().every(c=>c.o===fo||Math.abs(c.z-TZR)>1.6||Math.abs(c.x-fo.x)>16);if(clear){fo.lc={t0:R.t,T:2.6};fo.sig=true}}
 if(fo.lc){const k=Math.min(1,(R.t-fo.lc.t0)/fo.lc.T);if(k>.15&&Math.abs(a[1]-TZR)<2.4&&Math.abs(a[0]-fo.x)<14&&k<.6){fo.lc.t0+=dt}      /* 你也正往右车道换：它先等一下 */
  fo.z=TZ+(TZR-TZ)*qn(k);fo.h=-Math.PI/2+Math.atan((TZR-TZ)*qd(k)/fo.lc.T/Math.max(3,fo.v));if(k>=1){fo.lc=null;fo.lane='R';fo.h=-Math.PI/2;fo.offT=R.t}}
 if(fo.sig&&fo.offT&&R.t-fo.offT>1)fo.sig=false;
 fo.v=fo.v>vt?Math.max(vt,fo.v-6*dt):Math.min(vt,fo.v+2.6*dt);fo.x-=fo.v*dt;
 {const me=[a[0],a[1],a[2],2.3,.95];for(let k=0;k<40&&obbHit(me,[fo.x,fo.z,fo.h,2.3,.95]);k++){fo.x+=.1;fo.v=Math.min(fo.v,R.v)}}      /* 无论如何不会开进你的车里 */
 if(fo.x<-880){fo.gone=true;fo.car.visible=false}}      /* 开到很远（雾里看不见）才去掉，不会在眼前突然消失 */
// ================= 渲染循环 =================
let last=0,fovH=FOVD;
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0),HY=headS(R,dt);last=ts;step(dt);const t=R.t,bl=Math.sin(ts/1000*15)>0;
 R.OC.forEach(s=>{if(s.fly){mcFly(s);s.c.visible=true;return}place(s.c,s.lane,s.z,Math.PI+(s.spin||0));s.c.visible=!s.gone&&s.z<170;if(s.mc&&s.c.userData.wh)s.c.userData.wh.forEach(w=>w.rotation.x+=(s.cv||0)/60/.31)});
 if(R.RT){const q=ORT(R.RT.u);place(R.RT.c,q[0],q[1],q[2]+(R.RT.spin||0));R.RT.c.visible=!R.RT.gone&&!!R.RT.on;R.RT.c.userData.bl.forEach(m=>m.visible=bl&&q[0]>-20)}
 if(R.BK){const q=BKP(R.BK.u);place(R.BK.c,q[0],q[1],q[2]+(R.BK.spin||0));R.BK.c.userData.bl.forEach(m=>m.visible=bl&&q[0]<19)}
 if(R.LC){const q=PK.S.p(R.LC.u);place(R.LC.c,q[0],q[1],q[2]+(R.LC.spin||0));R.LC.c.userData.bl.forEach(m=>m.visible=bl&&q[0]>-19)}
 R.XQ.forEach(q=>{place(q.c,q.x,q.z,q.h+(q.spin||0));q.c.visible=Math.abs(q.x)<880});
 R.SD.forEach(s=>{place(s.c,s.lane,s.z,s.spin||0);s.c.visible=!s.gone&&s.z>-170});
 R.peds.forEach(p=>{const q=p.path(Math.min(p.off+pedD(p,t),Math.min(p.len,p.path.len)-.06));p.o.visible=true;place(p.o,q[0]+(p.ox||0),q[1]+(p.oz||0),q[2],.1);
  if(p.hit){p.o.rotation.order='YXZ';if(p.bike){p.o.rotation.z=Math.min(1.45,(p.o.rotation.z||0)+.12);p.o.position.y=.15}else{p.o.rotation.x=Math.max(-1.45,(p.o.rotation.x||0)-.12);p.o.position.y=.2}return}
  const sp=p.bike?p.sg[0].v:(p.dd!=null&&p.dd===p.ldd?0:pedSeg(p,t).v),s=sp?Math.sin(t*(sp*5+2))*(.45+sp*.1):0,u=p.o.userData;p.ldd=p.dd;
  if(p.bike){u.wh.forEach(w=>w.rotation.x=t*sp/.36);u.l.rotation.x=-.3;u.r.rotation.x=-.3}else{u.l.rotation.x=s;u.r.rotation.x=-s;u.al.rotation.x=-s*.8;u.ar.rotation.x=s*.8}});
 pedSigTick(ts);
 if(R.fol){const fo=R.fol;if(fo.free){place(fo.car,fo.x,fo.z,fo.h+(fo.spin||0));fo.car.visible=!fo.gone;fo.car.userData.bl.forEach(m=>m.visible=!!fo.sig&&bl)}else{const fq=myPathRaw(fo.u);place(fo.car,fq[0],fq[1],fq[2]);fo.car.userData.bl.forEach(m=>m.visible=false)}}
 if(R.AQ){R.AQ.forEach(L=>{const q=PK.N.p(L.u);place(L.c,q[0],q[1],q[2]);L.c.visible=!L.gone;L.c.userData.bl.forEach(m=>m.visible=bl&&q[0]>-19)});R.OA.forEach(L=>{const q=BKP(L.u);place(L.c,q[0],q[1],q[2]);L.c.visible=!L.gone;L.c.userData.bl.forEach(m=>m.visible=bl&&q[0]<19)})}
 if((R.sig||(R.kr&&R.kr.sig))&&playing&&!R.over){const on=Math.sin(ts/1000*9.4)>0;$('sg').style.opacity=on?1:.15;if(on!==loop.sgOn){loop.sgOn=on;tick(on)}}
 const q=myPath(R.u);place(mine,q[0],q[1],q[2]);{const sR=R.kr&&R.kr.sig==='R',on=R.kr?!!R.kr.sig:!!R.sig;if(mine.userData.bl[0]&&(mine.userData.bl[0].position.x<0)!==sR)mine.userData.bl.forEach(m=>m.position.x=-m.position.x);mine.userData.bl.forEach(m=>m.visible=on&&bl)}
 if(view===1){const ln=R.lean||0,h=q[2]+HY.y+yawD-.2*ln,L=R.scT>=0?14:10;cam.fov=Math.min(105,2*Math.atan(Math.tan(fovH*Math.PI/360)/cam.aspect)*180/Math.PI);cam.updateProjectionMatrix();const ox=(.38+.14*ln)*Math.cos(q[2]),oz=(.38+.14*ln)*Math.sin(q[2]),bx0=-q[0]+Math.sin(q[2])*.2,bz0=q[1]-Math.cos(q[2])*.2;const sk=R.crash&&R.t-R.crash.t<.7?(1-(R.t-R.crash.t)/.7)*.12:0;cam.position.set(bx0+ox+(Math.random()-.5)*sk,1.25+(Math.random()-.5)*sk,bz0+oz+(Math.random()-.5)*sk);
  cam.lookAt(-q[0]-Math.sin(h)*L+ox,1.25+L*BASEP+HY.p*L,q[1]+Math.cos(h)*L+oz);
  cockpit.visible=true;cockpit.position.set(bx0,1.25,bz0);cockpit.rotation.y=-q[2];
  const dh=normA(q[2]-lastH)/Math.max(dt,.001);lastH=q[2];wheel.rotation.z+=((Math.max(-2.6,Math.min(2.6,dh*2.4)))-wheel.rotation.z)*Math.min(1,dt*10)}
 else{cockpit.visible=false;if(cam.fov!==62){cam.fov=62;cam.updateProjectionMatrix()}cam.position.set(0,64,-9);cam.lookAt(0,0,-1)}      /* 俯视：固定从本方向（南边）往前看，不能转 */
 $('sp').textContent=Math.round(R.v*3.6);if(cluster)cluster(Math.round(R.v*3.6));
 if(view===1&&((loop.fc=(loop.fc||0)+1)&1)===0){const m=MR[(loop.fc>>1)%MR.length],sa=ren.shadowMap.autoUpdate;cockpit.updateMatrixWorld(true);
  m.c.position.copy(cockpit.localToWorld((m.cp||m.pos).clone()));m.c.lookAt(m.c.position.clone().add(m.dir.clone().transformDirection(cockpit.matrixWorld)));
  cockpit.visible=false;ren.shadowMap.autoUpdate=false;const mv=mine.visible;if(m!==MRI)mine.visible=true;ren.setRenderTarget(m.rt);ren.render(scene,m.c);mine.visible=mv;ren.setRenderTarget(null);ren.shadowMap.autoUpdate=sa;cockpit.visible=true}
 ren.render(scene,cam);requestAnimationFrame(loop)}
if(!MKP){$('bn').style.top='calc(54px + env(safe-area-inset-top,0px))';$('bn').style.display='none';const t=document.createElement('button');t.id='ttl';document.body.appendChild(t);{const O=document.getElementById('ov');if(O){const f=()=>{t.style.visibility=getComputedStyle(O).display!=='none'?'hidden':''};new MutationObserver(f).observe(O,{attributes:true,attributeFilter:['style','class']});f()}}      /* 首页、总结卡片出来时标题按钮先藏起来（不挡卡片上的字） */const m=document.createElement('div');m.id='sitm';document.body.appendChild(m);
 t.onclick=e=>{e.stopPropagation();if(!sitOn())return;sitMenu($('sitm').style.display!=='block')};document.addEventListener('pointerdown',e=>{const m=$('sitm');if(m.style.display==='block'&&!m.contains(e.target)&&e.target.id!=='ttl'&&e.target.id!=='nextSit')sitMenu(false)})}
rs();newRun(false);setView(1);requestAnimationFrame(loop);
const HOME=$('ov').innerHTML;
function bindHome(){document.querySelectorAll('.md').forEach(b=>b.onclick=()=>{DIFF=b.dataset.diff||'easy';LASTK=null;SIT=null;$('ov').style.display='none';newRun(true);playing=true})}
bindHome();
$('hm').onclick=()=>{if(R)R.over=true;playing=false;const o=$('ov');o.innerHTML=HOME;o.style.display='flex';bindHome()};

addEventListener('load',()=>{if(window.SGPAIR)SGPAIR('bs','bt',()=>R.mode==='stop'||R.mode==='enter')});      // 停车／行驶合成一个键
