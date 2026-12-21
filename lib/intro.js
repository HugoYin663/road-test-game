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
"exit":[["驶出停车位：按照考官指令操作，正确使用转向灯，充分观察周围交通状况，保持安全车距，确认安全后驶出。","Leaving the spot: follow the examiner's instructions, signal correctly, check all around, keep a safe distance and pull out only when it is safe."],
 ["停车场安全：停车场内行驶时，主动礼让行人及享有优先路权的车辆，留意周围潜在危险。视野受限时，应减速慢行、谨慎驾驶。","Parking-lot safety: yield to pedestrians and to vehicles with the right-of-way, and watch for hazards. Where your view is blocked, slow down and drive carefully."]],
"green-arrow":[["绿色左转箭头：拥有受保护的左转路权，对向直行车辆面对红灯，可直接左转。但仍须留意行人及可能闯红灯的车辆，确认安全后通行。","Green left arrow: a protected left turn — oncoming traffic has a red, so you may turn. Still watch for pedestrians and red-light runners, and go when it is safe."],
 ["箭头变黄：表示左转信号即将结束；能够安全停车时，应在停止线内停车，不得抢行。","Arrow turns amber: the arrow is ending; if you can stop safely, stop behind the stop line — don't rush through."],
 ["箭头消失，仅剩圆形绿灯：转为普通绿灯左转，必须礼让对向直行及右转车辆和行人，确认安全间隙后再转弯。","Arrow gone, solid green only: an ordinary left turn — yield to oncoming through and right-turning traffic and to pedestrians, and turn only in a safe gap."],
 ["箭头消失，变为红灯：停止左转，在停止线前停车，等待下一次允许左转的信号。","Arrow gone, light turns red: don't turn; stop behind the stop line and wait for the next left-turn signal."]],
"green-left":[["礼让与观察：绿灯左转时，必须礼让对向直行及右转车辆，以及左侧横穿的行人和自行车，确认有足够安全间隙后再转弯。","Yield and look: turning left on green, yield to oncoming through and right-turning traffic and to pedestrians and cyclists crossing, and turn only in a safe gap."],
 ["路口内待转：路口内没有其他左转车辆等候时，在确认安全后驶入路口待转，保持车轮正直；若前车已在路口内等待，应停在停止线后，不得占用路口。","Waiting in the intersection: if no other left-turner is waiting there, pull into the intersection when safe, wheels straight; if a car is already waiting there, stay behind the stop line."],
 ["绿灯变黄或红灯：已进入路口待转的车辆，应在确认安全后尽快完成左转并驶离路口；尚未进入路口的车辆，不得因抢行而驶入。","Light turns amber or red: if you are already in the intersection, complete the turn as soon as it is safe; if you are not, don't enter."]],
"green-right":[["绿灯右转：礼让右侧行人及自行车。","Right turn on green: yield to pedestrians and cyclists on your right."],
 ["右转与左转：绿灯时，右转车优先于对向左转车；黄灯时，礼让仍在路口内的左转车辆先行驶离。","Right vs. left turn: on green, your right turn has priority over an oncoming left-turner; on amber, let a left-turner still in the intersection clear first."],
 ["绿灯变黄灯：能安全停车时，应在停止线内停车。","Green turns amber: stop behind the stop line if you can do so safely."],
 ["应急车辆避让：听到警笛或看到执行紧急任务的应急车辆（警车/救护车/消防车），尚未进入路口的车辆应停车避让，确保路口畅通。在路口，无论你从哪个方向来、信号灯是红是绿，都要这样避让。","Emergency vehicles: when you hear a siren or see an emergency vehicle (police, ambulance, fire), stop and yield if you have not entered the intersection, keeping it clear. At an intersection, do this whichever direction you come from and whatever colour your light is."]],
"headin":[["停车场行驶：在停车场内行驶时，应主动礼让行人及享有优先路权的车辆，时刻留意潜在冲突与危险。视野受限时，应减速慢行、谨慎驾驶。","Driving in a lot: yield to pedestrians and to vehicles with the right-of-way, and watch for conflicts and hazards. Where your view is blocked, slow down and drive carefully."],
 ["倒车调整：如需倒车，应遵循安省路考倒车要求，保持极低车速，并持续进行360度观察，确保周围安全。","Reversing to adjust: if you need to back up, follow the Ontario road-test rules — keep a very low speed and keep checking 360° around you."]],
"highway-off":[["进入驶出车道：根据考官指令驶出高速，提前观察并打转向灯；如设有专用驶出车道，应在车道起点安全驶入。","Into the exit lane: exit as the examiner directs; look ahead and signal early, and where there is an exit lane, move into it safely at its start."],
 ["控制车速：进入匝道前，应根据车流及限速合理控制车速；驶入匝道后，根据弯道弧度适当减速。","Speed: before the ramp, keep a speed that suits traffic and the limit; once on the ramp, slow down to suit the curve."],
 ["观察与信号：全程注意观察周围交通状况，正确使用转向灯，确保安全驶离高速。","Look and signal: keep watching the traffic around you and signal correctly until you have safely left the highway."]],
"highway-pol":[["应急车辆：遇到警车、消防车、救护车等执行紧急任务的车辆，应优先变道至相隔一条车道的位置；待完全驶过后，再安全并回原车道。如无法安全变道，应减速慢行，谨慎通过。","Emergency vehicles: for a police car, fire truck or ambulance stopped on duty, move over so there is a lane between you, and return only after you have fully passed. If you can't move over safely, slow down and pass with care."],
 ["作业车辆（2027年1月1日起）：自该日起，避让规定扩大至停在路边、亮黄色闪灯的道路作业、水电气维修、垃圾清运及道路救援等作业车辆，驾驶人应按照相同原则主动避让。","Work vehicles (from January 1, 2027): the same rule extends to stopped road-work, utility, waste-collection and roadside-assistance vehicles with flashing amber lights — slow down and move over the same way."]],
"highway-on":[["观察与信号：正确使用转向灯，充分观察主路车流，合理利用加速车道。","Look and signal: signal correctly, watch the highway traffic closely and make full use of the acceleration lane."],
 ["汇入车流：尽量减少对主路车辆正常行驶的影响，匹配车流速度或遵守限速，选择安全时机平稳并入。","Merging: disturb highway traffic as little as possible — match the traffic speed (within the limit) and merge smoothly at a safe moment."],
 ["保持车距：汇入高速后，与前车保持至少2–3秒的安全距离。","Following distance: once on the highway, stay at least 2–3 seconds behind the vehicle ahead."]],
"hill-park":[["靠边停车：提前打右转灯，检查后视镜及右侧盲点，确认安全后靠边停车。","Pulling over: signal right early, check your mirror and right blind spot, and pull over when it is safe."],
 ["车轮方向：\n- 下坡有路缘：车轮向右（朝向路缘）。\n- 上坡有路缘：车轮向左（背离路缘）。\n- 无路缘：车轮向右（朝向路边）。","Wheel direction:\n- Downhill with a curb: wheels right (toward the curb).\n- Uphill with a curb: wheels left (away from the curb).\n- No curb: wheels right (toward the edge of the road)."],
 ["停车及重新起步：停稳后挂入 P 挡并拉紧手刹。重新起步前，打左转灯，观察后视镜及左侧盲点，确认安全后驶入车流。","Parking and leaving: once stopped, shift to P and set the parking brake. Before leaving, signal left, check your mirror and left blind spot, and merge when it is safe."]],
"lane-change":[["换线步骤：检查后视镜，打转向灯，回头观察盲点（MSB/SMOG），确认安全且后车距离足够后再平稳换线。","Lane-change steps: check your mirror, signal, check your blind spot over your shoulder, and change smoothly once it is safe and the car behind is far enough back."],
 ["速度控制：换线前后保持合理车速，匹配车流速度或遵守限速，路考中切勿超速。如收到换线指令后暂无安全空档，应保持适当车速、耐心等待并寻找安全机会，切勿强行换线。","Speed: keep a sensible speed before and after the change, matching traffic within the limit — never speed on the test. If there is no safe gap when told to change lanes, keep a suitable speed, wait patiently for a chance and never force your way in."]],
"parallel":[["观察与准备：根据考官指令选择停车位置，打右转灯，检查后视镜及盲点，确认安全后靠近前车，保持适当距离。","Look and prepare: choose the spot the examiner gives, signal right, check your mirror and blind spot, and pull up beside the front car at a suitable distance."],
 ["倒车入位：挂入倒挡，保持极低车速，持续进行360度观察，配合方向盘调整车辆角度，平稳倒入车位，避免碰撞路缘或其他车辆。","Backing in: shift to reverse, keep a very low speed, keep checking 360°, steer to set the angle and back in smoothly without touching the curb or other cars."],
 ["调整与驶离：停稳后调整车辆位置，与前后车辆保持安全距离，车辆尽量靠近路缘。驶离前打左转灯，检查后视镜及盲点，确认安全后驶入车流。","Adjust and leave: once stopped, adjust your position, keep a safe distance from the cars in front and behind, and get as close to the curb as you can. Before leaving, signal left, check your mirror and blind spot, and merge when it is safe."]],
"red-right":[["停车与观察：提前打右转灯，在停止线前完全停稳；如无停止线，则依次在斑马线或路口边缘停车。检查左右来车、行人及自行车。","Stop and look: signal right early and come to a complete stop behind the stop line; with no stop line, stop before the crosswalk, or else at the edge of the intersection. Check traffic both ways, pedestrians and cyclists."],
 ["礼让与判断：礼让行人、自行车及享有绿灯通行权的车辆。确认没有禁止红灯右转的标志，且道路安全、通行空间充足后，方可右转。","Yield and decide: yield to pedestrians, cyclists and vehicles that have a green. Turn only if no sign prohibits a right on red and there is a safe, clear gap."],
 ["安全转弯：再次观察左侧来车及右侧盲点，低速平稳右转，进入最右侧可用车道，不得抢行或影响其他交通参与者。","Turning safely: check left traffic and your right blind spot again, turn slowly and smoothly into the right-most lane, and never cut anyone off."],
 ["路考特别注意：必须先完全停稳，不能滚动停车（Rolling Stop）；即使没有车辆，也不能省略停车步骤。","Test tip: you must stop completely — no rolling stop — even when there is no traffic."]],
"stall":[["观察与准备：根据考官指令选择车位，打转向灯，检查后视镜及周围盲点，确认安全后减速并准备倒车。","Look and prepare: choose the spot the examiner gives, signal, check your mirrors and blind spots, and slow down to get ready to reverse when it is safe."],
 ["倒车入位：挂倒挡，保持极低车速，持续进行360度观察，配合方向盘调整车辆角度，平稳倒入车位。","Backing in: shift to reverse, keep a very low speed, keep checking 360° and steer to back smoothly into the spot."],
 ["停车调整：确保车辆停在线内、车身端正，与两侧车辆保持适当距离。停稳后挂 P 挡并拉手刹。","Final position: park inside the lines, straight, with a fair distance to the cars on each side. Once stopped, shift to P and set the parking brake."]],
"stop-4way":[["完全停车：在停止线内完全停稳，检查左右交通及行人；判断停车顺序。","Full stop: stop completely behind the stop line, check traffic both ways and pedestrians, and work out the order of arrival."],
 ["判断路权：按照先到先行原则通行；同时到达时，礼让右侧车辆。左侧直行车辆如果晚于你到达，且你已先获得通行顺序，无须等待，但必须确认不会发生冲突。","Right-of-way: first to stop goes first; if you arrive together, yield to the vehicle on your right. A car on your left that arrived after you must wait — you don't — but make sure there is no conflict."],
 ["安全右转：打右转灯，检查右侧盲点，礼让行人及自行车，确认安全后低速右转。","Turning right safely: signal right, check your right blind spot, yield to pedestrians and cyclists, and turn slowly when it is safe."]],
"stop-left":[["完全停车：在停止线前完全停稳，检查左右交通及行人。","Full stop: stop completely behind the stop line and check traffic both ways and pedestrians."],
 ["二次观察：视野受限时，先完成停车，再缓慢前移至视野开阔处；必要时再次停车，确认左右来车情况。","Second look: if your view is blocked, stop first, then creep forward to where you can see; stop again if needed and check traffic both ways."],
 ["安全左转：打左转灯，礼让横向来车、对向直行车辆及行人，确认有足够安全间隙后平稳完成左转。","Turning left safely: signal left, yield to cross traffic, oncoming through traffic and pedestrians, and complete the turn smoothly in a safe gap."]],
"stop-nostop":[["观察与减速：提前打左转灯，检查后视镜及盲点，适当减速，观察左右交通。","Look and slow down: signal left early, check your mirror and blind spot, slow down and watch traffic both ways."],
 ["判断路权：礼让对向直行、右转车辆及行人。","Right-of-way: yield to oncoming through traffic, oncoming right-turners and pedestrians."],
 ["安全左转：确认对向车流有足够安全间隙后，平稳完成左转，进入正确车道。","Turning left safely: wait for a safe gap in oncoming traffic, then turn smoothly into the correct lane."]],
"straight-green":[["观察与车速：接近路口时观察左右交通、行人及自行车，保持合理车速，遵守限速，不得超速，也不要无故减速。","Look and speed: approaching the intersection, watch traffic both ways, pedestrians and cyclists; keep a sensible speed within the limit — no speeding and no slowing for no reason."],
 ["安全通行：绿灯可以通行，但须留意应急车辆及违章车辆等；有潜在危险时应减速或停车。","Going through: a green means you may go, but watch for emergency vehicles and drivers breaking the rules; slow down or stop if there is a hazard."]],
"straight-red":[["提前减速：看到红灯后及时松开油门、平稳减速，观察后视镜及后方交通。","Slow early: when you see the red, ease off the gas, slow smoothly and check your mirror for traffic behind."],
 ["停车位置：在停止线前完全停稳；跟车距离标准为：能看到前车后轮着地的地方。","Where to stop: stop completely behind the stop line; behind another car, stop where you can see its rear tires touching the road."],
 ["等待通行：保持停车状态，观察信号灯及周围交通，确认转为绿灯后，检查左右及前方情况，安全起步直行。","Waiting: stay stopped and watch the light and traffic; when it turns green, check left, right and ahead, then move off safely."]],
"three-point":[["停车与准备：根据考官指令，观察前后交通，打右转灯，检查右侧盲点，靠道路右侧停车，车身与路缘平行，距离不超过30厘米。","Stop and prepare: as the examiner directs, check traffic ahead and behind, signal right, check your right blind spot and stop at the right curb, parallel and within 30 cm."],
 ["三步调头：\n- 第一步：打左转灯，观察左右及盲点，确认安全后缓慢向前，方向盘向左打满，驶向道路另一侧，停车。\n- 第二步：挂倒挡，打右转灯，重新观察四周及盲点，缓慢向后倒车，方向盘向右打满，驶向道路另一侧，停车。\n- 第三步：挂前进挡，打左转灯，观察左右及盲点，确认安全后向前驶出，完成调头。","Three steps:\n- Step 1: signal left, check both ways and your blind spot, then move slowly forward with the wheel turned fully left to the other side of the road and stop.\n- Step 2: shift to reverse, signal right, check all around and your blind spots again, then back slowly with the wheel turned fully right toward the other side and stop.\n- Step 3: shift to drive, signal left, check both ways and your blind spot, and drive off when it is safe to complete the turn."],
 ["安全要求：全程低速操作，每次起步前充分观察，注意车辆前后摆动空间，不碰路缘、不驶出路面，不影响其他车辆及行人通行。","Safety: keep a low speed throughout, look carefully before each move, mind the front and rear swing of the car, don't touch the curb or leave the road, and don't hold up other vehicles or pedestrians."]]
};
const LBL={'练习':['简单','Easy'],'困难模式':['困难','Hard'],'标准':['简单','Easy'],'考试模式':['考试','Exam'],'分步练习':['分步','Step by step'],'开始练习':['开始','Start']};
const fmt=t=>t.replace(/^([^：:\n]{2,24})([：:])/,'<b>$1</b>$2').split('\n').join('<br>');      // 小标题加粗；分条的换行
function apply(){const pn=document.querySelector('#ov .pn');if(!pn||pn.dataset.intro)return;pn.dataset.intro=1;
 const h=pn.querySelector('h2');if(h){h.textContent=h.textContent.replace(/\s*·\s*3D.*$/,'')}document.title=document.title.replace(' · 3D','');
 [...pn.children].forEach(e=>{if(e.tagName==='P'){if(e.querySelector('input'))e.style.display='none';else e.remove()}});      /* 里面有难度单选框的只隐藏（“简单／困难”键靠它传难度），不能删 */      // 标题下面的描述、底部的参考说明都去掉
 pn.querySelectorAll('.md').forEach(b=>{const s=b.querySelector('span');if(s)s.remove();const bb=b.querySelector('b');if(bb){const t=bb.textContent.trim();const L=LBL[t];if(L)bb.textContent=EN?L[1]:L[0]}});      // 模式按键只留名字
 const d=pn.querySelector('details');const rs=R[K];
 if(d){if(!rs){d.remove();return}const sm=d.querySelector('summary');if(sm)sm.textContent=EN?'Rules for this skill':'本局说明';let box=d.querySelector('div');if(!box){box=document.createElement('div');d.appendChild(box)}box.style.textAlign='left';
  box.innerHTML='<ul style="margin:6px 0 4px;padding-left:20px;line-height:1.5">'+rs.map(r=>'<li style="margin-bottom:4px">'+fmt(EN?r[1]:r[0])+'</li>').join('')+'</ul>'}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(apply,0));else setTimeout(apply,0);
window.INTRO_RULES=R})();
