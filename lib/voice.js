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
 const D=[
  [/开出车位，左转/,'Pull out of the parking spot and turn left.','Sortez de la place de stationnement et tournez à gauche.'],
  [/前面右转，回考场/,'Turn right into the test centre ahead.','Tournez à droite pour entrer au centre d’examen.'],
  [/前面右转，?进停车场/,'Turn right into the plaza ahead.','Tournez à droite dans le stationnement devant.'],
  [/前面左转，?进车道/,'Turn left into the next aisle.','Tournez à gauche dans la prochaine allée.'],
  [/前面右转，然后左转上大路/,'At the end, turn right, then turn left onto the road.','Au bout, tournez à droite, puis à gauche sur la route.'],
  [/前面左转，?上大路/,'At the exit, turn left onto the road.','À la sortie, tournez à gauche sur la route.'],
  [/前面右转（turn right at the end）|^前面右转$/,'At the end, turn right.','Au bout, tournez à droite.'],
  [/红绿灯路口右转/,'At the lights, turn right.','Aux feux, tournez à droite.'],
  [/红绿灯路口直行/,'At the lights, go straight through.','Aux feux, continuez tout droit.'],
  [/红绿灯路口左转/,'At the lights, turn left.','Aux feux, tournez à gauche.'],
  [/停牌路口直行/,'At the stop sign, go straight through.','Au panneau d’arrêt, continuez tout droit.'],
  [/停牌路口右转/,'At the stop sign, turn right.','Au panneau d’arrêt, tournez à droite.'],
  [/停牌路口左转/,'At the stop sign, turn left.','Au panneau d’arrêt, tournez à gauche.'],
  [/平行停车/,'Using the white car ahead as your reference, parallel park behind it.','En utilisant la voiture blanche devant comme repère, stationnez en parallèle derrière elle.'],
  [/三点调头/,'Pull over to the right. When it’s safe, turn the vehicle around using a three-point turn.','Rangez-vous à droite. Quand c’est sécuritaire, faites demi-tour en trois manœuvres.'],
  [/继续行驶/,'Okay. When it’s safe, drive on.','D’accord. Quand c’est sécuritaire, continuez.'],
  [/倒车停进去/,'Back into the parking spot on your right.','Stationnez en marche arrière dans la place à votre droite.'],
  [/右边那个空车位.*车头朝里停进去/,'Park front-in in the spot on your right.','Stationnez en marche avant dans la place à votre droite.'],
  [/车头朝里停进去/,'Park front-in in the spot on your left.','Stationnez en marche avant dans la place à votre gauche.'],
  [/换到左车道/,'When it’s safe, change to the left lane.','Quand c’est sécuritaire, changez pour la voie de gauche.'],
  [/换到右车道/,'When it’s safe, move into the right lane.','Quand c’est sécuritaire, passez dans la voie de droite.'],
  [/换回右车道/,'When it’s safe, change back to the right lane.','Quand c’est sécuritaire, revenez dans la voie de droite.'],
  [/高速往东/,'Take the ramp onto the highway eastbound.','Prenez la bretelle vers l’autoroute en direction est.'],
  [/下一个出口/,'Take the next exit, exit three forty-two, G One Plus Road.','Prenez la prochaine sortie, la sortie 342, G One Plus Road.']];
 function look(zh){
  if(/坡道停车/.test(zh)){const k=Object.keys(HILL).find(k=>zh.includes(k)),h=HILL[k]||['on a hill','en pente'];
   return ['When it’s safe, pull over to the right and park, '+h[0]+'.','Quand c’est sécuritaire, rangez-vous à droite et stationnez, '+h[1]+'.']}
  const r=D.find(d=>d[0].test(zh));if(r)return [r[1],r[2]];
  const m=zh.match(/[（(]([^）)]*[A-Za-z][^）)]*)[）)]/);return m?[m[1].charAt(0).toUpperCase()+m[1].slice(1)+'.',null]:null}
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
  const zh=t.replace(/^考官[：:]\s*/,''),r=look(zh);if(!r)return;
  const say=VL==='fr'&&r[1]?r[1]:r[0],note=UL==='en'||UL==='fr'?'':zh.replace(/[（(][^）)]*[A-Za-z][^）)]*[）)]/g,'');
  const html=(VL==='fr'?'Examinateur : ':'Examiner: ')+kw(esc(say))+(note?'<br><small style="font-size:.82em;opacity:.85">考官：'+kw(esc(note),1)+'</small>':'');
  shown=html;BN.innerHTML=html;
  const cf=document.getElementById('cf');if(cf&&cf.textContent.trim()===t){cf.innerHTML=html;cf.classList.remove('go');cfWait=cf}
  BN.style.opacity='0';      /* 文字先藏着，和语音一起出来 */
  if(say!==lastSay||Date.now()-lastT>20000){lastSay=say;lastT=Date.now();want={say,t:Date.now()};trySay()}};
 // 什么时候读：游戏真的开始了、画面横着、转场已经结束（不在开始卡片、竖屏提示、叠画的时候读）。等到能读了再读
 let want=null,said1=false,cfWait=null;
 const showTxt=()=>{BN.style.opacity='';if(cfWait){const c=cfWait;cfWait=null;c.classList.remove('go');void c.offsetWidth;c.classList.add('go')}};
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
