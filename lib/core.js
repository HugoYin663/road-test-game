// ============================================================
// core.js — 场景、灯光、材质、通用小工具（所有项目共用）
// ============================================================
const $=id=>document.getElementById(id);
const T=THREE,hw=9.5;
const scene=new T.Scene();scene.background=new T.Color(0xbfe3f7);scene.fog=new T.Fog(0xbfe3f7,120,380);
const cam=new T.PerspectiveCamera(62,1,.3,600);
const ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,('ontouchstart' in window||navigator.maxTouchPoints>0)?1.5:2));      /* 手机、平板：清晰度 1.5 倍就够（画面几乎看不出差别，转头、开车顺很多） */ren.shadowMap.enabled=true;document.body.appendChild(ren.domElement);
scene.add(new T.HemisphereLight(0xffffff,0x9bbf7a,.95));
const sun=new T.DirectionalLight(0xfff4e0,.6);sun.position.set(60,90,-40);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,far:260});scene.add(sun);
const M=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o||{}));
const BM=c=>new T.MeshBasicMaterial({color:c});
const mesh=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);return o};
const FGAP=v=>4+Math.max(0,v)*1.0;      // 其他车的跟车距离：车头离前车车尾至少 4 米 + 1 秒的行驶距离（45 km/h 约 16 米，60 约 21 米，100 约 32 米）；停车排队时 4 米
const box=(w,h,d,c,x,y,z)=>{const m=mesh(new T.BoxGeometry(w,h,d),typeof c==='object'?c:M(c),-x,y,z);m.receiveShadow=true;scene.add(m);return m};
function noise(base,amp,rep){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,128,128);
 for(let i=0;i<900;i++){const v=Math.random()*amp|0;x.fillStyle=`rgba(${v>amp/2?255:0},${v>amp/2?255:0},${v>amp/2?255:0},.06)`;x.fillRect(Math.random()*128,Math.random()*128,2,2)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);return t}
const WH=0xf6f6f6;
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return new T.CanvasTexture(c)}
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const C=[0x2e6fd6,0x2f8f5b,0xe53935,0xf2c230,0xc8a97e,0xeceff1,0x7b8794,0x1f2328,0x4a4f57],PCOL=[0xff8a1f,0x3fb68b,0xe74c3c,0x9b59b6,0x3498db];
const place=(o,x,z,h,y)=>{o.position.set(-x,y||0,z);o.rotation.y=-h};
const normA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};

// 转头看（后视镜、盲点、左右）时画面怎么转：用“弹簧”跟着目标角度走，起步、停下都是慢慢加速、慢慢减速，最快约每秒 300°（像真人转头）。
// 以前是一下子甩过去（开头每秒上千度），再加上看镜子时画面放大缩小，看起来会晕
// 打方向盘时头自然跟着往转弯那边看（左打往左看、右打往右看），最多约 20°，比看路口、看盲点小得多；正在做观察动作时不加
function headS(R,dt,w0){if(!R)return{y:0,p:0};const H=R.__h||(R.__h={y:R.yaw||0,p:R.pit||0,vy:0,vp:0}),w=w0||4.5,n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;
 let wa=0;try{wa=wheel.rotation.z||0}catch(e){}wa=Math.sign(wa)*Math.max(0,Math.abs(wa)-.15);      /* 方向盘只是微微动（停车前往右靠、路线拐点的抖动）：头不跟着动；真打方向才跟 */
 const fr=Math.max(0,1-Math.abs(R.yaw||0)/.15)*Math.max(0,1-Math.abs(R.pit||0)/.1),yt=(R.yaw||0)+fr*.35*Math.tanh(wa/(typeof WLOCK!=='undefined'?3:1.1));      /* 低速项目方向盘能打一圈半，按半圈左右算“打了不少” */
 for(let i=0;i<n;i++){H.vy+=(w*w*(yt-H.y)-2*w*H.vy)*h;H.y+=H.vy*h;H.vp+=(w*w*((R.pit||0)-H.p)-2*w*H.vp)*h;H.p+=H.vp*h}return H}
// 画面太卡（手机上一帧超过约 22 毫秒、持续 1.5 秒）：自动把清晰度降一档（最低 1 倍），转头、开车会顺很多。只降不升，免得来回跳
{const o=ren.render.bind(ren);let lt=0,ema=16,bad=0,t0=performance.now();
 ren.render=function(s,c){if(ren.getRenderTarget()===null){const n=performance.now();if(lt){const d=Math.min(200,n-lt);ema+=(d-ema)*.08;
   if(n-t0>3000&&!document.hidden&&d<200){bad=ema>22?bad+d:0;const pr=ren.getPixelRatio();if(bad>1500&&pr>1){ren.setPixelRatio(Math.max(1,pr-.25));bad=0;ema=16}}}lt=n}
  return o(s,c)}}
const LOOKK=.7;      // 观察（看镜子、看盲点、看路口）的节奏：所有观察都按这个比例放慢（360° 观察再慢一些）
// 这个位置（路线坐标）现在在不在画面里（离得不远、在镜头前方）：在画面里的车不能突然消失
const _iv=new T.Vector3();function inView(x,z,y){_iv.set(-x,(y||0)+1,z);if(_iv.distanceTo(cam.position)>330)return false;_iv.project(cam);return _iv.z<1&&Math.abs(_iv.x)<1.15&&Math.abs(_iv.y)<1.15}

// 全局：车停着、玩家也没有任何操作（游戏时间 60 秒提醒、80 秒结束），不会出现“一直不走、场景也不结束”。各场景自己更早的处理（比如无停牌左转的喇叭、横路车先走）照常
(function(){let lastT=null,still=0,warned=false,ended=false,lastR=null;
 ['pointerdown','keydown','touchstart'].forEach(k=>addEventListener(k,()=>{still=0;warned=false},true));      /* 有操作（点了任何键）就重新计时：只有“车停着、又很久没有任何操作”才中断 */
 ['pointerdown','keydown'].forEach(k=>document.addEventListener(k,()=>{still=0;warned=false},true));      // 玩家按了任何键（看镜子、打方向、换挡……）都算有操作，重新计时
 const say=(t,big)=>{try{if(typeof banner==='function')banner(t,'#ff8a7a',big);else if(typeof flash==='function')flash(t)}catch(e){}};
 setInterval(()=>{let r;try{r=R}catch(e){return}if(!r||typeof r.t!=='number')return;
  if(r!==lastR){lastR=r;lastT=r.t;still=0;warned=false;ended=false;return}      // 新的一局
  if(r.over||ended){lastT=r.t;return}const dt=r.t-lastT;lastT=r.t;if(!(dt>0)||dt>2)return;      // 暂停、菜单打开时游戏时间不走：不算
  if(Math.abs(r.v||0)<.05)still+=dt;else{still=0;warned=false}
  if(still>60&&!warned){warned=true;say(window.MOCK?'很久没有操作：再不操作，本次考试就要中断了':'车已经停了很久：再不走，本次练习就要结束了')}
  if(still>80){ended=true;if(window.MOCK){say('很久没有操作，本次考试中断',1);setTimeout(()=>{try{const h=document.getElementById('hm');if(h&&h.onclick)h.onclick()}catch(e){}},2500);return}      /* 模拟考：中断整场考试，回到考试首页（不往下一项走） */
   say('一直停着不走，本次练习结束',1);try{if(typeof finish==='function')finish()}catch(e){}}},250)})();

// HY Coach：练习中的现场提示（白底、深蓝“HY”小圆标；“HY Coach 提示：”字小、不加粗；提示内容加粗、稍大）。最后的驾驶总结仍是原来的扣分写法
(function(){const css=document.createElement('style');css.textContent='#fl.coach{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.96)!important;color:#15397a!important;border-radius:24px!important;padding:6px 18px 6px 6px!important;box-shadow:0 2px 10px rgba(0,0,0,.25);font-weight:400!important;white-space:normal!important;max-width:92vw}#fl.coach .hyb{flex:none;width:30px;height:30px;border-radius:50%;background:#15397a;color:#fff;font:800 12px/30px -apple-system,Segoe UI,sans-serif;text-align:center;letter-spacing:.5px}#fl.coach .hyc{flex:none;font-size:14px;font-weight:400;opacity:.85}#fl.coach .hyt{font-size:20px;font-weight:700;line-height:1.25;margin-left:-6px}';document.head.appendChild(css);
 const watch=()=>{const f=document.getElementById('fl');if(!f||f._cw)return;f._cw=1;new MutationObserver(()=>{if(!f.querySelector('.hyb'))f.classList.remove('coach')}).observe(f,{childList:true})};      /* 别的普通提示（不是 HY Coach）照原样显示 */
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
 window.coachFlash=t=>{const f=document.getElementById('fl');if(!f)return;watch();const en=(()=>{try{return EN}catch(e){return false}})();
  const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  f.innerHTML='<span class="hyb">HY</span><span class="hyc">'+(en?'HY Coach Tip:':'HY Coach 提示：')+'</span><span class="hyt">'+esc(t)+'</span>';f.classList.add('coach');f.style.opacity=1;
  clearTimeout(coachFlash.h);coachFlash.h=setTimeout(()=>{f.style.opacity=0},2300)}})();
