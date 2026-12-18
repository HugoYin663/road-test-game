// ============================================================
// lib/pedals.js — 高速场景的油门、刹车（两种操作方式，右上角可切换，记住选择）
//  · 按键（默认）：按住油门，进度条慢慢涨（约 5 秒到底）；松开，油门停在那里（像脚不动），车速就稳住
//    想松油门：点一下刹车（油门很快退回 0，车开始慢慢掉速）；按住刹车超过 0.25 秒才真的刹车
//  · 滑条：手指从下往上推，越往上越深；深度慢慢跟上手指；松手后油门像发动机转速一样慢慢落下来（约 1.5 秒），刹车很快松开
// 车速：踩多深加多快；什么都不踩会慢慢掉速（空气阻力＋发动机制动，110 时约每秒 2 km/h）
// 用法：PED.mount() 生成；每帧 PED.step(dt)；R.v += PED.acc(R.v, 坡度)*dt
// ============================================================
(function(){
let MODE='slide';      /* 只用竖滑条：手指从下往上推，越往上踩得越深；手指停住＝保持；松手回零 */
const P={g:0,b:0,tg:0,tb:0,on:false,els:{}};
const RATE={btn:{up:{g:.2,b:.6},dn:{g:2.5,b:.8}},      /* 按键：油门约 5 秒到底、松开约 5 秒退完；刹车约 1.7 秒到底、松开约 1.2 秒退完 */
 slide:{up:{g:.5,b:.9},dn:{g:.7,b:3}}};
P.gasMax=v=>Math.max(1.2,3.4-.07*v);      /* 车速不设上限：一直踩到底，靠空气阻力自然到顶（约 170 km/h） */      /* 油门到底的加速度：50 km/h 约 2.4，110 约 1.3 m/s²（普通家用车） */
P.coast=v=>v>.1?.12+.00048*v*v:0;      /* 不踩油门的减速：110 约 0.57、80 约 0.36 m/s² */
P.acc=(v,gr)=>Math.pow(P.g,1.6)*P.gasMax(v)-P.coast(v)-9.8*(gr||0)*.6-P.b*7.5;      /* 油门是渐进的（和真车电子油门一样）：前半段加速很温和，踩到底才是全力；保持 110 大约要 60%。全力加速 0→100 约 14 秒、50→100 约 9 秒（普通家用车水平） */
P.step=dt=>{const R0=RATE[MODE];if(MODE==='btn'&&P.bT0)P.tb=performance.now()-P.bT0>250?1:0;for(const k of['g','b']){const t=P['t'+k];P[k]=t>P[k]?Math.min(t,P[k]+R0.up[k]*dt):Math.max(t,P[k]-R0.dn[k]*dt)}
 for(const k of['g','b']){const e=P.els[k];if(!e)continue;const pc=(P[k]*100).toFixed(1)+'%';
  if(MODE==='btn'){e.f.style.width=pc;e.f.style.height='100%'}else{e.f.style.width='100%';e.f.style.height=pc;e.k.style.bottom='calc('+pc+' - 3px)';e.m.style.bottom='calc('+(P['t'+k]*100).toFixed(1)+'% - 1px)';e.m.style.opacity=P['t'+k]>.02?1:0}
  e.d.classList.toggle('on',P['t'+k]>0)}};
P.reset=()=>{P.g=P.b=P.tg=P.tb=0;P.bT0=0;P.touched=0};
const vis=()=>{let hn=0;try{hn=+localStorage.getItem('pedHintN')||0}catch(_){}if(P.hint)P.hint.style.display=P.on&&hn<3&&!P.touched?'block':'none';for(const k of['g','b'])if(P.els[k])P.els[k].d.style.display=P.on?'block':'none';if(P.sw)P.sw.style.display=P.on?'block':'none'};
P.show=on=>{P.on=on;if(!on){P.tg=P.tb=0}vis()};
const setMode=m=>{MODE=m;try{localStorage.setItem('pedMode',m)}catch(_){}document.body.classList.toggle('pedS',m==='slide');if(P.sw)P.sw.textContent=m==='slide'?'油门：滑条':'油门：按键';P.reset();P.step(0)};
P.mount=()=>{if(P.els.g)return;
 const st=document.createElement('style');st.textContent=`
.ped{position:fixed;bottom:calc(14px + env(safe-area-inset-bottom,0px));width:104px;height:84px;border:3px solid rgba(255,255,255,.35);border-radius:14px;overflow:visible;z-index:2;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-user-drag:none;-webkit-tap-highlight-color:transparent;cursor:pointer;display:none;background:rgba(20,22,26,.62)}
.ped.on{border-color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.35)}
.ped .pbar{position:absolute;left:6px;right:6px;top:-10px;height:4px;border-radius:2px;background:rgba(255,255,255,.28);overflow:hidden}      /* 按键上方一条细线：亮的部分＝踩下多少 */
.ped .pf{position:absolute;left:0;top:0;bottom:0;width:0}
.ped .pk,.ped .pm{display:none}
.ped span{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;color:#fff;font-weight:700;font-size:20px;line-height:1.1;pointer-events:none;text-shadow:0 1px 3px rgba(0,0,0,.7)}
.ped span small{display:block;font-size:11px;font-weight:400;opacity:.85}
#pedG{right:calc(14px + env(safe-area-inset-right,0px))}#pedG .pf{background:#12a383}
#pedB{right:calc(128px + env(safe-area-inset-right,0px))}#pedB .pf{background:#ff5a4a}
body.pedS .ped .pbar{left:0;right:0;top:0;bottom:0;height:auto;border:0;border-radius:13px;background:none}
body.pedS #pedG .pf{background:rgba(18,163,131,.85)}body.pedS #pedB .pf{background:rgba(192,57,43,.88)}
body.pedS .ped{overflow:hidden;width:62px;height:min(190px,48vh);border-radius:16px;cursor:ns-resize;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='26'%3E%3Cpath d='M8 18 L20 7 L32 18' fill='none' stroke='white' stroke-opacity='.45' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center 10px/30px 20px repeat-y,rgba(20,22,26,.7)}      /* 条里一串往上的箭头：提示往上推 */
body.pedS .ped .pf{right:0;top:auto;bottom:0;height:0}
body.pedS .ped .pk{display:block;position:absolute;left:6px;right:6px;height:6px;border-radius:3px;background:#fff;top:auto;bottom:-3px;box-shadow:0 1px 3px rgba(0,0,0,.5)}
body.pedS .ped .pm{display:block;position:absolute;left:0;right:0;height:2px;background:rgba(255,255,255,.55);opacity:0}
body.pedS .ped{overflow:visible}body.pedS .ped .pbar{overflow:hidden}
body.pedS .ped span{top:auto;bottom:calc(100% + 9px);transform:none;font-size:15px;line-height:1.05;text-shadow:0 1px 3px rgba(0,0,0,.85)}      /* 字放在滑条上方，不压箭头 */
body.pedS #pedB{right:calc(88px + env(safe-area-inset-right,0px))}
#pedSw{display:none!important;position:fixed;right:calc(210px + env(safe-area-inset-right,0px));top:calc(10px + env(safe-area-inset-top,0px));padding:7px 12px;border:0;border-radius:10px;background:rgba(0,0,0,.45);color:#fff;font-size:13px;cursor:pointer;display:none;z-index:2}`;
 document.head.appendChild(st);
 const ref=document.getElementById('bsl')||null;      /* 放在其它按键旁边（同一层），菜单和总结会盖在上面 */
 const put=el=>ref&&ref.parentNode?ref.parentNode.insertBefore(el,ref):document.body.insertBefore(el,document.body.firstChild);
 const mk=(k,id,zh,en)=>{const d=document.createElement('div');d.className='ped';d.id=id;d.innerHTML=`<div class="pbar"><div class="pf"></div></div><div class="pm"></div><div class="pk"></div><span>${zh}<small>${en}</small></span>`;put(d);
  const e={d,f:d.querySelector('.pf'),k:d.querySelector('.pk'),m:d.querySelector('.pm')};P.els[k]=e;let id0=null;
  const set=ev=>{if(MODE==='btn'){if(k==='g')P.tg=1;else{P.tg=0;if(!P.bT0)P.bT0=performance.now()}return}const r=d.getBoundingClientRect(),y=(r.bottom-ev.clientY)/r.height;P['t'+k]=Math.max(0,Math.min(1,(y-.08)/.8))};      /* 从下往上：最下面一点是“刚碰到”，越往上越深 */
  d.addEventListener('pointerdown',ev=>{if(!P.touched){P.touched=1;if(P.hint)P.hint.style.display='none';try{localStorage.setItem('pedHintN',(+localStorage.getItem('pedHintN')||0)+1)}catch(_){}}ev.preventDefault();id0=ev.pointerId;try{d.setPointerCapture(id0)}catch(_){}set(ev)});
  ['touchstart','touchmove','contextmenu','selectstart','dragstart'].forEach(n=>d.addEventListener(n,ev=>{if(ev.cancelable)ev.preventDefault()},{passive:false}));      /* iPhone 长按不出放大镜、提示框 */
  d.addEventListener('pointermove',ev=>{if(ev.pointerId===id0)set(ev)});
  const up=ev=>{if(ev.pointerId!==id0)return;id0=null;if(MODE==='btn'&&k==='g')P.tg=P.g;else{P['t'+k]=0;if(k==='b')P.bT0=0}};      /* 按键：松开油门，油门停在当前位置（像脚不动）；按刹车＝先松油门，按住超过 0.25 秒才开始刹 */['pointerup','pointercancel','lostpointercapture'].forEach(n=>d.addEventListener(n,up))};
 mk('b','pedB','刹车','Brake');mk('g','pedG','油门','Gas');
 const sw=document.createElement('button');sw.id='pedSw';put(sw);P.sw=sw;sw.addEventListener('click',()=>setMode(MODE==='btn'?'slide':'btn'));
 setMode(MODE);vis();
 {const h=document.createElement('div');h.id='pedHint';h.innerHTML='手指按在条的<b>下端</b>，<b>往上推</b>＝踩得越深<br>停住＝保持，松手＝松开<small>Slide up from the bottom to press deeper</small>';put(h);P.hint=h;      /* 前几次玩：踏板上方一个小提示，碰过踏板就消失 */
  const hs=document.createElement('style');hs.textContent='#pedHint{position:fixed;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(14px + min(190px,48vh) + 48px + env(safe-area-inset-bottom,0px));width:150px;padding:7px 9px;border-radius:10px;background:rgba(0,0,0,.62);color:#fff;font-size:12px;line-height:1.35;z-index:2;display:none;pointer-events:none}#pedHint small{display:block;opacity:.75;font-size:10px;margin-top:2px}';document.head.appendChild(hs)}
 addEventListener('keydown',e=>{if(!P.on||e.repeat)return;if(e.key==='ArrowUp')P.tg=MODE==='btn'?1:.7;if(e.key==='ArrowDown'){if(MODE==='btn'){P.tg=0;P.bT0=performance.now()}else P.tb=.6}});
 addEventListener('keyup',e=>{if(e.key==='ArrowUp')P.tg=MODE==='btn'?P.g:0;if(e.key==='ArrowDown'){P.tb=0;P.bT0=0}})};      /* 电脑：↑ 油门、↓ 刹车 */
window.PED=P})();
