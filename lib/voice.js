// voice.js — 考官指令：语音一律用英文（加拿大路考中心只有英语、法语两种考试语言；法语版用法语语音）
// 屏幕上方提示条（#bn）出现“考官：……”时：改成显示英文指令（考官说的原话），非英语版在下面加一行本语言的注释，同时朗读
// 浏览器规定页面上要先有一次点按才能出声：被挡住的话，玩家第一次点屏幕时补读（10 秒内的指令）
// 语音引擎：window.VOX.speak(句子, 'en'|'fr')。iPhone 要在点按（touchend / click）里先“说”一句才解锁；被挡住的句子在下一次点按时补读（10 秒内）
try{if(!window.VOX&&window.parent!==window&&window.parent.VOX)window.VOX=window.parent.VOX}catch(e){}      // 在首页的框里：用首页的语音（同一个，不各自解锁）
window.VOX=window.VOX||(function(){const ss=window.speechSynthesis&&window.SpeechSynthesisUtterance?speechSynthesis:null;
 let VS=[];const lv=()=>{try{VS=ss.getVoices()||[]}catch(e){}};if(ss){lv();try{ss.addEventListener('voiceschanged',lv)}catch(e){}}
 const norm=l=>(l||'').replace('_','-').toLowerCase();
 function voice(VL){const c=VS.filter(v=>norm(v.lang).startsWith(VL));const pref=c.filter(v=>/-ca$/.test(norm(v.lang)));
  const us=c.filter(v=>/en-us/.test(norm(v.lang))),L=pref.length?pref:VL==='en'&&us.length?us:c;
  return L.find(v=>/natural|neural|online|premium|enhanced|google/i.test(v.name))||L.find(v=>v.localService)||L[0]||null}
 let pend=null,unl=false,cur=null,held=null;const KEEP=[];
 function warm(){try{const n=navigator.audioSession;if(n&&n.type!=='playback')n.type='playback'}catch(e){}try{if(typeof getAC==='function')getAC();else if(!window.MKAC){window.MKAC=new(window.AudioContext||window.webkitAudioContext)();window.MKAC.resume()}}catch(e){}}      // 读之前先把声音环境开好
 function speak(s,VL){VL=VL||'en';if(!ss)return;warm();try{if(ss.speaking||ss.pending)ss.cancel();const u=new SpeechSynthesisUtterance(s);u.lang=VL==='fr'?'fr-CA':'en-CA';const v=voice(VL);if(v)u.voice=v;u.rate=.95;
  let ok=false;cur={s,VL};u.onstart=()=>{ok=true;pend=null};KEEP.push(u);u.onend=u.onerror=()=>{if(cur&&cur.s===s)cur=null;const i=KEEP.indexOf(u);if(i>=0)KEEP.splice(i,1);try{const a=(typeof AC!=='undefined'&&AC)||window.MKAC;if(a&&a.state!=='running')a.resume()}catch(e){}};      /* 读完把声音环境恢复（转向灯的嘀嗒声） */ss.speak(u);      /* 一直留着这句的引用：不然浏览器回收内存时会把正在读的句子掐断（只读半句） */
  setTimeout(()=>{if(!ok&&!ss.speaking)pend={s,VL,t:Date.now()}},1200)}catch(e){}}
 function unlock(){if(!ss||unl)return;unl=true;warm();      /* 先把声音环境开好（以后打转向灯的嘀嗒声就不会打断语音） */try{const u=new SpeechSynthesisUtterance('ok');u.volume=.01;u.rate=2;ss.speak(u)}catch(e){}}      /* 音量 0 的句子 iPhone 有时不算“解锁”：用极小的音量 */
 function tap(){if(!ss)return;if(pend&&Date.now()-pend.t<10000){const p=pend;pend=null;unl=true;speak(p.s,p.VL);return}unlock()}
 if(ss)['touchend','click','pointerup','keydown'].forEach(e=>addEventListener(e,tap,true));
 // 暂停：正在读的那句停掉（iPhone 上“暂停朗读”不可靠），继续时从头再读这一句
 function hold(){if(!ss)return;held=(ss.speaking||ss.pending)&&cur?cur:null;try{ss.cancel()}catch(e){}}
 function release(){const h=held;held=null;if(h)speak(h.s,h.VL)}
 return {speak,unlock,tap,hold,release,stop(){try{ss&&ss.cancel()}catch(e){}}}})();
(function(){const BN=document.getElementById('bn');if(!BN)return;
 let UL='zh';try{UL=(window.MST?MST.lang():localStorage.getItem('rt_lang'))||'zh'}catch(e){}
 const VL=UL==='fr'?'fr':'en';      // 语音语言：法语版用法语，其他都是英语
 // 中文指令 → [英文原话, 法文]
 const HILL={'上坡、有路缘':['uphill, with a curb','en montée, avec bordure'],'下坡、有路缘':['downhill, with a curb','en descente, avec bordure'],'上坡、没有路缘':['uphill, without a curb','en montée, sans bordure'],'下坡、没有路缘':['downhill, without a curb','en descente, sans bordure']};
 const D=[      // [中文指令, 英文关键字（显示＋朗读）, 法文, 中文关键字]：只说关键字，不出现 stop
  [/开出车位，左转/,'Pull out, turn left.','Sortez de la place et tournez à gauche.','开出车位，左转'],
  [/前面右转，回考场/,'Turn right.','Tournez à droite.','右转'],
  [/前面右转，?进停车场/,'Turn right.','Tournez à droite.','右转'],
  [/前面左转，?进车道/,'Turn left.','Tournez à gauche.','左转'],
  [/前面右转，然后左转上大路/,'Turn right, then left onto the road.','Tournez à droite, puis à gauche sur la route.','右转，再左转上大路'],
  [/前面左转，?上大路/,'Turn left onto the road.','Tournez à gauche sur la route.','左转上大路'],
  [/前面右转（turn right at the end）|^前面右转$/,'Turn right.','Tournez à droite.','右转'],
  [/红绿灯路口右转/,'First traffic lights, turn right.','Aux premiers feux, tournez à droite.','第一个红绿灯，右转'],
  [/红绿灯路口直行/,'First traffic lights, go straight.','Aux premiers feux, tout droit.','第一个红绿灯，直行'],
  [/红绿灯路口左转/,'First traffic lights, turn left.','Aux premiers feux, tournez à gauche.','第一个红绿灯，左转'],
  [/停牌路口直行|前面路口直行/,'First street, go straight.','Première rue, tout droit.','第一个路口，直行'],
  [/停牌路口右转|前面路口右转/,'First street, turn right.','Première rue, tournez à droite.','第一个路口，右转'],
  [/停牌路口左转|前面路口左转/,'First street, turn left.','Première rue, tournez à gauche.','第一个路口，左转'],
  [/平行停车/,'Parallel park behind the white car.','Stationnez en parallèle derrière la voiture blanche.','在白车后面平行停车'],
  [/三点调头/,'Pull over, three-point turn.','Rangez-vous, demi-tour en trois manœuvres.','靠边，三点调头'],
  [/继续行驶/,'When safe, drive on.','Quand c’est sécuritaire, continuez.','安全时，继续行驶'],
  [/左边那个空车位.*倒车停进去/,'Left side, back in.','À gauche, en marche arrière.','左边车位，倒车停进去'],
  [/倒车停进去/,'Right side, back in.','À droite, en marche arrière.','右边车位，倒车停进去'],
  [/右边那个空车位.*车头朝里停进去/,'Right side, front in.','À droite, en marche avant.','右边车位，车头朝里停进去'],
  [/车头朝里停进去/,'Left side, front in.','À gauche, en marche avant.','左边车位，车头朝里停进去'],
  [/换到左车道|换到左边车道/,'When safe, lane change left.','Quand c’est sécuritaire, changez de voie à gauche.','安全时，换到左车道'],
  [/换到右车道|换回右车道/,'When safe, lane change right.','Quand c’est sécuritaire, changez de voie à droite.','安全时，换到右车道'],
  [/上高速/,'Enter highway, merge when safe.','Entrez sur l’autoroute, insérez-vous quand c’est sécuritaire.','上高速，安全时并入'],
  [/下一个出口/,'Take the next exit, please.','Prenez la prochaine sortie, s’il vous plaît.','下一个出口，驶出'],
  [/没有完成/,'Not complete, let’s move on.','Pas terminé, on continue.','这项未完成，继续']];
 function look(zh){
  if(/坡道停车/.test(zh)){const up=/上坡/.test(zh),no=/没有路缘/.test(zh);
   return ['Pull over, '+(up?'uphill':'downhill')+' parking, '+(no?'no curb':'with curb')+'.','Rangez-vous, stationnement '+(up?'en montée':'en descente')+', '+(no?'sans bordure':'avec bordure')+'.','靠边，'+(up?'上坡':'下坡')+'停车，'+(no?'没有路缘':'有路缘')]}
  const r=D.find(d=>d[0].test(zh));if(r)return [r[1],r[2],r[3]];
  const m=zh.match(/[（(]([^）)]*[A-Za-z][^）)]*)[）)]/);return m?[m[1].charAt(0).toUpperCase()+m[1].slice(1)+'.',null,zh.replace(/[（(][^）)]*[）)]/g,'')]:[null,null,zh]}
 const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 // 指令里的关键字加粗、首字母大写（Three-Point Turn、Turn Left……），一眼看清考官要你做什么
 const KWE=[[/three[- ]point turn/gi,'Three-Point Turn'],[/parallel park/gi,'Parallel Park'],[/pull over/gi,'Pull Over'],[/pull out/gi,'Pull Out'],[/turn left/gi,'Turn Left'],[/turn right/gi,'Turn Right'],[/go straight( through)?/gi,m=>/through/i.test(m)?'Go Straight Through':'Go Straight'],
  [/\b(left|right) lane\b/gi,m=>m.replace(/\b\w/g,c=>c.toUpperCase())],[/front-in/gi,'Front-In'],[/back into/gi,'Back Into'],[/\b(uphill|downhill)\b/gi,m=>m[0].toUpperCase()+m.slice(1)],[/with(out)? a curb/gi,m=>/out/i.test(m)?'Without a Curb':'With a Curb'],
  [/drive on/gi,'Drive On'],[/next exit/gi,'Next Exit'],[/onto the highway/gi,'onto the Highway'],[/tournez à (gauche|droite)/gi,m=>m],[/demi-tour en trois manœuvres/gi,m=>m],[/stationnez en parallèle/gi,m=>m]];
 const KWZ=/三点调头|平行停车|坡道停车|靠右停车|靠边|左转|右转|直行|倒车停进去|车头朝里停进去|左车道|右车道|换回右车道|上坡|下坡|有路缘|没有路缘|继续行驶|下一个出口|上高速|高速往东/g;
 const kw=(h,zh)=>zh?h.replace(KWZ,'<b class="kw">$&</b>'):KWE.reduce((x,[r,v])=>x.replace(r,(...m)=>'<b class="kw">'+(typeof v==='function'?v(m[0]):v.replace('$1',m[1]||''))+'</b>'),h);
 try{const st=document.createElement('style');st.textContent='#bn .kw,#cf .kw{font-weight:900;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45)}#bn:empty{visibility:hidden!important}';document.head.appendChild(st)}catch(e){}
 // 语音引擎（window.VOX）：首页当模拟考试的宿主时，场景在框里，交给首页读（首页在点“容易／困难”时已经解锁了声音）
 let V=null;try{if(window.parent!==window&&window.parent.VOX)V=window.parent.VOX}catch(e){}
 if(!V)V=window.VOX;
 const tap=()=>{try{V&&V.tap()}catch(e){}};['touchend','click','pointerup','keydown'].forEach(e=>addEventListener(e,tap,true));
 // 提示条：英文原话 + 本语言注释，同时读出来
 let shown='',lastSay='',lastT=0;
 const chk=()=>{if(BN.innerHTML===shown)return;const t=BN.textContent.trim();if(!/^考官/.test(t)){BN.style.opacity='';return}
  const zh=t.replace(/^考官[：:]\s*/,''),r=look(zh);if(!r)return;if(!r[0]&&!r[1]){disp=[null,r[2]];shown=BN.innerHTML;want=null;showTxt();return}
  const say=VL==='fr'&&r[1]?r[1]:r[0]||r[2],note=UL==='en'||UL==='fr'?'':zh.replace(/[（(][^）)]*[A-Za-z][^）)]*[）)]/g,'');
  const html=(VL==='fr'?'Examinateur : ':'Examiner: ')+kw(esc(say))+(note?'<br><small style="font-size:.82em;opacity:.85">考官：'+kw(esc(note),1)+'</small>':'');
  shown=html;BN.innerHTML=html;disp=UL==='en'?[say,null]:UL==='fr'?[r[1]||say,null]:[r[0],r[2]];
  const cf=document.getElementById('cf');if(cf&&cf.textContent.trim()===t){cf.innerHTML=html;cf.classList.remove('go');cfWait=cf}
  BN.style.opacity='0';      /* 文字先藏着，和语音一起出来 */
  if(say!==lastSay||Date.now()-lastT>20000){lastSay=say;lastT=Date.now();want={say,t:Date.now()};trySay()}};
 // 什么时候读：游戏真的开始了、画面横着、转场已经结束（不在开始卡片、竖屏提示、叠画的时候读）。等到能读了再读
 let want=null,said1=false,cfWait=null,disp=null;
 const showTxt=()=>{BN.style.opacity='';if(disp&&window.SLOT){SLOT.instr(disp[0],disp[1]);disp=null}if(cfWait){const c=cfWait;cfWait=null;c.classList.remove('go');void c.offsetWidth;c.classList.add('go')}};
 function ready(){try{if(document.hidden)return false;
  const vis=e=>{if(!e)return false;const c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'};
  if(vis(document.getElementById('ov'))||vis(document.getElementById('mkov'))||vis(document.getElementById('rot')))return false;
  const f=window.frameElement;if(f){if(f.style.opacity!=='1')return false;const h=f.parentNode;if(h&&h.querySelectorAll('iframe').length>1)return false}
  return true}catch(e){return true}}
 let rT=null;      // 游戏真正开始（可以读）的时刻：第一句等约 2 秒再读，像坐在车里等考官发指令
 function trySay(){if(!want)return;if(window.GPAUSE&&GPAUSE.on)return;if(Date.now()-want.t>60000){want=null;showTxt();return}if(!ready()){rT=null;if(Date.now()-want.t>6000)showTxt();return}if(rT==null)rT=Date.now();if(Date.now()-rT<1800&&!said1)return;said1=true;spoke=true;const s=want.say;want=null;showTxt();if(V)V.speak(s,VL)}      /* 文字和语音同一刻出现 */
 setInterval(trySay,250);
 let spoke=false;
 window.VSAYNOW=()=>{said1=true;rT=0;if(want)want.t=Date.now();else if(lastSay&&!spoke){want={say:lastSay,t:Date.now()};BN.style.opacity='0'}trySay()};      // 模拟考试第一项点了“开始”：不用再等，指令马上读
 new MutationObserver(chk).observe(BN,{childList:true,characterData:true,subtree:true});chk();
 let hosted=false;try{hosted=window.parent!==window&&!!window.parent.VOX}catch(e){}
 addEventListener('pagehide',()=>{try{if(!hosted)V.stop()}catch(e){}});      /* 在首页的框里：上一项的框被拿掉时，不能把下一项正在读的指令停掉 */
})();
