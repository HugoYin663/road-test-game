const ENDV=typeof LEND!=='undefined'&&!!LEND;      // var=end：右车道到头（没有考官指令，看到黄色警告牌自己换到左道）
const ONLYL=ENDV||/[?&]var=left/.test(typeof location!=='undefined'?location.search:'');      // 只换到左车道（模拟考试：接下来要左转）
if(ONLYL){const r=document.getElementById('bsr'),l=document.getElementById('bsl');if(r)r.style.display='none';if(l)l.style.bottom='calc(14px + env(safe-area-inset-bottom,0px))';}      /* 左侧观察放到左边，在左转灯上面 */      /* 考官让换到左车道：只要左转灯、左侧观察、换线三个键 */
// ============================================================
// lane-change.js — 项目：换线（SMOG：Signal 打灯 → Mirror 看后视镜 → Over shoulder 回头看盲区 → Go 换线）
// ============================================================
// 同向两条车道：左车道 x=1.75（车流约 65 km/h，比你快），右车道 x=5.25（前面的车 60，你后面跟着稍快的车）；你由系统保持 60 km/h
// 路线坐标 (x,z)：x 向右为正，车往 +z 开；画到场景里是 (-x, z)（和其他项目一样）
// 道路、路边、广告牌、阴影都在 lib/road2.js（和「上高速」共用同一条路）
// ---------- 状态 ----------
const mine=car(C[0]);
let R=null,round=0,playing=false,gt=0,view=1,yawD=0,az=2.4,el=.85,drag=false,lx=0,ly=0,DIFF='easy';
const live=[];
const TXT={
 noSig:["换线前没有打转向灯","换线要先打转向灯（Signal），让旁边车道和后面的车知道你要过去，再看后视镜、回头看盲区，最后才换线。"],
 wrongSig:["转向灯打错了方向","你要往哪边换线，就打哪边的转向灯。"],
 sigShort:["转向灯打得太晚","转向灯要提前打，至少闪 3 秒左右（三四下）再开始换线，给别人反应的时间。打灯后马上就换，等于没打。"],
 noMirror:["换线前没有看后视镜","打灯后要先看中间后视镜和要换过去那一侧的外后视镜（Mirror），看清后面和旁边车道的车流。"],
 noShoulder:["没有回头看盲区","后视镜看不到车身侧后方的盲区。换线前一定要回头（Over shoulder）看一眼要换过去那一侧的盲区，确认没有车。"],
 oldShoulder:["回头看盲区后隔太久才换线","回头看盲区要在换线前的最后一刻做，看完马上换。隔了几秒，盲区里可能已经有车开进来了。"],
 unsafeN:["换线时离目标车道的前车太近","要换过去的车道上，那辆车在你斜前方，离你太近。换过去会紧贴在它车尾后面，它一刹车就会追尾。要等它开远一些、留出安全距离再换。"],
 unsafeB:["旁边车道的车就在你旁边（盲区里）还换线","换线那一刻，要换过去的车道上有车和你并排或在你侧后方的盲区里，换过去会撞上它。看后视镜、回头看盲点，确认旁边没有车再换。"],
 unsafeR:["后面的车开过来太近还换线，逼它刹车","要换过去的车道上，后面有车比你快、离你又不够远，你换过去它就得刹车让你。要等它过去，或者等它离你足够远（换过去以后它不用刹车）再换。"],
 unsafeF:["换到前车后面太近","要换过去的车道上，前面的车比你慢、离你太近，换过去你就贴在它后面。要等它和你拉开距离再换。"],
 sigOn:["换完线没有关转向灯","换线完成后要马上关掉转向灯（最晚 5 秒内），否则别人会以为你还要换线或转弯。"],
 noChange:["一直没有完成换线","考官要求换线后，要在安全的时候尽快完成。空档不够可以等，但看到足够的空档就要果断换过去。"],
 lateEnd:["看到右车道到头的标志后，太晚才换线","路边黄色菱形标志（右车道到头）是提前告诉你：前面这条车道要没了。看到它就该开始打灯、看后视镜、回头看盲区，找空档换到左车道，不要拖到车道快收窄了才换。"],
 endStop:["右车道到头了还没换到左车道，被迫减速停车","看到“右车道到头”的黄色标志，就要意识到必须换线。拖到车道没了只能在路上停下来等，后面的车也被你挡住，这是很危险的。"],
 crash:["换线时和旁边车道的车相撞","换线前一定要看后视镜和回头看盲区，确认旁边车道有足够的空档。"]};
const SER=['unsafeN','unsafeB','unsafeR','unsafeF','crash','endStop'];
function newRun(inc){live.forEach(o=>{scene.remove(o);freeObj(o)});live.length=0;if(inc)round++;
 R={t:0,x:LX.R,z:0,h:0,v:V0,lane:'R',lc:null,ph:0,sig:null,sigT:-9,mT:{},oT:{},look:null,yaw:0,pit:0,ev:[],over:false,cars:[],done:{L:false,R:false},lastDone:-9,q:[]};
 const add=(lane,dz,v)=>{const c=car(C[1+Math.random()*8|0]);live.push(c);R.cars.push({c,lane,x:LX[lane],z:dz,vd:v,cv:v})};
 if(ENDV){      // 右车道到头：右道前后都没有车；左道车不多，比你稍快。一半的时候有一辆就在你左后方（盲区里），几秒后从你左边开过去
  const vl=()=>18.3+Math.random()*.9;add('L',30+Math.random()*25,VL);add('L',120+Math.random()*40,VL);
  const bs=Math.random()<.5;let d=bs?-(7+Math.random()*5):-(45+Math.random()*15);add('L',d,bs?19.4+Math.random()*.6:vl());      /* 另一半：左后方 45～60 米有一辆，后视镜里看得到，可以在它前面换过去 */
  while(d>-700){d-=60+Math.random()*35;add('L',d,vl());if(Math.random()<.35){d-=20+Math.random()*4;add('L',d,vl())}}}
 else{
 // 车流都是“一小团车（车距不够）→ 一个合适的空档 → 又一团车”：一开始不合适，过 1～3 辆车后出现空档，错过了又要等下一个
 const vl=()=>18.3+Math.random()*.9,tight=()=>19+Math.random()*4,gapL=()=>62+Math.random()*14;
 // 左车道（约 66–70 km/h）：开头有一辆车在你左后方的盲区附近，后面还跟着 0～2 辆，过去以后才有空档
 [18,45,80,120].forEach(d=>add('L',d+Math.random()*6,VL));
 let d=-(9+Math.random()*3);add('L',d,vl());for(let k=Math.random()*3|0;k>0;k--){d-=tight();add('L',d,vl())}
 while(d>-700){d-=gapL();add('L',d,vl());for(let k=1+(Math.random()*3|0);k>0;k--){d-=tight();add('L',d,vl())}}
 // 右车道：你前面 45 米起是一样 60 的车流
 d=45+Math.random()*8;add('R',d,V0);
 while(d<700){d+=Math.random()<.35?26+Math.random()*8:42+Math.random()*28;add('R',d,V0)}
 // 你后面：先是紧跟着你的 1～3 辆，再往后一团一团的车，平时都和你一样 60；考官说“换回右车道”后它们才加速到 65–70，从右后方跟上来、从你右边开过去
 {const fv=()=>{R.cars[R.cars.length-1].vf=18.1+Math.random()*1.3};let b=-13;for(let k=1+(Math.random()*3|0);k>0;k--){add('R',b,V0);fv();b-=12+Math.random()*4}
  while(b>-450){b-=46+Math.random()*16;for(let k=2+(Math.random()*2|0);k>0;k--){add('R',b,V0);fv();b-=18+Math.random()*4}}}
 }
 // 对面车道的车（只是背景）
 R.opp=[];for(let k=0;k<8;k++){const c=car(C[1+Math.random()*8|0]);live.push(c);R.opp.push({c,x:-(Math.random()<.5?1.75:5.25),z:40+k*45+Math.random()*20})}
 if(ENDV)BB1.visible=false;else putBB(BB1,R.z+55);BB2.visible=false;mine.visible=view===2;setSig(null);banner(ENDV?'':'保持车道，跟着车流行驶','');mk();$('sp').textContent='60'}
function banner(t,col,big){const b=$('bn');b.textContent=t;b.style.color=col||'';if(big){const e=$('cf');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}}      // big：考官指令先在屏幕中间大字闪几下，再缩回上方
function flash(t){const f=$('fl');f.textContent=t;f.style.opacity=1;clearTimeout(flash.h);flash.h=setTimeout(()=>f.style.opacity=0,1800)}
function setSig(s){R.sig=s;R.sigT=R.t;const e=$('sg');e.style.display=s?'block':'none';e.textContent=s==='L'?'⬅':'➡';if(s)tick(true);mk()}
function mk(){const on={sigL:R.sig==='L',sigR:R.sig==='R',obs:!!R.look,mir:(R.look&&R.look.k==='M')||R.q.includes('mir'),mirC:(R.look&&R.look.k==='C')||R.q.includes('mirC'),sho:(R.look&&R.look.k==='O')||R.q.includes('sho'),go:!!R.lc||R.q.includes('go')};const lb=(id,c)=>{const b=document.getElementById(id);if(!b)return;const h=c?'取消换线<small>Cancel</small>':R.q.includes('go')?'换线<small>已按 · 稍等</small>':'换线<small>Go</small>';if(b.innerHTML!==h)b.innerHTML=h};lb('bgo',R.lc&&!R.lc.cancel&&!R.lc.cross);
 {const b=$('bmi'),sd=(R.lc?R.lc.to:other());if(b&&b.dataset.m==='obs'){const h=sd==='L'?'左侧观察<small>中镜·左镜·左盲点</small>':'右侧观察<small>中镜·右镜·右盲点</small>';if(b.innerHTML!==h)b.innerHTML=h}}document.querySelectorAll('.b').forEach(b=>b.classList.toggle('on',!!on[b.dataset.m]))}
const other=()=>R.lane==='R'?'L':'R';      // 只有两条车道：能换的只有另一条
// 错误卡片的配图：出错那一刻从正上方拍一张
let SNC=null;
function snapLC(){try{const cvs=ren.domElement,W=360,H=240;if(!cvs.width)return null;if(!SNC)SNC=new T.PerspectiveCamera(45,1,1,500);SNC.aspect=cvs.width/cvs.height;SNC.updateProjectionMatrix();
 SNC.position.set(-3.5,52,R.z+3);SNC.up.set(0,0,1);SNC.lookAt(-3.5,0,R.z+4);const vc=cockpit.visible,vm=mine.visible;cockpit.visible=false;mine.visible=true;placeMine();ren.render(scene,SNC);cockpit.visible=vc;mine.visible=vm;
 const c2=document.createElement('canvas');c2.width=W;c2.height=H;const sw=Math.min(cvs.width,cvs.height*W/H),sh=sw*H/W;c2.getContext('2d').drawImage(cvs,(cvs.width-sw)/2,(cvs.height-sh)/2,sw,sh,0,0,W,H);return c2.toDataURL('image/jpeg',.82)}catch(e){return null}}
function ev(key){if(R.ev.some(e=>e.key===key))return;const t=TXT[key];R.ev.push({key,title:TT(t[0]),text:t[1],img:snapLC()});coachFlash(TT(t[0]))}
// ---------- 按钮 ----------
function cmd(m){if((m==='mir'||m==='sho')&&R){R.hk=m;R.hkT=R.t}if(!R||R.over||!playing)return;
 if(m==='sigL'||m==='sigR'){const s=m==='sigL'?'L':'R';setSig(R.sig===s?null:s);return}
 if(m==='obs'){if(R.look||R.q.length)return;doAct('mir');R.q.push('sho');return}      // 侧面观察：中镜＋外后视镜，接着回头看盲点
 if(m==='go'&&R.lc){cancelLC();return}      // 换线中再按一下：取消
 if(m==='mir'&&R.lc&&R.look){R.look=null;R.q=R.q.filter(x=>x==='go');doAct('mir');return}      // 换线中再按中、侧镜：马上重新看（不排队）
 if(m==='mirC'){if(R.look||R.q.length){if(R.q.length<3&&!R.q.includes('mirC'))R.q.push(m);mk();return}doAct(m);return}      // 换完线、正常行驶：只看中镜
 if(m==='mir'||m==='sho'||m==='go'){if(R.look||R.q.length){if(R.q.length<3&&!(m==='go'&&R.q.includes('go')))R.q.push(m);mk();return}      /* 换线键只记一次：多按也不会变成“取消换线” */doAct(m)}}      // 手快的玩家：前一个动作（看镜子、看盲点）还没做完就按下一个，记下来，做完一个接着做下一个
function doAct(m){if(m==='go'){if(!R.lc)startChange();else cancelLC();return}if(m==='mir'&&R.lc&&!R.lc.cancel&&(R.t-R.lc.t0)/R.lc.T>=.5)m='mirC';      /* 换线过了一半：按镜子键只看中镜（不再看另一侧的外后视镜） */R.look={k:m==='mirC'?'C':m==='mir'?'M':'O',t:0,side:R.lc?((m==='mir'&&R.lc&&!R.lc.cancel&&(R.t-R.lc.t0)/R.lc.T>=.5)?(R.lc.to==='L'?'R':'L'):R.lc.to):other()};      /* 换线中（G2、G 都一样）：车身过半之前看要去的那一侧，过半以后看原来那一侧 */mk()}
function nextAct(){while(R.q.length&&!R.look){const m=R.q.shift();doAct(m)}mk()}      /* 排着的动作一个接一个做完（“换线”不是转头动作，做完要接着做下一个，否则后面的键会一直亮着、按什么都没反应） */
function cmdUp(m){if(R&&(m==='mir'||m==='mirC'||m==='sho')&&(R.hk===m||(m==='mirC'&&R.hk==='mir')))R.hk=null}
// 空档够不够：旁边／盲区里有车不行；后车比你快、换过去会逼它刹车不行；前车比你慢、离得太近不行（前车比你快、正在开远就没关系）
function gapWhy(to){let w=null;R.cars.forEach(c=>{if(c.lane!==to||w)return;const dz=c.z-R.z,dv=c.cv-R.v;
  if(dz>=1.5&&dz<5.6)w='unsafeN';else if(dz<1.5&&dz>-12)w='unsafeB';      /* 那辆车大半在你前面（斜前方）：离前车太近；并排或在侧后方：盲区 */      /* 并排或在侧后方盲区里 */
  else if(dz<0){const g=-dz-4.6;if(g<Math.max(6,.6*c.cv)+Math.max(0,dv)**2/4)w='unsafeR'}
  else{const g=dz-4.6+dv*2;if(g<Math.max(3,.2*R.v))w='unsafeF'}});return w}
// 换线前的检查：S → M → O → G
function startChange(){const to=other(),t=R.t,X1=LX[to];
 if(!R.sig)ev('noSig');else if(R.sig!==to)ev('wrongSig');else if(t-R.sigT<3)ev('sigShort');      /* 转向灯至少闪 3 秒（约 3 下以上）再开始换线 */
 if(!(R.mT[to]!=null&&t-R.mT[to]<10))ev('noMirror');
 if(!(R.oT[to]!=null&&t-R.oT[to]<10))ev('noShoulder');else if(t-R.oT[to]>2.5)ev('oldShoulder');
 // 空档：换过去以后后车不用刹车、前车不会太近；在旁边（盲区）就一定不行
 if(ENDV&&to==='L'&&R.endT==null&&R.z>LEND.Z0-20)ev('lateEnd');
 R.lc={from:R.lane,to,x0:R.x,x1:X1,t0:t,T:5.5};mk()}      /* 空档够不够：等车轮压到车道线那一刻再判（压线前发现有车，可以取消） */
// 取消换线：车轮还没压到车道线时可以反悔，开回原车道中间（不算换线、不算错）
function cancelLC(){const L=R.lc;if(!L||L.cancel||L.cross)return;R.lc={from:L.from,to:L.from,x0:R.x,x1:LX[L.from],t0:R.t,T:1.6,cancel:true};flash('取消换线，回到原车道');mk()}
// ---------- 每一帧 ----------
function occ(lane){return Math.abs(R.x-LX[lane])<2.7}      // 你的车身占着这条车道
let R0KEY=null;function mirKey(){const lp=R.lc&&!R.lc.cancel?(R.t-R.lc.t0)/R.lc.T:0,k=lp>=.5||(!R.lc&&R.lastDone>0&&!(R.sig&&R.sigT>R.lastDone))?'mirC':'mir';      /* 换线过了一半就算换完；换完后再打转向灯（准备下一次）才变回中、侧镜 */if(k===R0KEY)return;R0KEY=k;if(R.hk==='mir')R.hk=null;const b=document.getElementById('bmi');if(!b)return;b.dataset.m=k;b.innerHTML=k==='mirC'?TT('中镜')+'<small>Centre mirror</small>':TT('中、侧镜')+'<small>Mirrors</small>';try{mk()}catch(e){}}      /* 换完线、正常行驶时镜子键是“中镜”；一打转向灯（准备下一次换线）又变回“中、侧镜” */
function step(dt){if(!playing||R.over)return;R.t+=dt;gt=R.t;const t=R.t;mirKey();
 // 考官指令（右车道到头：没有指令，一开始就算在“该换线”这一段）
 if(ENDV&&R.ph===0){R.ph=1;R.p1=t}
 if(R.ph===0&&t>=3&&R.z>BB1.position.z+2){      /* 先开过第一块广告牌，考官再发指令 */R.ph=1;R.p1=t;banner('考官：当安全时，换到左车道','#ffe27a',1)}
 if(R.ph===1&&R.done.L){if(ONLYL){R.ph=4;R.p4=t;banner('','');putBB(BB2,R.z+110,1);R.bbz=R.z+110}else{R.ph=2;R.p2=t}}      /* 模拟考试里（var=left）：只换到左车道，准备下一个路口左转 */
 if(R.ph===2&&t>=R.p2+2){R.ph=3;R.p3=t;banner('考官：当安全时，换回右车道','#ffe27a',1);R.cars.forEach(c=>{if(c.vf)c.vd=c.vf})}      /* 换好约 2 秒后发指令；这时你右后方的车才开始加速、慢慢跟上来 */
 if(R.ph===3&&R.done.R){R.ph=4;R.p4=t;banner('','');putBB(BB2,R.z+110,1);R.bbz=R.z+110}      /* 两次换线都做完：前面出现第二块广告牌，开过它再出结果 */
 if(R.ph===1&&!R.lc&&(ENDV?(R.endT!=null&&t>R.endT+25):t>R.p1+45)){if(!ENDV)ev('noChange');finish();return}
 if(R.ph===3&&!R.lc&&t>R.p3+45){ev('noChange');finish();return}
 if(R.ph===4&&(R.z>R.bbz-40&&t>R.p4+3||t>R.p4+12)){finish();return}      /* 广告牌还在前面约 40 米时结束 */
 // 你的车：保持 60，前面有车太近就跟车
 let vt=V0;R.cars.forEach(c=>{if(!occ(c.lane))return;const g=c.z-R.z-4.6;if(g>-2&&g<60)vt=Math.min(vt,Math.sqrt(c.cv*c.cv+2*4*Math.max(0,g-Math.max(8,FGAP(c.cv)))))});
 if(ENDV&&R.lane==='R'&&!(R.lc&&R.lc.to==='L')){const d=LEND.Z0+12-R.z;vt=Math.min(vt,Math.sqrt(2*3.5*Math.max(0,d)));if(d<35&&R.endT==null){R.endT=t;ev('endStop')}}      /* 车道到头还没换过去：只能刹车停在收窄的地方 */
 if(R.crash)vt=0;R.v=R.v>vt?Math.max(vt,R.v-(R.crash?9:5)*dt):Math.min(vt,R.v+1.5*dt);R.z+=R.v*dt;
 if(R.lc){const L=R.lc,k=Math.min(1,(t-L.t0)/L.T),s=k*k*k*(10-15*k+6*k*k),dx=(L.x1-L.x0)*30*k*k*(1-k)*(1-k)/L.T;      /* 平顺曲线：方向盘慢慢打、慢慢回，最大偏角约 4° */R.x=L.x0+(L.x1-L.x0)*s;R.h=Math.atan2(dx,Math.max(1,R.v));
  if(!L.cancel&&!L.cross&&Math.abs(R.x-L.x0)>.8){L.cross=1;const why=gapWhy(L.to);if(why)ev(why);mk()}      /* 车轮压到车道线：这时候再判空档（之后不能取消） */
  if(k>=1){R.lc=null;R.h=0;R.x=L.x1;R.lane=L.to;if(!L.cancel){R.done[L.to]=true;R.lastDone=t}mk()}}
 // 换完线：转向灯要关
 if(!R.lc&&R.sig&&R.lastDone>0&&t-R.lastDone>5&&R.sigT<R.lastDone)ev('sigOn');
 // 看后视镜／回头看盲区
 if(R.look){const L=R.look,k9=Math.min(1,dt*12),sd=L.side==='L'?-1:1;if(R.hk&&R.t-(R.hkT||0)>4)R.hk=null;      /* 按住最多算 4 秒：手机上偶尔收不到松手，不能让头一直定住、后面的动作全卡住 */L.t+=dt*LOOKK*(L.k==='M'&&L.t<1.35?MSLOW:1);if(L.k==='M'&&R.hk==='mir'&&L.t>1.2)L.t=1.2;if(L.k==='O'&&R.hk==='sho'&&L.t>.9)L.t=.9;      /* 按住“中、侧镜”：头停在中镜和侧镜之间，两面镜子都看得到；按住“盲点”：一直回头看着 */
  if(L.k==='C'){if(L.t<.55){R.yaw+=(MYAW-R.yaw)*k9;R.pit+=(MPIT-R.pit)*k9}else{R.yaw+=(0-R.yaw)*k9;R.pit+=(0-R.pit)*k9;if(L.t>.95){R.look=null;R.yaw=0;R.pit=0;mk();nextAct()}}}      /* 只看中镜 */
  else if(L.k==='M'){if(L.t<.55){R.yaw+=(MYAW-R.yaw)*k9;R.pit+=(MPIT-R.pit)*k9}else if(L.t<1.35){{const hm=R.hk==='mir'&&L.t>=1.1,ty=sd<0?MLYAW:MRYAW,tp=sd<0?MLPIT:MRPIT;R.yaw+=((hm?(ty+MYAW)/2:ty)-R.yaw)*k9;R.pit+=((hm?(tp+MPIT)/2:tp)-R.pit)*k9}      /* 左侧观察：中镜、左镜、左盲点都转得少一点，总的转动量和右侧观察一样 */      /* 视线落在外后视镜上，镜子完整地出现在画面偏左（或偏右）一点，不被按钮挡住 */if(L.t>1)R.mT[L.side]=t}
   else if(R.q[0]==='sho'){R.look=null;mk();nextAct()}      /* 侧面观察：看完外后视镜直接转头看盲点，中间不回到前方 */
   else{R.yaw+=(0-R.yaw)*k9;R.pit+=(0-R.pit)*k9;if(L.t>1.7){R.look=null;R.yaw=0;R.pit=0;mk();nextAct()}}}
  else{if(L.t<.95){R.yaw+=((sd<0?-2.2:2.25)-R.yaw)*Math.min(1,dt*10);R.pit+=(-.03-R.pit)*k9;if(L.t>.6)R.oT[L.side]=t}
   else{R.yaw+=(0-R.yaw)*Math.min(1,dt*12);R.pit+=(0-R.pit)*k9;if(L.t>1.3){R.oT[L.side]=t;R.look=null;R.yaw=0;R.pit=0;mk();nextAct()}}}}      /* 看盲点：从头转回前方那一刻开始计时 */
 // 其他车：保持自己的速度，跟前车（你的车在它的车道上时也算前车）；你切到它前面太近时它会刹车、按喇叭
 if(ENDV&&R.endT!=null&&t>R.endT+5&&!R.ydOn&&R.v<.5){const b=R.cars.filter(c=>c.lane==='L'&&c.z<R.z-24&&c.z>R.z-160).sort((p,q)=>q.z-p.z)[0];if(b){R.ydOn=1;b.yd=true}}      /* 你停在车道尽头等了几秒：左道后面来的车减速停下，让你进去 */
 R.cars.forEach(c=>{  if(c.crash){c.cv=Math.max(0,c.cv-9*dt);c.z+=c.cv*dt;return}
  let vt=c.vd;R.cars.forEach(o=>{if(o===c||o.lane!==c.lane)return;const g=o.z-c.z-4.6;if(g>-1&&g<70)vt=Math.min(vt,Math.sqrt(o.cv*o.cv+2*4*Math.max(0,g-Math.max(7,FGAP(o.cv)))))});
  if(occ(c.lane)){const g=R.z-c.z-4.6;if(g>-1&&g<70){const need=Math.sqrt(R.v*R.v+2*4*Math.max(0,g-6));if(need<vt){vt=need;if(c.cv-R.v>.5&&(c.cv*c.cv-R.v*R.v)/(2*Math.max(.5,g-2))>3.2&&!c.hk&&(R.lc||t-R.lastDone<3)){c.hk=true;honk()}      /* 只有你切到它前面时它才按喇叭 */}}}
  if(c.yd){if(R.lane==='L'||R.done.L)c.yd=false;else vt=Math.min(vt,Math.sqrt(2*3*Math.max(0,R.z-17-c.z)))}      // 让你进来的车：停在你左后方，等你换过去
  const dec=occ(c.lane)&&R.z>c.z?8:5;c.cv=c.cv>vt?Math.max(vt,c.cv-dec*dt):Math.min(vt,c.cv+1.8*dt);c.z+=c.cv*dt});
 R.opp.forEach(o=>{o.z-=V0*dt;if(o.z<R.z-160){let z=R.z+260+Math.random()*80;while(R.opp.some(p=>p!==o&&p.x===o.x&&Math.abs(p.z-z)<14))z+=15;o.z=z}});      /* 对面车重新出现时，同一车道上不和别的车叠在一起 */
 // 相撞
 if(!R.crash){const me=[R.x,R.z,R.h,2.3,.95];const H=R.cars.find(c=>obbHit(me,[c.x,c.z,0,2.3,.95]));
  if(H){H.crash=true;H.spin=(R.x>H.x?-1:1)*.12;R.crash={t,H};R.lc=null;R.h=0;crashSnd();ev("crash")}}
 if(R.crash&&R.crash.H){const H=R.crash.H;for(let k=0;k<40&&obbHit([R.x,R.z,R.h,2.3,.95],[H.x,H.z,H.spin||0,2.3,.95]);k++)R.x+=(R.x>H.x?1:-1)*.05}      /* 撞上以后两辆车分开（刚好碰着），不会叠在一起滑 */
 if(R.crash&&t-R.crash.t>3){finish();return}}
function finish(){if(R.over)return;R.over=true;setSig(null);const o=$('ov');let h;
 if(!R.ev.length)h='<h2>驾驶总结</h2><div class="st">★★★</div><p>'+(ENDV?'提前看到右车道到头的标志，打灯、看后视镜、回头看盲区，找够空档换到了左车道，做得很好。':'打灯、看后视镜、回头看盲区、找够空档再换线，两次换线都做得很好。')+'</p>';
 else h='<h2>驾驶总结</h2><p>这一趟有 '+R.ev.length+' 处需要注意：</p><div class="cards">'+R.ev.map(e=>`<div class="card">${e.img?`<img src="${e.img}">`:''}<b>${e.title}${SER.includes(e.key)?'<span class="tag s">严重</span>':'<span class="tag">扣分项</span>'}</b><span>${e.text}</span></div>`).join('')+'</div>';
 if(typeof ADS!=='undefined')h+=ADS.credit();
 o.innerHTML=`<div class="pn">${h}<br><button id="again">再来一次</button> <button id="home" style="background:#6b7280">返回选择</button></div>`;o.style.display='flex';
 $('again').onclick=()=>{o.style.display='none';newRun(true);playing=true};$('home').onclick=()=>{o.innerHTML=HOME;o.style.display='flex';bindHome()}}
// ================= 渲染循环 =================
let last=0,fovH=FOVD;
MRL.rt.setSize(512,256);MRR.rt.setSize(512,256);
// 外后视镜的视野按真实的平面镜来：左镜水平约 16°（里侧刚好看到一点自己的车身），右镜约 24°。
// 旁边车道的车离你侧后方很近时（车头在你后面约 1～9 米），镜子里看不到它——这就是盲区，只有回头看盲点才看得到；再往前开到你正侧面，从侧窗就能看到
{const vf=h=>2*Math.atan(Math.tan(h/2*Math.PI/180)/2)*180/Math.PI;MRL.c.fov=vf(16);MRL.dir.set(Math.sin(3.6*Math.PI/180),-.03,-1).normalize();MRR.c.fov=vf(24);MRR.dir.set(-Math.sin(7.6*Math.PI/180),-.03,-1).normalize();[MRL,MRR].forEach(m=>m.c.updateProjectionMatrix())}      // 外后视镜画面清楚一些（专门看后视镜时会放大）
function placeMine(){place(mine,R.x,R.z,R.h);mine.userData.bl.forEach(m=>{m.position.x=(R.sig==='R'?-1:1)*Math.abs(m.position.x)})}
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0),HY=headS(R,dt);last=ts;step(dt);const bl=Math.sin(ts/1000*15)>0;
 R.cars.forEach(c=>{if(c.lane&&!c.crash)c.x=LX[c.lane];place(c.c,c.x,c.z,c.spin||0);c.c.visible=Math.abs(c.z-R.z)<420});
 R.opp.forEach(o=>place(o.c,o.x,o.z,Math.PI));
 placeMine();mine.userData.bl.forEach(m=>m.visible=!!R.sig&&bl);fadeBB(BB2);
 sunFollow(R.z+20);
 if(R.sig&&playing&&!R.over){const on=Math.sin(ts/1000*9.4)>0;$('sg').style.opacity=on?1:.15;if(on!==loop.sgOn){loop.sgOn=on;tick(on)}}
 const q=[R.x,R.z,R.h];
 if(view===1){const h=q[2]+HY.y+yawD,L=R.look?6:10,fT=FOVD;      /* 看镜子、看盲点都不再放大画面（和其他场景的右侧观察一样，只转头） */fovH+=(fT-fovH)*Math.min(1,dt*3.5);      /* 看后视镜时视线集中在镜子上：画面放大，镜子变大 */cam.fov=Math.min(105,2*Math.atan(Math.tan(fovH*Math.PI/360)/cam.aspect)*180/Math.PI);cam.updateProjectionMatrix();
  const ox=.38*Math.cos(q[2]),oz=.38*Math.sin(q[2]),bx0=-q[0]+Math.sin(q[2])*.2,bz0=q[1]-Math.cos(q[2])*.2;const sk=R.crash&&R.t-R.crash.t<.7?(1-(R.t-R.crash.t)/.7)*.12:0;
  cam.position.set(bx0+ox+(Math.random()-.5)*sk,1.25+(Math.random()-.5)*sk,bz0+oz+(Math.random()-.5)*sk);
  cam.lookAt(-q[0]-Math.sin(h)*L+ox,1.25+L*BASEP+HY.p*L,q[1]+Math.cos(h)*L+oz);
  cockpit.visible=true;cockpit.position.set(bx0,1.25,bz0);cockpit.rotation.y=-q[2];
  const dh=normA(q[2]-lastH)/Math.max(dt,.001);lastH=q[2];wheel.rotation.z+=((Math.max(-2.6,Math.min(2.6,dh*2.4)))-wheel.rotation.z)*Math.min(1,dt*10)}
 else{cockpit.visible=false;if(cam.fov!==62){cam.fov=62;cam.updateProjectionMatrix()}cam.position.set(-3.5,42,R.z-26);cam.lookAt(-3.5,0,R.z+14)}      /* 俯视：跟着你的车，从后上方往前看 */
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
