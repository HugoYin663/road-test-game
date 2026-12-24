// ============================================================
// cockpit.js — 车内视角（全景贴图）、方向盘、仪表、三面后视镜（所有项目共用）
// ============================================================
// ================= 车内（极简：车顶横梁、A 柱、仪表台边缘、方向盘、中镜、两个外后视镜）=================
const cockpit=new T.Group();scene.add(cockpit);
const PH=(c,sh)=>new T.MeshPhongMaterial({color:c,shininess:sh||25,side:T.DoubleSide});
const DK=PH(0x20252c),DK2=PH(0x2f353e),BODY=new T.MeshPhongMaterial({color:C[0],shininess:70,specular:0x555555}),
 GL=new T.MeshPhongMaterial({color:0xa9c3d9,shininess:120,specular:0xffffff}),
 MIR=new T.MeshBasicMaterial({map:cv(64,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8fc4ee');g.addColorStop(.5,'#d3e8f6');g.addColorStop(.52,'#7d8088');g.addColorStop(1,'#5e6169');x.fillStyle=g;x.fillRect(0,0,w,h)})});
const cb=(w,h,d,m,x,y,z,rx,ry,rz)=>{const o=mesh(new T.BoxGeometry(w,h,d),m,x,y,z);o.rotation.set(rx||0,ry||0,rz||0);cockpit.add(o);return o};
// 两点之间的一根杆：两端落在指定点上，保证 A 柱与车顶、仪表台真正相连
const rod=(a,b,w,h,m)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),o=new T.Mesh(new T.BoxGeometry(w,h,L),m);o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.lookAt(b[0],b[1],b[2]);cockpit.add(o);return o};
const imC=document.createElement('canvas');imC.width=256;imC.height=60;const imX=imC.getContext('2d'),imT=new T.CanvasTexture(imC),IM=new T.MeshBasicMaterial({map:imT});
// 车顶：小轿车司机头顶到顶棚约一拳，挡风玻璃上沿比眼睛高约 29°（全景图 pano2：顶棚边缘按真车的平顶重新画过）
// 中镜贴在挡风玻璃上、顶棚边缘正下方（约 0.6 米前、0.26 米高，抬头约 20°；镜子上沿离顶棚边缘约 5 厘米，用一根短支杆连到贴在玻璃上沿的小底座）：平时往前看最多露出下面一小半（模糊、偏暗）；
// 看中镜时视线往上抬 MPIT、镜头拉近（中镜放大约 1.5 倍）、镜子变清楚（见文件末尾 MIRF）；看中镜这一步停留得长一些（MSLOW）
const MSLOW=.75;      /* 用户 11-29：停留再短一些（原来 .45 → .6 → .75） */      // 看中镜、看外后视镜：时间走得慢一些（各约 0.8～1 秒），视线停稳在镜子上，看得清
const MRY=0,MRZ=0;      // 中镜贴在挡风玻璃上（顶棚边缘下面一点），长边和顶棚边缘平行
// 视角：画面横向 95°（以前 110° 太广，东西都显得又小又远，像坐在车顶很高的大车里）
const FOVD=window.FOVO||85;      /* 视野 85°（试过 70°，最后还是用原来的） */
const WK=window.WKO!=null?WKO:Math.tan(FOVD/2*Math.PI/180)/Math.tan(42.5*Math.PI/180);      /* 视野收窄后近处的方向盘、仪表显得粗大：按视野比例缩回原来在画面里的大小（85° 时的样子），外面的景物照常 70° */
// 平时开车往前看：视线稍微往下（约 1.7°），画面上沿约比眼睛高 21°：中镜（约 20°）最多露出下面一小半，挡风玻璃上沿基本在画面外
const BASEP=-.03;
// 看镜子时视线正对镜子（驾驶员眼睛在车内 x=.38 处）：中镜（右上方）、左镜、右镜的方向（转头角、抬头量）
const SB=.03,SXD=.06,MYAW=.42,MPIT=.12,      // 中镜按车模的位置：挡风玻璃正中、上沿下面（在眼睛右前方约 41°、高约 11°），平时往前看在画面最右上角，几乎看不到；看时头往右转约 29°、稍微抬一点，剩下靠眼睛
            // 看中镜：镜子降低了 3.4 厘米（平时往前看时画面上方露出镜子下半截，暗、模糊），所以头只往右转约 22°、抬约 10°，剩下的靠眼睛——镜子出现在画面右上方，不用转到正对着它
      MLYAW=-.62,MLPIT=-.14,MRYAW=.99,MRPIT=-.1;
      // MRY：中镜朝司机这边转一点（真车的中镜也是斜着对着司机），从驾驶座看过去是正的
// 中镜：平时是空路，停车一会儿后显示后车车头（鸣笛时它就在后面）
function setMir(on){if(setMir.s===on)return;setMir.s=on;const x=imX,w=256,h=60,g=x.createLinearGradient(0,0,0,h);
 g.addColorStop(0,'#bfe0f5');g.addColorStop(.5,'#dff0fa');g.addColorStop(.5,'#8a8d94');g.addColorStop(1,'#6c6f77');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='#fff';x.lineWidth=2;x.setLineDash([10,10]);x.beginPath();x.moveTo(128,30);x.lineTo(128,h);x.stroke();x.setLineDash([]);
 if(on){x.fillStyle='#2b3440';x.beginPath();x.moveTo(98,10);x.lineTo(158,10);x.lineTo(170,30);x.lineTo(86,30);x.fill();
  x.fillStyle='#dfe3e8';x.fillRect(78,28,100,24);x.fillStyle='#2b2f36';x.fillRect(110,36,36,10);
  x.fillStyle='#ffe27a';x.beginPath();x.arc(92,38,6,0,7);x.arc(164,38,6,0,7);x.fill();x.fillStyle='#202429';x.fillRect(84,52,16,8);x.fillRect(156,52,16,8)}
 imT.needsUpdate=true}
setMir(false);
let cluster=null,CLM=null;
{ // 车内壳体：一张环绕驾驶员的全景图，贴在驾驶员眼睛处的透明球体内侧。转头时它跟车不动。
  // pano3：用用户给的小型 SUV 3D 模型（车内座椅、门板、顶棚、立柱）在驾驶员眼睛处烘焙出来的 360° 图，玻璃和车外部分透明（tools/bake-pano）
 const pt=new T.TextureLoader().load('assets/pano3.png?v=1208n');pt.minFilter=T.LinearFilter;pt.generateMipmaps=false;
 const sp=window.PANOSP=new T.Mesh(new T.SphereGeometry(1.3,128,32,0,Math.PI*2,Math.PI/2-1.05,2.1),new T.MeshBasicMaterial({map:pt,transparent:true,side:T.BackSide,depthWrite:false,fog:false}));
 window.PANOT=pt;sp.position.set(.38,0,0);sp.renderOrder=1;sp.frustumCulled=false;cockpit.add(sp);
 // 仪表盘：只画一次的静态图（两个圆表盘）
 const clT=(cv(256,80,(x,w,h)=>{x.fillStyle='#0b1118';x.beginPath();x.roundRect(0,0,w,h,14);x.fill();
  [[64,40],[192,40]].forEach(c=>{x.strokeStyle='#8fb4d8';x.lineWidth=3;x.beginPath();x.arc(c[0],c[1],30,.75*Math.PI,2.25*Math.PI);x.stroke();
   x.strokeStyle='#c9d6e3';x.lineWidth=1.5;for(let i=0;i<=8;i++){const a=.75*Math.PI+i*Math.PI*1.5/8;x.beginPath();x.moveTo(c[0]+Math.cos(a)*24,c[1]+Math.sin(a)*24);x.lineTo(c[0]+Math.cos(a)*30,c[1]+Math.sin(a)*30);x.stroke()}
   x.strokeStyle='#ff7a3a';x.lineWidth=2.5;x.beginPath();x.moveTo(c[0],c[1]);x.lineTo(c[0]-16,c[1]+14);x.stroke()});
  x.fillStyle='#8be3a0';x.fillRect(118,34,20,10)}));
 const cl=new T.Group();cl.position.set(.38,-.42,.9);cl.rotation.x=.25;cockpit.add(cl);CLM=cl;      /* 仪表台：圆角外壳、有厚度（哑光、受光，看得出边），表盘画面嵌在正面 */
 {const rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
  const hg=new T.ExtrudeGeometry(rr(.53,.175,.035),{depth:.03,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:3,curveSegments:8});hg.translate(0,0,.004);cl.add(new T.Mesh(hg,new T.MeshLambertMaterial({color:0x23272c})));
  const f=new T.Mesh(new T.PlaneGeometry(.5,.15625),new T.MeshBasicMaterial({map:clT,transparent:true}));f.rotation.y=Math.PI;f.position.z=-.004;cl.add(f)}
 { // 抬头显示（HUD）：挡风玻璃下部、驾驶员正前方的一个小车速数字（像雷克萨斯那样），看起来浮在车头前方约 2 米、视线下方约 6°；半透明，不挡路
  const hc=document.createElement('canvas');hc.width=640;hc.height=96;const hx=hc.getContext('2d'),ht=new T.CanvasTexture(hc);let last=null;
  const arrow=(x,d)=>{hx.beginPath();hx.moveTo(x+d*16,48);hx.lineTo(x-d*4,30);hx.lineTo(x-d*4,41);hx.lineTo(x-d*20,41);hx.lineTo(x-d*20,55);hx.lineTo(x-d*4,55);hx.lineTo(x-d*4,66);hx.closePath();hx.fillStyle='rgba(60,230,110,.95)';hx.fill()};
  const PG=(location.pathname.split('/').pop()||'').replace('.html',''),LIM=window.SPLIM||{exit:50,'highway-on':110,'highway-off':110,'highway-pol':110,residential:40,'three-point':40,parallel:40,'hill-park':40,'stop-left':40,'stop-4way':40,stall:15,headin:50}[PG]||60;      /* 各场景限速（和路边限速牌一致） */
  const draw=(v,g,sl,sr,gs)=>{hx.clearRect(0,0,640,96);const ov=+v>LIM;hx.shadowColor='rgba(0,0,0,.3)';hx.shadowBlur=ov?0:3;hx.fillStyle=ov?'#ff5a4a':'rgba(238,248,255,.95)';if(ov){hx.lineJoin='round';hx.lineWidth=3;hx.strokeStyle='rgba(60,0,0,.55)';hx.font='italic 700 66px Arial';hx.textAlign='right';hx.textBaseline='alphabetic';hx.strokeText(v,296,74)}      /* 限速以内白色，超过限速红色（多数车的做法） */hx.textBaseline='alphabetic';hx.textAlign='right';hx.font='italic 700 66px Arial';hx.fillText(v,296,74);hx.shadowBlur=3;hx.textAlign='left';hx.font='italic 700 22px Arial';hx.fillStyle='rgba(238,248,255,.95)';hx.fillText('km/h',302,74);
   if(g){hx.textAlign='center';hx.font='italic 700 46px Arial';hx.fillStyle=g==='R'?'rgba(255,190,90,.98)':'rgba(238,248,255,.95)';hx.fillText(g,178,74)}
   const gOn=gs!=null&&gs!=='';if(gOn&&!(+gs<1&&(Date.now()/120|0)%2)){const red=+gs<2,cl=red?'#ff5a4a':'rgba(238,248,255,.95)',x0=376;      /* 车距（秒）：像雪佛兰那样，前面有车才显示，小车图标＋秒数，在车速右边；不到 2 秒变红，不到 1 秒快速闪 */
    hx.shadowBlur=red?0:3;hx.fillStyle=cl;hx.save();hx.translate(x0-6,12);hx.scale(.86,.86);hx.beginPath();hx.moveTo(8,70);hx.lineTo(8,58);hx.quadraticCurveTo(10,52,16,52);hx.lineTo(19,44);hx.quadraticCurveTo(21,40,26,40);hx.lineTo(46,40);hx.quadraticCurveTo(51,40,53,44);hx.lineTo(56,52);hx.quadraticCurveTo(62,52,64,58);hx.lineTo(64,70);hx.closePath();hx.fill();
    hx.fillStyle='rgba(0,0,0,.55)';hx.fillRect(23,45,26,7);hx.fillStyle=cl;hx.fillRect(12,72,10,7);hx.fillRect(50,72,10,7);hx.restore();
    hx.textAlign='left';hx.font='italic 700 46px Arial';if(red){hx.lineJoin='round';hx.lineWidth=3;hx.strokeStyle='rgba(60,0,0,.55)';hx.strokeText(gs+'s',x0+54,74)}hx.fillText(gs+'s',x0+54,74);hx.shadowBlur=3}
   if(sl)arrow(110,-1);if(sr)arrow(gOn?580:420,1);ht.needsUpdate=true};      /* 像参考图：粗斜体车速，单位小字贴在右下；挡位在车速左边；转向灯箭头在两侧（打灯时跟着闪） */
  draw('0');const D=2.2,HK=Math.tan(FOVD/2*Math.PI/180)/Math.tan(35*Math.PI/180)*(window.HUDS||.9),hm=new T.Mesh(new T.PlaneGeometry(.8125*HK,.122*HK),new T.MeshBasicMaterial({map:ht,transparent:true,depthTest:false,depthWrite:false,fog:false,opacity:1}));
  hm.position.set(.38+(.40625-.65*395/512)*HK,      /* 画布加宽到右边（放车距），每像素大小不变 */-D*Math.tan(6*Math.PI/180),D);hm.rotation.y=Math.PI;hm.renderOrder=20;hm.frustumCulled=false;cockpit.add(hm);window.HUDM=hm;      /* 车速数字的中间对着方向盘中心，km/h 和车距在右边 */
  const $e=id=>document.getElementById(id),shown=e=>!!e&&getComputedStyle(e).display!=='none'&&+(e.style.opacity||1)>.5;
  hm.onBeforeRender=()=>{window.HUDT=performance.now();const e=$e('sp'),v=e?e.textContent.trim():'0',ge=$e('gear'),g=ge&&shown(ge)?ge.textContent.trim():'',sg=$e('sg'),on=shown(sg),t=sg?sg.textContent:'',rs=typeof R!=='undefined'&&R?R.sig:null,sl=on&&(rs==='L'||(rs!=='R'&&/⬅|←/.test(t))),sr=on&&(rs==='R'||(rs!=='L'&&/➡|→/.test(t))),gs=window.GAPS!=null?Math.min(9.9,window.GAPS).toFixed(1):'',k=[v,g,sl,sr,gs,gs!==''&&+gs<1?(Date.now()/120|0)%2:0].join('|');if(k!==last){last=k;draw(v,g,sl,sr,gs)}};
  setInterval(()=>{const e=$e('sp');if(!e)return;const d=e.parentElement,box=d.parentElement,on=performance.now()-(window.HUDT||0)<400;box.style.visibility=on?'hidden':''},150)}      /* 车速、挡位、转向灯都显示在挡风玻璃上；左上角小框开车时不显示，看不到挡风玻璃时（俯视）才出现 */
 // 中间后视镜：短支架
 rod([0,.2,.475],[0,.147,.44],.018,.018,DK);{const j=new T.Mesh(new T.SphereGeometry(.016,10,8),DK);j.position.set(0,.147,.44);cockpit.add(j)}   /* 连杆一直插进镜壳背面，加一个球形接头，不留缝 */cb(.06,.03,.012,DK,0,.204,.478);{      /* 镜壳和镜面：参照用户给的照片——薄薄的无边框长条镜，四角小圆角，镜面几乎占满 */
  const sh=new T.Shape(),W=.25,H=.064,r=.012;{const x=-W/2,y=-H/2;sh.moveTo(x+r,y);sh.lineTo(x+W-r,y);sh.quadraticCurveTo(x+W,y,x+W,y+r);sh.lineTo(x+W,y+H-r);sh.quadraticCurveTo(x+W,y+H,x+W-r,y+H);sh.lineTo(x+r,y+H);sh.quadraticCurveTo(x,y+H,x,y+H-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y)}
  const hb=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:1,curveSegments:6}),DK);hb.position.set(0,.115,.424);cockpit.add(hb);
  const gs=new T.Shape(),w=.242,h=.057,q=.009;{const x=-w/2,y=-h/2;gs.moveTo(x+q,y);gs.lineTo(x+w-q,y);gs.quadraticCurveTo(x+w,y,x+w,y+q);gs.lineTo(x+w,y+h-q);gs.quadraticCurveTo(x+w,y+h,x+w-q,y+h);gs.lineTo(x+q,y+h);gs.quadraticCurveTo(x,y+h,x,y+h-q);gs.lineTo(x,y+q);gs.quadraticCurveTo(x,y,x+q,y)}
  const gg=new T.ShapeGeometry(gs,8),ps=gg.attributes.position,uv=gg.attributes.uv;for(let i=0;i<ps.count;i++)uv.setXY(i,ps.getX(i)/w+.5,ps.getY(i)/h+.5);
  const gm=new T.Mesh(gg,IM);gm.rotation.y=Math.PI;gm.position.set(0,.115,.4205);cockpit.add(gm)}}
// 方向盘：只有轮圈、辐条和中心
const wheelP=new T.Group();wheelP.position.set(.38,-.4,.62+.62*(1-WK)*.5);      // 方向盘上移：能看到一半多一点，包括中间的标志
wheelP.rotation.x=.5;{const k=.88*WK*wheelP.position.z/.62;wheelP.scale.set(k,k,k)}cockpit.add(wheelP);
const wheel=new T.Group();wheelP.add(wheel);
wheel.add(mesh(new T.TorusGeometry(.17,.03,12,32),DK,0,0,0));
// 按屏幕比例摆放方向盘：不管电脑还是手机，方向盘中心（标志）都在画面下沿往上一点，露出一半多一点
function fitWheel(){const vh=Math.min(105,2*Math.atan(Math.tan(FOVD/2*Math.PI/180)/cam.aspect)*180/Math.PI)/2*Math.PI/180,ang=vh*.88+.05-Math.atan(BASEP);      // 方向盘中心在画面下沿往上约四分之一处
 wheelP.position.y=-wheelP.position.z*Math.tan(ang);if(CLM)CLM.position.y=-CLM.position.z*Math.tan(Math.max(.05,ang-.12))}
wheel.add(mesh(new T.BoxGeometry(.3,.04,.03),DK,0,0,0));wheel.add(mesh(new T.BoxGeometry(.04,.15,.03),DK,0,-.09,0));
{const hub=mesh(new T.CylinderGeometry(.068,.068,.05,20),DK2,0,0,0);hub.rotation.x=Math.PI/2;wheel.add(hub);
 const lg=mesh(new T.PlaneGeometry(.05,.083),new T.MeshBasicMaterial({map:new T.TextureLoader().load((window.BRAND&&BRAND.logo)||'assets/logo.png'),transparent:true}),0,.003,-.0265);lg.rotation.y=Math.PI;wheel.add(lg)}   // 方向盘中间的亮银色标志
const rr=(w,h,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
// 三个后视镜的贴图：一个朝后的小镜头，画面左右翻转后贴在镜面上
let BST=null;function BSMTEX(){if(BST)return BST;const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.strokeStyle='#ffa31a';x.lineWidth=2.6;x.lineJoin=x.lineCap='round';      // 盲点监测图标：两辆一样大的车（俯瞰，细线轮廓），一辆在左下、一辆在右上；右镜用镜像
 const car=(cx,cy,w,h)=>{const x0=cx-w/2,y0=cy-h/2,r=w*.42;      // 俯瞰的车：车头朝上的圆角车身，前挡、后挡两道弧线
  x.beginPath();x.moveTo(x0+r,y0);x.lineTo(x0+w-r,y0);x.quadraticCurveTo(x0+w,y0,x0+w,y0+r);x.lineTo(x0+w,y0+h-r*.7);x.quadraticCurveTo(x0+w,y0+h,x0+w-r*.7,y0+h);x.lineTo(x0+r*.7,y0+h);x.quadraticCurveTo(x0,y0+h,x0,y0+h-r*.7);x.lineTo(x0,y0+r);x.quadraticCurveTo(x0,y0,x0+r,y0);x.stroke();
  x.beginPath();x.moveTo(x0+2.5,y0+h*.36);x.quadraticCurveTo(cx,y0+h*.27,x0+w-2.5,y0+h*.36);x.stroke();
  x.beginPath();x.moveTo(x0+2.5,y0+h*.76);x.quadraticCurveTo(cx,y0+h*.82,x0+w-2.5,y0+h*.76);x.stroke()};
 car(15,42,13,24);car(49,22,13,24);
 {const a0=Math.atan2(-20,34);x.lineWidth=2.2;[7,12].forEach(r=>{x.beginPath();x.arc(23,37,r,a0-.5,a0+.5);x.stroke()})}      // 两车之间两道弧线（像喇叭的声波）：提示旁边有车
 BST=new T.CanvasTexture(cv);return BST}
const MR=[];function mkMir(w,h,pos,dir,fov){const rt=new T.WebGLRenderTarget(w,h,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});rt.texture.wrapS=T.RepeatWrapping;rt.texture.repeat.x=-1;rt.texture.offset.x=1;
 const m={rt,c:new T.PerspectiveCamera(fov,w/h,.3,300),pos:new T.Vector3(pos[0],pos[1],pos[2]),dir:new T.Vector3(dir[0],dir[1],dir[2]).normalize()};MR.push(m);return m}
const MO=window.MIROLD,MRI=mkMir(256,60,[0,.115,.415],[0,-.04,-1],MO?12:6.6),MRL=mkMir(256,128,[.861,-.155,.738],[window.MIRYL!=null?MIRYL:.22,-.03,-1],MO?18:10.5),      /* 中镜约 28°、左镜约 21° 宽（接近真车的平面镜：后车看起来的远近和挡风玻璃里一致）；右镜仍是 35° 左右（真车右镜是凸面镜，看起来比实际远） */MRR=mkMir(256,128,[-.84,-.155,.735],[-(window.MIRYR!=null?MIRYR:.22),-.03,-1],18);      // 左右外后视镜：位置、外壳和镜面形状都直接用车模上的
IM.map=MRI.rt.texture;IM.needsUpdate=true;
// 左右外后视镜：外壳（车身色）和镜面用车模上的形状（lib/mirgeo.js）。车门、A 柱挡住的部分不画——按全景图在那个方向是不是透明（玻璃）来决定
function mgGeo(k){const o=MIRGEO[k],b=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer,q=new Uint16Array(b(o.p)),ix=new Uint16Array(b(o.i)),p=new Float32Array(q.length);
 for(let i=0;i<q.length;i++)p[i]=o.mn[i%3]+q[i]/65535*o.sc;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals();return g}
function occMat(o){return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{prot:window.PANOROT=window.PANOROT||{value:0},pano:{value:window.PANOT},map:{value:o.map||null},col:{value:new T.Color(o.col||0xffffff)}},
 vertexShader:'varying vec3 vP,vN;varying vec2 vU;void main(){vP=position;vN=normal;vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D pano;uniform float prot;uniform vec3 col;${o.map?'uniform sampler2D map;':''}varying vec3 vP,vN;varying vec2 vU;
 void main(){vec3 d=normalize(vP-vec3(${.38-SXD},0.,-${SB}));float ph=atan(d.z,-d.x)-prot;if(ph<0.)ph+=6.2831853;float th=acos(clamp(d.y,-1.,1.));
  if(texture2D(pano,vec2(ph/6.2831853,1.-(th-.5207963)/2.1)).a>.5)discard;
  ${o.map?'gl_FragColor=texture2D(map,vec2(1.-vU.x,vU.y));':'float l=.5+.5*abs(dot(normalize(vN),normalize(vec3(.3,1.,.4))));gl_FragColor=vec4(col*l,1.);'}}`})}
[['LB','LG',MRL,.92],['RB','RG',MRR,.95]].forEach(([kb,kg,M,SC])=>{const KX=.79;      /* 车模的镜子太扁长（宽:高≈1.9）；横向再收窄，宽:高≈1.5，和最早的镜子比例一样 */const bg=mgGeo(kb),gg=mgGeo(kg);
 const bf=(()=>{const P=bg.attributes.position,f=new Uint8Array(P.count);for(let i=0;i<P.count;i++)f[i]=Math.abs(P.getX(i))<(window.BFX||(window.MIRNAT!==0||kb==='LB'?.715:.70))?1:0;return f})();      /* 贴车身的底座（离车中心 0.715 米以内）：单独画成黑色塑料座，和真车一样 */
 const NAT=window.MIRNAT!==0;      /* 用车模原来的位置和底座（和车门是一套，最自然）；MIRNAT=0 时是往后挪、放低的特斯拉式 */if(!NAT){const dz=window.MIRDZ!=null?MIRDZ:-.12,dy=window.MIRDY!=null?MIRDY:0;[bg,gg].forEach(g=>g.translate(0,dy,dz))}      /* 两面镜子都整块往后挪 12 厘米（按真车位置）；车模原来的底座不画，换成下面一根深色连接件 */
 { // 外后视镜缩小一点（以贴着车门那一边为中心）：车模的镜子偏大；左镜离眼睛近、又在宽视角画面的边上，看起来更长
  bg.computeBoundingBox();gg.computeBoundingBox();const b=bg.boundingBox,c=new T.Vector3();gg.boundingBox.getCenter(c);const ax=new T.Vector3(kb==='LB'?b.min.x:b.max.x,c.y,c.z);
  [bg,gg].forEach(g=>{g.translate(-ax.x,-ax.y,-ax.z);g.scale(SC*KX,SC,SC*KX);g.translate(ax.x,ax.y,ax.z)});gg.computeBoundingBox();gg.boundingBox.getCenter(c);M.pos.copy(c)}
 {const ix=bg.index.array,A=[];for(let i=0;i<ix.length;i+=3)if(NAT||!(bf[ix[i]]&&bf[ix[i+1]]&&bf[ix[i+2]]))A.push(ix[i],ix[i+1],ix[i+2]);const gh=bg.clone();gh.setIndex(A);cockpit.add(new T.Mesh(gh,occMat({col:BODY.color.getHex()})))}
  if(!NAT){const sg=kb==='LB'?1:-1,P=bg.attributes.position;let xi=9,yb=9,zr=9;for(let i=0;i<P.count;i++)if(!bf[i])xi=Math.min(xi,Math.abs(P.getX(i)));for(let i=0;i<P.count;i++)if(!bf[i]&&Math.abs(P.getX(i))<xi+.04){yb=Math.min(yb,P.getY(i));zr=Math.min(zr,P.getZ(i))}
   const z0=zr+(window.FZ0||.03),z1=window.ARMZ1||.95,top=yb+.004,bot=yb-.14,r=.035,sh=new T.Shape();sh.moveTo(z1,bot);sh.lineTo(z1,top);sh.lineTo(z0+r,top);sh.quadraticCurveTo(z0,top,z0,top-r);sh.lineTo(z0,bot);sh.lineTo(z1,bot);
   const fg=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:3,curveSegments:10});fg.rotateY(-Math.PI/2);fg.translate(sg*(xi+.02),0,0);cockpit.add(new T.Mesh(fg,occMat({col:window.FCOL||0x24272b})))}      /* 特斯拉式：镜子下面一块平滑的深色底座，上沿贴住镜壳下沿，往前接到 A 柱根部、往下伸进车门（被车门、A 柱挡住的部分不显示），和车门内饰连成一片、不露缝 */      /* 镜壳（车模原来的竖底座不画：镜壳直接装在车窗前角的三角饰板上） */

 const ps=gg.attributes.position,n=ps.count,c=new T.Vector3();for(let i=0;i<n;i++)c.add(new T.Vector3().fromBufferAttribute(ps,i));c.divideScalar(n);
 const v=c.clone().sub(new T.Vector3(.38,0,0)).normalize(),R=new T.Vector3().crossVectors(v,new T.Vector3(0,1,0)).normalize(),U=new T.Vector3().crossVectors(R,v).normalize();      // 驾驶员看过去的“右”和“上”
 let a=[1e9,-1e9,1e9,-1e9];const tmp=new T.Vector3(),uu=[];for(let i=0;i<n;i++){tmp.fromBufferAttribute(ps,i).sub(c);const x=tmp.dot(R),y=tmp.dot(U);uu.push(x,y);a=[Math.min(a[0],x),Math.max(a[1],x),Math.min(a[2],y),Math.max(a[3],y)]}
 const uv=new Float32Array(n*2);for(let i=0;i<n;i++){uv[i*2]=(uu[i*2]-a[0])/(a[1]-a[0]);uv[i*2+1]=(uu[i*2+1]-a[2])/(a[3]-a[2])}gg.setAttribute('uv',new T.BufferAttribute(uv,2));
 const gm=new T.Mesh(gg,occMat({map:M.rt.texture}));      /* 镜面要左右翻转：自己写的着色器不会用贴图的 repeat=-1，所以在着色器里翻 */gm.renderOrder=1;cockpit.add(gm)
 {const w=a[1]-a[0],h=a[3]-a[2],sz=Math.min(w,h)*.4,side=kb==='LB'?'L':'R',ox=kb==='LB'?a[0]+sz*.75:a[1]-sz*.75,P0=c.clone().addScaledVector(R,ox).addScaledVector(U,a[3]-sz*.75).addScaledVector(v,-.006);      /* 盲点监测灯：镜面外侧上角（左镜左上、右镜右上）一个琥珀色小图标（两辆错开的车）；旁边车道盲区里有车就亮，往那边打灯时闪 */
  const ic=new T.Mesh(new T.PlaneGeometry(sz,sz),new T.MeshBasicMaterial({map:BSMTEX(),transparent:true,depthTest:false,depthWrite:false,color:0x3a3a3a}));ic.position.copy(P0);{const zf=v.clone().negate(),xr=new T.Vector3().crossVectors(U,zf).normalize();ic.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xr,U,zf))}ic.frustumCulled=false;ic.material.side=T.DoubleSide;if(side==='R')ic.scale.x=-1;ic.renderOrder=2;
  ic.onBeforeRender=()=>{const st=(window.BSM||{})[side]||0;ic.material.color.setHex(st===1||(st===2&&(performance.now()/180|0)%2===0)?0xffffff:0x3a3a3a)};cockpit.add(ic)}});
[BODY,MIR].forEach(m=>{m.transparent=true;m.depthTest=false});
let lastH=0;
// 驾驶视角里的引擎盖：从前挡风玻璃下沿一直到车头，挡住车头前面近处的地面（真车上离前车 1.5 米左右就看不到它的后保险杠了）
{const NU=48,NV=32,P=[],I=[],CL=[];const SS=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
 // 一张规则的弧面：左右方向是平缓的拱（中间高、两边低），前后方向往车头慢慢低下去，前缘在俯视里是一段圆弧；颜色统一深蓝、哑光，不出亮斑
 for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=i/NU*2-1,v=1-Math.pow(1-j/NV,1.4);      /* 车头那头的网格密一些，前缘的圆弧才顺 */
  // 参照真轿车（驾驶座看出去）：引擎盖几乎是平的、往前微微低下去，前缘差不多是一条横线，两边略往后收；
  // 左右两侧是翼子板，比引擎盖稍高一点，中间有一条接缝；车头最前面往下圆过去，不是刀口
  const au=Math.abs(u),fd=SS((au-.72)/.22),x=u*(.91+.04*Math.min(1,v/.3)),cr=SS((au-.7)/.3),zF=2.17-.07*u*u-.1*cr*cr,z=1.05+(zF-1.05)*v;
  const nose=Math.max(0,(v-.74)/.26),y=-.33-.04*v*v-.03*v-.02*u*u+.012*fd-.075*nose*nose;      /* 前面约四分之一往下圆过去（起头是相切的，不起棱），两个前角在俯视里也往后圆 */      /* 眼睛到引擎盖前缘约 2.15 米（按实车量的 2.1～2.2 米）；车头前缘约离地 0.85 米（和真车差不多）：离前车 1 米左右就看不到它的后保险杠了 */
  P.push(x,y,z);const seam=au>.785&&au<.815?.55:1,k=(1-.1*u*u-.1*v-.22*nose)*seam*(1-.07*fd);CL.push(.11*k,.29*k,.6*k)}      /* 颜色固定（不受阳光方向影响）：中间稍亮、两边和车头稍暗，整块都是深蓝 */
 for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,b=a+1,c=a+NU+1,d=c+1;I.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(CL,3));g.setIndex(I);
 const hood=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,transparent:true}));hood.renderOrder=.5      /* 和地上的标线一起放在“透明”那一批里、排在标线后面画：标线就不会透过引擎盖 */;cockpit.add(hood);
 // 前挡风玻璃下面那块黑色塑料板（cowl）：和引擎盖是分开的，从仪表台下沿一直到引擎盖后沿；车内的仪表台、A 柱用全景图（画在它上面）
 {const P=[],I=[],NU=24,NV=4;for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=i/NU*2-1,v=j/NV;const fd=(t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)})((Math.abs(u)-.72)/.22);P.push(u*.96,-.5+(.152-.02*u*u+.012*fd)*v,.78+.36*v)}      /* 黑板的上沿跟着引擎盖后沿的高度走（两边翼子板高一点），中间不留缝 */
  for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,b=a+1,c=a+NU+1,d=c+1;I.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const cw=new T.Mesh(g,new T.MeshLambertMaterial({color:0x17191d,side:T.DoubleSide,depthWrite:false,transparent:true}));cw.renderOrder=.4;cockpit.add(cw);
  // 改用车模的车头：引擎盖、翼子板、雨刮、车头格栅、A 柱外侧都用车模的形状（lib/mirgeo.js 的 EXTGEO），平滑、比例对；原来自己画的引擎盖和黑板不用了
  if(window.EXTGEO){hood.visible=false;cw.visible=false;
   [['B',C[0]],['K',0x1a1c20]].forEach(([k,col])=>{const o=EXTGEO[k],b=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer,q=new Uint16Array(b(o.p)),ix=o.i32?new Uint32Array(b(o.i)):new Uint16Array(b(o.i)),pp=new Float32Array(q.length);
    for(let i=0;i<q.length;i++)pp[i]=o.mn[i%3]+q[i]/65535*o.sc;const HS=window.HOODS!=null?HOODS:0;for(let i=0;i<pp.length;i+=3)pp[i+1]-=HS*Math.max(0,pp[i+2]-.9);      /* 车模是小型 SUV，车头高；轿车的引擎盖往前斜下去（参考轿车侧面图）：越往前压得越低，前缘约低 0.2 米，坐在驾驶座上基本看不到引擎盖 */const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pp,3));g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals();
    const m=occMat({col});m.transparent=true;const me=new T.Mesh(g,m);me.renderOrder=.5;me.frustumCulled=false;cockpit.add(me);
    if(k==='B'){const m3=occMat({col:0x1a1c20});m3.transparent=true;[[-.02,-.01],[-.04,-.02]].forEach(([dy,dz])=>{const m2=new T.Mesh(g,m3);m2.position.set(0,dy,dz);m2.renderOrder=.44;m2.frustumCulled=false;cockpit.add(m2)})}      /* 引擎盖后沿下面再垫两层深色的同形件：补上引擎盖和仪表台之间左边那条缝 */
    if(k==='K')[[-.012,.012],[-.024,.004]].forEach(([dy,dz])=>{const m2=new T.Mesh(g,m);m2.position.set(0,dy,dz);m2.renderOrder=.45;m2.frustumCulled=false;cockpit.add(m2)})})      /* 黑色部件（雨刮、引擎盖后沿的黑条）各零件之间有细缝，能看到地面：往下垫两层同样的黑件把缝补上 */}}}      // 所有场景共用：引擎盖 + 挡风玻璃下的黑板（cowl）

// ---------- 中镜：平时模糊，看中镜时放大、清楚 ----------
// 平时：中镜画面用一张很小的贴图（48×12）放大，自然就是糊的，颜色也压暗一点（余光里只看得出“后面有没有东西”）
// 看中镜（R.pit 抬到 MPIT 附近）：换回清楚的贴图（256×64），整个画面拉近（视角缩小约 35%），中镜看起来大一些
let MIRF=0,SMF=0,ZH=0;
// 观察路口（左-右-左）时的转头：用平顺的弹簧曲线（起步、到位都是慢慢的），不再一下子甩过去
const SCANK=.85;      // 观察路口整套动作再放慢一点（约 3.6 秒），转头角度也小一点（左约 63°、右约 52°），不晕
// 座位往后 SB 米（全景图按往后的眼睛位置重新烘焙）：车上的东西（镜子、引擎盖、方向盘、仪表、中镜）都离眼睛远一点
cockpit.children.forEach(o=>{if(o.material&&o.material.map===window.PANOT)return;o.position.z+=SB;if(o!==wheelP&&o!==CLM)o.position.x+=SXD});MR.forEach(m=>{m.pos.z+=SB;m.pos.x+=SXD});[MRL,MRR].forEach((m,i)=>{m.cp=m.pos.clone();m.cp.x=(i?-1:1)*1.06});      /* 镜子里的画面从车身外约 12 厘米处看（外车模车身侧面离中线约 0.94 米）：真镜子在车身外面，镜子内侧边缘能露出一点自己的车身 */      // 司机往右 SXD 米（头在 A 柱和中镜正中间）：车上的东西往左挪；方向盘和仪表跟着司机
// 像人眼一样“跳”着看（扫视）：0.18 秒内快速转到目标，到了就定住；不再像摄像机一样横扫
window.SACC=(R,tg,dt,tp)=>{R.sacT=R.t||0;const D=.18,P=tp==null?(R.pit||0):tp;let S=R.sac;if(!S||S.b!==tg||S.pb!==P){S=R.sac={a:R.yaw||0,b:tg,pa:R.pit||0,pb:P,t:Math.abs(tg-(R.yaw||0))<.02&&Math.abs(P-(R.pit||0))<.02?D:0}}S.t=Math.min(D,S.t+dt);const x=S.t/D,e=x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;R.yaw=S.a+(S.b-S.a)*e;R.pit=S.pa+(S.pb-S.pa)*e;R.yv=0;return S.t>=D};
window.SACOFF=()=>{const o=document.getElementById('sacDim');if(o&&o.style.opacity!=='0')o.style.opacity='0'};
window.HTURN=(R,tg,dt)=>{const n=R.t||0;if(!(Math.abs(n-(R.yvN==null?-9:R.yvN))<.2))R.yv=0;R.yvN=n;const w=5;R.yv=(R.yv||0)+(w*w*(tg-R.yaw)-2*w*R.yv)*dt;R.yaw+=R.yv*dt};
{const st=document.createElement('style');st.textContent='#bn.mirdim{opacity:.12!important;transition:opacity .2s}';document.head.appendChild(st)}
{const HI=MRI.rt,LO=new T.WebGLRenderTarget(40,10,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});LO.texture.wrapS=T.RepeatWrapping;LO.texture.repeat.x=-1;LO.texture.offset.x=1;
 const r0=ren.render.bind(ren);let lt=0;
 ren.render=function(sc,c){
  if(c===cam&&cockpit.visible){const now=performance.now(),dt=Math.min(.1,(now-lt)/1000||0);lt=now;
   let p=0,y=0;try{if(R&&!R.over){p=R.pit||0;y=R.yaw||0}}catch(e){}
   // 视线离哪面镜子近：越近拉得越近（中镜 20%、右镜 45%、左镜 25%）。从一面镜子直接转到下一面时，拉近的程度连续变化，不会先拉远再拉近（看起来像先往后缩一下）
   const near=(yy,pp)=>Math.max(0,Math.min(1,(.75-Math.hypot(y-yy,p-pp))/.5)),nC=Math.max(0,Math.min(1,(.32-Math.hypot(y-MYAW,p-MPIT))/.2)),      /* 中镜离正前方很近：范围要收小，平时往前看时它保持暗、模糊 */nR=near(MRYAW,MRPIT),nL=near(MLYAW,MLPIT);
   MIRF+=((nC>.5||(MIRF>.5&&Math.hypot(y,p)>.2)?1:0)-MIRF)*Math.min(1,dt*8);      /* 看过中镜后接着看右镜、盲点：中镜一直亮着、清楚，头转回前方才变暗 */
   const rt=MIRF>.25?HI:LO;if(MRI.rt!==rt){MRI.rt=rt;IM.map=rt.texture;IM.needsUpdate=true}
   IM.color.setScalar(.4+.6*MIRF);      /* 平时余光里的中镜：暗 */
   {const bn=document.getElementById('bn');if(bn)bn.classList.toggle('mirdim',MIRF>.4)}      /* 看中镜时上方的考官指令条先变淡，不挡镜子 */
   // 变焦：眼睛不动、只转头。一离开正前方就慢慢变焦到固定的 30%，在几面镜子、盲点之间转来转去时一直保持不变（不会一会儿近一会儿远），转回正前方才恢复
   let scn=false;try{scn=R&&(R.scT>=0||!!R.hold||!!R.noZ)}catch(e){}      /* 停车场的左右侧观察也不变焦（否则转回来时画面一缩，像往后靠） */      // 观察路口时不变焦（只有看镜子、看盲点时变焦）
   const zt=0;      /* 看镜子、看盲点都不变焦（人眼不会拉近）：只转头，画面大小一直不变，没有缩放感 */SMF+=(zt-SMF)*Math.min(1,dt*10);const z=SMF;
   if(z>.002){const f0=c.fov;c.fov=f0*(1-z);c.updateProjectionMatrix();r0(sc,c);c.fov=f0;c.updateProjectionMatrix();return}}
  return r0(sc,c)}}
