// ============================================================
// lib/intro.js — 各场景开始卡片：只留标题、简单的模式按键；“本局说明”只讲这一项的交规和路权
// （简单／困难是什么意思、按键怎么理解，统一放在首页“单项练习”上面说明）
// ============================================================
(function(){
const EN=(()=>{try{const l=window.MST?MST.lang():localStorage.getItem('rt_lang');return l==='en'||l==='fr'}catch(e){return false}})();
const Q=location.search,F=(location.pathname.split('/').pop()||'').replace('.html','');
const K=F==='straight'?(/var=red/.test(Q)?'straight-red':'straight-green'):F==='stop-left'&&/var=nostop/.test(Q)?'stop-nostop':F;
// 每条：[中文, English]
const R={
'exit':[['停车场车道上的车和行人优先：出车位、车头进车道前先停下看，有车有人先让。','Traffic and pedestrians in the parking aisle have the right of way: stop and look before backing out and before your nose enters the aisle.'],
 ['有车正在倒车出车位，停下等它。','If a car is backing out, stop and wait.'],
 ['车道尽头转进通道：让通道上的车和人行道上的行人。','At the end of the aisle, yield to cars in the main lane and to pedestrians on the sidewalk.'],
 ['上大路左转：让大路两个方向的车，也让对面右转进来的车。停在看得清大路的位置。','Turning left onto the road: yield to traffic both ways and to oncoming right-turners. Stop where you can see the road clearly.']],
'green-arrow':[['绿色左转箭头：对面是红灯，可以直接左转（仍要留意闯红灯的车和行人）。','Green left arrow: oncoming traffic has a red, so you may turn (still watch for red-light runners and pedestrians).'],
 ['箭头变黄：能安全停住就停，不要再进路口。','Arrow turns amber: stop if you can do so safely; don\'t enter.'],
 ['箭头没了只剩绿灯：就是普通绿灯左转，要让对面直行车和行人。','Arrow gone, plain green: an ordinary left turn — yield to oncoming traffic and pedestrians.'],
 ['停在停车线后，不压人行横道。','Stop behind the stop line, off the crosswalk.']],
'green-left':[['绿灯左转要让：对面直行车、对面右转车、直行的自行车、过街的行人。','Turning left on green, yield to oncoming through traffic, oncoming right-turners, cyclists and pedestrians.'],
 ['路口里没车在等时，开进路口等候，车轮朝正前方；前车还在路口里等，你就停在停车线后。','If no one is waiting in the intersection, pull in and wait with wheels straight; if a car is already waiting there, stay behind the line.'],
 ['已经在路口里、灯变黄变红：尽快完成转弯。还没进路口：不能再进。','Already in the intersection when the light changes: complete the turn. Not yet in: don\'t enter.'],
 ['不要转到一半停在对面车道上。','Never stop half-way across oncoming lanes.']],
'green-right':[['绿灯右转要让过街的行人，也要让右后方直行上来的自行车。','Turning right on green, yield to pedestrians and to cyclists coming up on your right.'],
 ['绿灯时你右转比对面左转车优先，不用让它；黄灯时还在路口里清场的左转车，要让它先走。','On green your right turn has priority over an oncoming left-turner; on amber, let a left-turner clearing the intersection go first.'],
 ['黄灯能安全停住就停。','Amber: stop if you can do so safely.'],
 ['听到警笛、看到警车：靠右停车让路，过去后再观察路口。','Emergency vehicle: pull right and stop; check the intersection again before moving.']],
'headin':[['进停车场：让人行道上的行人。','Entering the lot, yield to pedestrians on the sidewalk.'],
 ['在通道里左转进车道：让对面开过来的车。','Turning left into an aisle, yield to oncoming cars.'],
 ['转进车位前转头看那一边，让超上来的车。','Before turning into the spot, look over that shoulder and let any passing car go.'],
 ['倒车调整前先看后方，等行人完全走出倒车路线。','Before reversing, check behind and wait until pedestrians are clear.'],
 ['车头朝里，停在车位中间、摆正，挂 P。','Front in, centred and straight, then shift to Park.']],
'highway-off':[['出口前提早换进出口车道：打灯、看镜子、回头看盲点，后车要离得够远，不能逼它刹车。','Move into the exit lane early: signal, mirrors, shoulder check — never force the car behind to brake.'],
 ['在高速主路上不要减速，进了出口车道再减速；匝道弯道按建议速度。','Don\'t slow down on the highway; slow down in the exit lane and take the ramp at the advisory speed.'],
 ['跟车至少 2 秒。','Keep at least 2 seconds behind the car ahead.'],
 ['G 牌：高速上大约每 5～10 秒看一次中镜。','G test: glance at the centre mirror about every 5–10 seconds.']],
'highway-pol':[['路边停着亮灯的警车或紧急车辆：减速，并尽量换到隔开一条车道（Move Over）。','Stopped emergency vehicle with lights on: slow down and move over a lane if you safely can.'],
 ['完全超过它以后再换回右车道。','Return to the right lane only after you have fully passed it.']],
'highway-on':[['在加速车道里把车速加到接近车流，找空档并入；实线处不能并。','Use the acceleration lane to match traffic speed, then merge into a gap — not across the solid line.'],
 ['加速车道后半段、车速合适时，主路上的车应当让你；但不能逼它急刹。','Late in the lane at the right speed, highway traffic should let you in — but never force anyone to brake hard.'],
 ['并入、换线前：打灯、看镜子、回头看盲点；还要留意再隔一条车道往同一位置换的车。','Before merging or changing lanes: signal, mirrors, shoulder check — and watch the lane beyond for cars moving into the same spot.'],
 ['并入后跟车至少 2 秒，不要比车流慢太多。','After merging keep 2 seconds back and don\'t drive much slower than traffic.']],
'hill-park':[['靠边前：打右转灯、看后视镜、看右盲点。','Before pulling over: signal right, mirrors, right shoulder check.'],
 ['下坡有路缘：车轮转向路缘。上坡有路缘：车轮转离路缘，让车轮抵住路缘。没有路缘：车轮转向路边。','Downhill with a curb: wheels toward the curb. Uphill with a curb: wheels away, resting against it. No curb: wheels toward the edge.'],
 ['停好挂 P、拉手刹；离开前打左转灯、看左后方。','Park and set the brake; before leaving signal left and check over your left shoulder.']],
'lane-change':[['换线：看后视镜、打灯、回头看盲点，确认后车离得够远再换。','Lane change: mirrors, signal, shoulder check, and make sure the car behind is far enough back.'],
 ['盲区里有车不能换；不能逼后车刹车，也不要插到前车后面太近。','Never move with a car in your blind spot, force the car behind to brake, or cut in close ahead.'],
 ['看到车道到头的标志就提早换。换完关转向灯。','Move over early when you see a lane-ends sign. Cancel the signal afterward.']],
'parallel':[['靠边前打右转灯、看后视镜；停在参考车旁边，隔约 1 米。','Signal right and check mirrors; stop beside the reference car about 1 m away.'],
 ['倒车前做 360° 观察，倒车时一直观察；有自行车过来先停下让它。','Do a 360° check before reversing and keep looking; stop for cyclists.'],
 ['停好离路缘 30 厘米以内、平行、居中，调整不超过两次；挂 P。','Finish within 30 cm of the curb, parallel and centred, in no more than two corrections; then Park.']],
'red-right':[['红灯右转一定要先完全停住（full stop），停在停车线后；没有停车线就停在人行横道前。','Right on red: come to a full stop behind the stop line (or before the crosswalk if there is none).'],
 ['停稳后再走：要让横向直行车、过街行人、自行车，也要让对面绿灯左转的车。','Then go only when clear: yield to cross traffic, pedestrians, cyclists and oncoming left-turners on green.'],
 ['视线被挡时，慢慢往前挪着看。','If your view is blocked, creep forward to see.']],
'residential':[['靠边前打右转灯、看后视镜、看右盲点；离开前打左转灯、看左后方。','Before pulling over: signal right, mirrors, shoulder check; before leaving: signal left, check left shoulder.'],
 ['坡道停车：下坡有路缘车轮转向路缘；上坡有路缘车轮转离路缘；没有路缘转向路边。','Hill parking: downhill with curb, wheels toward it; uphill with curb, wheels away; no curb, toward the edge.'],
 ['三点调头：开始前看后方；有车来先让，不要挡住它；三步内完成。','Three-point turn: check behind first, yield to any traffic, finish in three moves.'],
 ['平行停车：倒车前 360° 观察；离路缘 30 厘米以内、平行。','Parallel parking: 360° check before reversing; finish parallel within 30 cm of the curb.']],
'stall':[['倒车前先看后方；车道上有车过来，停下让它先过。','Check behind before reversing; stop for cars coming along the aisle.'],
 ['停在车位中间、摆正、和两边的车对齐，车头不伸出来；调整不超过两次；挂 P。','Centred, straight and in line with the cars beside you, nose not sticking out; no more than two corrections; then Park.']],
'stop-4way':[['四面停牌：每个方向都要完全停车。','All-way stop: every direction must come to a full stop.'],
 ['按到达先后走；同时到达，让右边的车先走。','Go in order of arrival; if you arrive together, the car on the right goes first.'],
 ['转弯前让人行横道上的行人。','Yield to pedestrians in the crosswalk before turning.']],
'stop-left':[['停牌一定要完全停车，停在停车线前（没有线就停在人行横道前）。','At a stop sign come to a full stop at the line (or before the crosswalk).'],
 ['横路上的车没有停牌，比你优先：左右来车都要让，空档够再走。','Cross traffic has no stop sign and has priority: wait for a safe gap both ways.'],
 ['左转还要让对面直行车和人行横道上的行人。有安全空档就走，不要一直等。','Turning left, also yield to oncoming traffic and pedestrians. When it is safe, go — don\'t wait needlessly.']],
'stop-nostop':[['没有停牌的路口：对面直行车优先，左转要让它。','Uncontrolled intersection: oncoming through traffic has priority over your left turn.'],
 ['对面右转的车也比你优先：哪怕你先到路口，也要等它转走再左转。','Oncoming right-turners also go before you: even if you got there first, wait until they have turned.'],
 ['让你要转进去那条路人行横道上的行人。','Yield to pedestrians on the road you are turning into.']],
'straight-green':[['接近路口看后视镜；进路口前左右观察，确认没有闯红灯的车和还在过街的人。','Check your mirror approaching the intersection; look left and right before entering for red-light runners and pedestrians.'],
 ['绿灯直行保持车速，不要无故减速；跟车至少 2 秒。','Keep your speed through a green — don\'t slow for no reason; stay 2 seconds back.']],
'straight-red':[['减速前看后视镜；停在能看到前车后轮着地的地方。','Check your mirror before slowing; stop where you can see the rear tires of the car ahead touching the road.'],
 ['绿灯后及时起步，过了路口加速到车流速度。','When it turns green, move off promptly and speed up to traffic after the intersection.']],
'three-point':[['靠边前打右转灯、看后视镜、看右盲点。','Before pulling over: signal right, mirrors, right shoulder check.'],
 ['开始调头前做 360° 观察；每次倒车前看后方。','Do a 360° check before starting; look behind before each reverse.'],
 ['路上有车来先让，不要挡住它；三步内调过来，车轮不碰路缘。','Yield to any traffic and don\'t block it; finish in three moves without touching the curb.']],
};
const LBL={'练习':['简单','Easy'],'困难模式':['困难','Hard'],'标准':['简单','Easy'],'考试模式':['考试','Exam'],'分步练习':['分步','Step by step'],'开始练习':['开始','Start']};
function apply(){const pn=document.querySelector('#ov .pn');if(!pn||pn.dataset.intro)return;pn.dataset.intro=1;
 const h=pn.querySelector('h2');if(h){h.textContent=h.textContent.replace(/\s*·\s*3D.*$/,'')}document.title=document.title.replace(' · 3D','');
 [...pn.children].forEach(e=>{if(e.tagName==='P')e.remove()});      // 标题下面的描述、底部的参考说明都去掉
 pn.querySelectorAll('.md').forEach(b=>{const s=b.querySelector('span');if(s)s.remove();const bb=b.querySelector('b');if(bb){const t=bb.textContent.trim();const L=LBL[t];if(L)bb.textContent=EN?L[1]:L[0]}});      // 模式按键只留名字
 const d=pn.querySelector('details');const rs=R[K];
 if(d){if(!rs){d.remove();return}const sm=d.querySelector('summary');if(sm)sm.textContent=EN?'Rules for this skill':'本局说明';let box=d.querySelector('div');if(!box){box=document.createElement('div');d.appendChild(box)}box.style.textAlign='left';
  box.innerHTML='<ul style="margin:6px 0 4px;padding-left:20px;line-height:1.5">'+rs.map(r=>'<li>'+(EN?r[1]:r[0])+'</li>').join('')+'</ul>'}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(apply,0));else setTimeout(apply,0);
window.INTRO_RULES=R})();
