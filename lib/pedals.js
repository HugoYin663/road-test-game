// ============================================================
// lib/pedals.js — 高速场景：屏幕右侧两个竖长条踏板（刹车在左、油门在右，和真车一样）
// 手指按在条上，越往下越深；踏板有“阻力”：深度只能慢慢跟上手指（油门约 2 秒才到底），松手很快回零
// 车速：踩多深加多快；什么都不踩会慢慢掉速（空气阻力＋发动机制动，110 时约每秒 2 km/h）
// 用法：PED.mount() 生成踏板；每帧 PED.step(dt)；R.v += PED.acc(R.v, 坡度)*dt
// ============================================================
(function(){
const P={g:0,b:0,tg:0,tb:0,on:false,els:{}};
const RU={g:.5,b:.9},RD=3;      /* 踩下去的速度上限（每秒多少行程）；松开回弹很快 */
P.gasMax=v=>Math.max(1.0,3.4-.07*v);      /* 油门踩到底的加速度：50 km/h 约 2.4，110 约 1.3 m/s²（普通家用车） */
P.coast=v=>v>.1?.12+.00048*v*v:0;      /* 不踩油门的减速：110 约 0.57、80 约 0.36 m/s² */
P.acc=(v,gr)=>P.g*P.gasMax(v)-P.coast(v)-9.8*(gr||0)*.6-P.b*7.5;      /* 保持 110 大约要踩 45% */
P.step=dt=>{for(const k of['g','b']){const t=P['t'+k];P[k]=t>P[k]?Math.min(t,P[k]+RU[k]*dt):Math.max(t,P[k]-RD*dt)}
 for(const k of['g','b']){const e=P.els[k];if(!e)continue;e.f.style.height=(P[k]*100).toFixed(1)+'%';e.k.style.top='calc('+(P[k]*100).toFixed(1)+'% - 3px)';e.m.style.top='calc('+(P['t'+k]*100).toFixed(1)+'% - 1px)';e.m.style.opacity=P['t'+k]>.02?1:0;e.d.classList.toggle('on',P['t'+k]>0)}};
P.reset=()=>{P.g=P.b=P.tg=P.tb=0};
P.show=on=>{P.on=on;for(const k of['g','b'])if(P.els[k])P.els[k].d.style.display=on?'block':'none';if(!on){P.tg=P.tb=0}};
P.mount=()=>{if(P.els.g)return;
 const st=document.createElement('style');st.textContent=`
.ped{position:fixed;bottom:calc(14px + env(safe-area-inset-bottom,0px));width:62px;height:min(190px,48vh);border:3px solid rgba(255,255,255,.35);border-radius:16px;overflow:hidden;z-index:2;touch-action:none;-webkit-user-select:none;user-select:none;cursor:ns-resize;display:none;
 background:repeating-linear-gradient(0deg,rgba(20,22,26,.72) 0 9px,rgba(60,64,72,.72) 9px 12px)}
.ped.on{border-color:#fff;box-shadow:0 0 0 3px rgba(255,255,255,.35)}
.ped .pf{position:absolute;left:0;right:0;top:0;height:0}
.ped .pk{position:absolute;left:6px;right:6px;height:6px;border-radius:3px;background:#fff;top:-3px;box-shadow:0 1px 3px rgba(0,0,0,.5)}
.ped .pm{position:absolute;left:0;right:0;height:2px;background:rgba(255,255,255,.55);opacity:0}
.ped span{position:absolute;left:0;right:0;bottom:8px;text-align:center;color:#fff;font-weight:700;font-size:17px;line-height:1.1;pointer-events:none;text-shadow:0 1px 3px rgba(0,0,0,.7)}
.ped span small{display:block;font-size:11px;font-weight:400;opacity:.85}
#pedG{right:calc(14px + env(safe-area-inset-right,0px))}#pedG .pf{background:rgba(18,163,131,.85)}
#pedB{right:calc(88px + env(safe-area-inset-right,0px))}#pedB .pf{background:rgba(192,57,43,.88)}`;
 document.head.appendChild(st);
 const mk=(k,id,zh,en)=>{const d=document.createElement('div');d.className='ped';d.id=id;d.innerHTML=`<div class="pf"></div><div class="pm"></div><div class="pk"></div><span>${zh}<small>${en}</small></span>`;document.body.appendChild(d);
  const e={d,f:d.querySelector('.pf'),k:d.querySelector('.pk'),m:d.querySelector('.pm')};P.els[k]=e;let id0=null;
  const set=ev=>{const r=d.getBoundingClientRect(),y=(ev.clientY-r.top)/r.height;P['t'+k]=Math.max(0,Math.min(1,(y-.08)/.84))};      /* 最上面一点是“刚碰到” */
  d.addEventListener('pointerdown',ev=>{ev.preventDefault();id0=ev.pointerId;try{d.setPointerCapture(id0)}catch(_){}set(ev)});
  d.addEventListener('pointermove',ev=>{if(ev.pointerId===id0)set(ev)});
  const up=ev=>{if(ev.pointerId!==id0)return;id0=null;P['t'+k]=0};['pointerup','pointercancel','lostpointercapture'].forEach(n=>d.addEventListener(n,up))};
 mk('b','pedB','刹车','Brake');mk('g','pedG','油门','Gas');
 addEventListener('keydown',e=>{if(!P.on||e.repeat)return;if(e.key==='ArrowUp')P.tg=.7;if(e.key==='ArrowDown')P.tb=.6});
 addEventListener('keyup',e=>{if(e.key==='ArrowUp')P.tg=0;if(e.key==='ArrowDown')P.tb=0})};      /* 电脑：↑ 油门约 70%，↓ 刹车约 60%（同样慢慢踩下去） */
window.PED=P})();
