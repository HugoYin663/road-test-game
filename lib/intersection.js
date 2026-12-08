// ============================================================
// intersection.js — 十字路口：路面、人行道、标线、信号灯（红绿灯类项目共用）
// ============================================================
// 路口尺寸：hwM＝南北主路半宽，hwX＝东西横路半宽。页面里先写 var IXO={ltl:1,hwM:13} 就会给主路加上左转专用道（绿灯左转用）
const IXO_=(typeof IXO!=='undefined'&&IXO)||{},hwM=IXO_.hwM||hw,hwX=IXO_.hwX||hw,LTL=!!IXO_.ltl,DM=hwM-hw,DX=hwX-hw;
// 地面与路面
const asp=M(0xffffff,{map:noise('#6c6c75',80,50)});
const EXT=800;      // 路口四个方向的道路、人行道、草地、标线都画到 500 米（转完弯往前开 200 多米也看不到尽头）
box(2*EXT+100,.1,2*EXT+100,asp,0,-.004,0);box(2*hwM,.1,2*EXT+100,asp,0,0,0);box(2*EXT+100,.1,2*hwX,asp,0,.004,0);
// 带圆角的路缘人行道（米色）
const CL=hw+3.75,WS=.9,XT=12.3;   // 人行道中心线、半宽（总宽1.8米）、缓坡终点（刚好在另一条人行道的边缘之前）
const xaf=(z,R2)=>{const c=hw+6;return c-Math.sqrt(R2*R2-(c-z)**2)};
function islandShape(o){const s=new T.Shape(),r=6,e=EXT,c=hw+r,R2=r-o,N=48,cl=CL,w=WS,xe=XT;
 const zA1=cl+w,zA2=cl-w,xA=z=>c-Math.sqrt(R2*R2-(c-z)**2);
 s.moveTo(c,hw+o);s.lineTo(e,hw+o);s.lineTo(e,e);s.lineTo(hw+o,e);s.lineTo(hw+o,c);
 const arc=[];for(let i=0;i<=N;i++){const th=Math.PI+i/N*Math.PI/2;arc.push([c+R2*Math.cos(th),c+R2*Math.sin(th)])}
 arc.filter(p=>p[1]>zA1).forEach(p=>s.lineTo(p[0],p[1]));
 s.lineTo(xA(zA1),zA1);s.lineTo(xe,zA1);s.lineTo(xe,zA2);s.lineTo(xA(zA2),zA2);
 arc.filter(p=>p[1]<zA2&&p[0]<cl-w).forEach(p=>s.lineTo(p[0],p[1]));
 s.lineTo(cl-w,xA(cl-w));s.lineTo(cl-w,xe);s.lineTo(cl+w,xe);s.lineTo(cl+w,xA(cl+w));
 arc.filter(p=>p[0]>cl+w).forEach(p=>s.lineTo(p[0],p[1]));
 return s}
function island(o,h,col,sx,sz){const g=new T.ExtrudeGeometry(islandShape(o),{depth:h,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,h,0);
 const m=new T.Mesh(g,M(col,{side:T.DoubleSide}));m.scale.set(sx,1,sz);m.position.set(sx*DM,0,sz*DX);m.receiveShadow=true;scene.add(m)}
const bx=(w,h,d,c,x,y,z)=>{const m=mesh(new T.BoxGeometry(w,h,d),M(c),x,y,z);m.receiveShadow=true;scene.add(m)};
// 缓坡：路面一端沿路缘圆弧、与路面齐平，向人行道方向平缓抬升，终点接人行道转角平台
function ramp(alongZ,sx,sz){const N=16,W=WS-.005,pos=[],idx=[],hr=.05,ht=.12,rows=[];
 for(let i=0;i<=N;i++){const z=CL-W+2*W*i/N,xa=xaf(z,6);rows.push([[xa,hr,z],[XT+.02,ht,z]])}
 const push=v=>{const p=alongZ?[v[2],v[1],v[0]]:v;pos.push(p[0],p[1],p[2]);return pos.length/3-1};
 const ids=rows.map(r=>r.map(push));
 for(let i=0;i<N;i++){const a=ids[i][0],b=ids[i][1],c=ids[i+1][0],d=ids[i+1][1];idx.push(a,b,c,b,d,c)}
 [0,N].forEach(i=>{const r=rows[i],b0=push([r[0][0],hr-.01,r[0][2]]),b1=push([r[1][0],hr-.01,r[1][2]]),t=ids[i];idx.push(t[0],t[1],b1,t[0],b1,b0)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new T.Mesh(g,M(0x9b9da3,{side:T.DoubleSide}));m.scale.set(sx,1,sz);m.position.set(sx*DM,0,sz*DX);m.receiveShadow=true;scene.add(m)}
[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(a=>{island(0,.09,0x9b9da3,a[0],a[1]);island(.35,.10,0x7bbf52,a[0],a[1]);ramp(false,a[0],a[1]);ramp(true,a[0],a[1]);
 // 两条人行道在转角处连成一体：各自从缓坡终点起一直通到远处，转角处重叠成平台
 const ln=EXT-XT,mid=(EXT+XT)/2,W2=2*WS;bx(W2,.031,ln,0x9b9da3,a[0]*(CL+DM),.1055,a[1]*(mid+DX));bx(ln,.03,W2,0x9b9da3,a[0]*(mid+DM),.105,a[1]*(CL+DX))});
// 中央绿化隔离带
// 普通路口：隔离带在路中间（2 米宽）
// 有左转专用道的路口（照实际路口）：每段路都是“错开”的——驶入一侧的左转道紧贴路中线（0–3.5 米），隔离带在驶离一侧（0–3.5 米），
// 所以隔离带正对着对面那段路的左转道；直行道（3.5–7、7–10.5）各段对齐；左转车在路口里要做 S-shift
if(!LTL)[-1,1].forEach(sg=>{const len=EXT,c=sg*(hwX+6+len/2),c2=sg*(hwM+6+len/2);
 box(2,.09,len,0x9b9da3,0,.045,c);box(1.3,.1,len,0x6fae4a,0,.05,c);box(len,.09,2,0x9b9da3,c2,.045,0);box(len,.1,1.3,0x6fae4a,c2,.05,0)});
const NT=7,NL=6,MD0=NT+NL;      // 隔离带：尖头离路缘线 NT 米，NL 米长逐渐变宽，MD0 米以后全宽
// 隔离带尖头（照实际路口：靠路口的一头是尖的，左转车好转进去）：尖端在 z=0，往 +z 逐渐变宽到 ±w
function noseP(w,len,h){const s=new T.Shape();s.moveTo(-.18,.12);s.quadraticCurveTo(0,-.04,.18,.12);s.quadraticCurveTo(w*.7,len*.4,w,len);s.lineTo(-w,len);s.quadraticCurveTo(-w*.7,len*.4,-.18,.12);
 const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,h,0);return g}
// 隔离带四周的黄线（照实际路口）：贴着隔离带路缘外侧一圈黄线，尖头处绕过去
function noseYel(w,len){const P=(ww,dz)=>{const c1=new T.QuadraticBezierCurve(new T.Vector2(ww,len),new T.Vector2(ww*.7,len*.4+dz*.4),new T.Vector2(.18+(ww-1.75)*.6,.12+dz)),c2=new T.QuadraticBezierCurve(new T.Vector2(.18+(ww-1.75)*.6,.12+dz),new T.Vector2(0,-.04+dz),new T.Vector2(-.18-(ww-1.75)*.6,.12+dz)),c3=new T.QuadraticBezierCurve(new T.Vector2(-.18-(ww-1.75)*.6,.12+dz),new T.Vector2(-ww*.7,len*.4+dz*.4),new T.Vector2(-ww,len));return c1.getPoints(14).concat(c2.getPoints(6).slice(1),c3.getPoints(14).slice(1))};
 const o=P(w+.2,-.2),i=P(w+.05,-.05).reverse(),s=new T.Shape(o.concat(i));const g=new T.ShapeGeometry(s);g.rotateX(Math.PI/2);g.translate(0,.063,0);return g}
const YLM=M(0xf2c12e,{side:T.DoubleSide});
if(LTL)[-1,1].forEach(sg=>{const L1=EXT-hwX-MD0,L2=EXT-hwM-MD0,xd=sg*1.75,zd=-sg*1.75;
 {const yw=.15,yo=1.75+.125;[-1,1].forEach(k=>{box(yw,.02,L1,0xf2c12e,xd+k*yo,.062,sg*(hwX+MD0+L1/2));box(L2,.02,yw,0xf2c12e,sg*(hwM+MD0+L2/2),.062,zd+k*yo)});      // 隔离带两边的黄线
  let m=new T.Mesh(noseYel(1.75,NL),YLM);m.position.set(-xd,0,sg*(hwX+NT));m.scale.z=sg;scene.add(m);m=new T.Mesh(noseYel(1.75,NL),YLM);m.rotation.y=Math.PI/2;m.position.set(-sg*(hwM+NT),0,zd);m.scale.z=-sg;scene.add(m)}      // 尖头绕一圈      // box() 用路线坐标：南北路第 sg 段的驶离一侧在 x=+sg，东西路第 sg 段的驶离一侧在 z=-sg
 box(3.5,.09,L1,0x9b9da3,xd,.045,sg*(hwX+MD0+L1/2));box(2.8,.1,L1,0x6fae4a,xd,.05,sg*(hwX+MD0+L1/2));
 box(L2,.09,3.5,0x9b9da3,sg*(hwM+MD0+L2/2),.045,zd);box(L2,.1,2.8,0x6fae4a,sg*(hwM+MD0+L2/2),.05,zd);
 [[1.75,NL,0,.09,0x9b9da3],[1.4,NL-.9,.9,.1,0x6fae4a]].forEach(([w,len,o,h,col])=>{      // mesh() 用世界坐标（x 和路线坐标相反）
  let m=new T.Mesh(noseP(w,len,h),M(col,{side:T.DoubleSide}));m.position.set(-xd,0,sg*(hwX+NT+o));m.scale.z=sg;m.receiveShadow=true;scene.add(m);
  m=new T.Mesh(noseP(w,len,h),M(col,{side:T.DoubleSide}));m.rotation.y=Math.PI/2;m.position.set(-sg*(hwM+NT+o),0,zd);m.scale.z=-sg;m.receiveShadow=true;scene.add(m)})});
// 标线
// 车道线：每个方向的路段各画一遍（局部坐标：x<0 是驶入路口的一侧，x>0 是驶离的一侧）
const DASHT=n=>{const t=cv(8,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f2f2f2';x.fillRect(0,0,w,h/2)});t.wrapT=T.RepeatWrapping;t.repeat.set(1,n);return t};
function laneLines(rot){const g=new T.Group(),main=Math.abs(Math.sin(rot))<.5,b=(main?hwX:hwM)+8,L=EXT-b,dash=(o)=>{const n=Math.floor((EXT-b-1)/6),m=mesh(new T.PlaneGeometry(.15,n*6),new T.MeshBasicMaterial({map:DASHT(n),transparent:true,depthWrite:false}),o,.062,-(b+1+n*3));m.rotation.x=-Math.PI/2;g.add(m)};      /* 一整条虚线一个面（3 米线、3 米空），手机上画得快 */
 if(LTL){g.add(mesh(new T.BoxGeometry(.15,.02,L),M(WH),-3.5,.06,-(b+L/2)));g.add(mesh(new T.BoxGeometry(.15,.02,L),M(0xf2c12e),-.08,.06,-(b+L/2)));dash(-7);dash(7)}      // 驶入一侧：左转道左边是黄线（路中线），左转道和直行道之间是实线；驶离一侧两条车道（3.5–7、7–10.5）
 else{dash(-4.5);dash(4.5)}
 g.rotation.y=rot;scene.add(g)}
[0,Math.PI,-Math.PI/2,Math.PI/2].forEach(laneLines);
// 自行车道线：进口方向离路口 15 米内为虚线，更远为实线；出口方向（过了路口）一开始就是实线
[[hwM-1.5,-1],[-(hwM-1.5),1]].forEach(q=>{const o=q[0],a=q[1],hw=hwX;
 for(let d=hw+8;d<hw+22;d+=3)box(.15,.02,1.5,WH,o,.06,a*(d+.75));
 let l=EXT-(hw+22);box(.15,.02,l,WH,o,.06,a*(hw+22+l/2));
 l=EXT-(hw+5.5);box(.15,.02,l,WH,o,.06,-a*(hw+5.5+l/2))});
[[-(hwX-1.5),-1],[hwX-1.5,1]].forEach(q=>{const o=q[0],a=q[1],hw=hwM;
 for(let d=hw+8;d<hw+22;d+=3)box(1.5,.02,.15,WH,a*(d+.75),.06,o);
 let l=EXT-(hw+22);box(l,.02,.15,WH,a*(hw+22+l/2),.06,o);
 l=EXT-(hw+5.5);box(l,.02,.15,WH,-a*(hw+5.5+l/2),.06,o)});
// 停车线：离人行横道 2 米（真实约 1.5–2 米），稍微过线也不会压到人行横道
{const o=LTL?.15:1;box(hwM-o,.02,.5,WH,(hwM+o)/2,.06,-(hwX+7.75));box(hwM-o,.02,.5,WH,-(hwM+o)/2,.06,hwX+7.75);
box(.5,.02,hwX-o,WH,-(hwM+7.75),.06,-(hwX+o)/2);box(.5,.02,hwX-o,WH,hwM+7.75,.06,(hwX+o)/2)}      // 有左转道的路口：停车线从路中线画到路缘
{const nM=Math.floor(hwM-.5),nX=Math.floor(hwX-.5);for(let i=-nM;i<=nM;i++){box(.6,.02,3.5,WH,i,.06,-(hwX+3.75));box(.6,.02,3.5,WH,i,.06,hwX+3.75)}
 for(let i=-nX;i<=nX;i++){box(3.5,.02,.6,WH,hwM+3.75,.06,i);box(3.5,.02,.6,WH,-(hwM+3.75),.06,i)}}
// 车道箭头（内侧车道：直行＋左转；外侧车道：直行＋右转）
function arrowTex(side){const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle=x.strokeStyle='#f6f6f6';x.lineWidth=9;
 x.beginPath();x.moveTo(32,124);x.lineTo(32,36);x.stroke();x.beginPath();x.moveTo(32,6);x.lineTo(12,38);x.lineTo(52,38);x.fill();
 x.save();if(side<0){x.translate(64,0);x.scale(-1,1)}x.beginPath();x.moveTo(32,92);x.quadraticCurveTo(32,66,50,60);x.stroke();
 x.beginPath();x.moveTo(62,58);x.lineTo(48,46);x.lineTo(46,72);x.fill();x.restore();return new T.CanvasTexture(c)}
const arrL=arrowTex(-1),arrR=arrowTex(1);
// 单向箭头：只左转、只直行（左转专用道的路口用）
const arr1=k=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle=x.strokeStyle='#f6f6f6';x.lineWidth=9;
 if(k==='S'){x.beginPath();x.moveTo(32,124);x.lineTo(32,36);x.stroke();x.beginPath();x.moveTo(32,6);x.lineTo(12,38);x.lineTo(52,38);x.fill()}
 else{x.beginPath();x.moveTo(40,124);x.lineTo(40,70);x.quadraticCurveTo(40,44,20,40);x.stroke();x.beginPath();x.moveTo(4,40);x.lineTo(24,22);x.lineTo(24,58);x.fill()}
 return new T.CanvasTexture(c)},arrLO=arr1('L'),arrS=arr1('S');
const bikeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.strokeStyle='#f6f6f6';x.lineWidth=5;
 [[32,16],[32,48]].forEach(a=>{x.beginPath();x.arc(a[0],a[1],11,0,7);x.stroke()});x.beginPath();x.moveTo(32,48);x.lineTo(32,30);x.lineTo(32,16);x.moveTo(22,19);x.lineTo(42,19);x.stroke();return new T.CanvasTexture(c)})();
function arrows(rot){const g=new T.Group(),main=Math.abs(Math.sin(rot))<.5,hw=main?hwX:hwM,lt=LTL;
 (lt?[[-1.75,arrLO],[-5.25,arrS],[-8.75,arrR]]:[[-2.75,arrL],[-6.25,arrR]]).forEach(a=>[-(hw+13),-(hw+32)].forEach(z=>{const p=mesh(new T.PlaneGeometry(1.7,3.4),new T.MeshBasicMaterial({map:a[1],transparent:true}),0,0,0);p.rotation.x=-Math.PI/2;
  const h=new T.Group();h.add(p);h.position.set(a[0],.07,z);h.rotation.y=Math.PI;g.add(h)}));
 // 自行车道：两边每隔 50 米画一个自行车标志（驶入一侧朝向来车，驶离一侧朝向开出去的车），一路都看得出是自行车道
 {const bx=(main?hwM:hwX)-.75,bm=new T.MeshBasicMaterial({map:bikeTex,transparent:true});for(let d=hw+38;d<EXT;d+=50)[[-bx,Math.PI],[bx,0]].forEach(([x,ry])=>{const p=mesh(new T.PlaneGeometry(1.1,1.1),bm,0,0,0);p.rotation.x=-Math.PI/2;const h=new T.Group();h.add(p);h.position.set(x,.07,-d);h.rotation.y=ry;g.add(h)})}
 g.rotation.y=rot;scene.add(g)}
[0,Math.PI,-Math.PI/2,Math.PI/2].forEach(arrows);
// 信号灯（参照实拍）：路右侧／路左侧为悬臂式，隔离带为杆顶灯头＋“靠右行驶”牌＋黄黑警示板
const YEL=0xe8aa1d,GRY=0x7d838c;
const signTex=txt=>cv(256,56,(x,w,h)=>{x.fillStyle='#0f6b3a';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(3,3,w-6,h-6);x.fillStyle='#fff';let f=28;x.font='bold '+f+'px sans-serif';while(x.measureText(txt).width>w-16&&f>14){f--;x.font='bold '+f+'px sans-serif'}x.textAlign='center';x.fillText(txt,128,38)});
// 白底黑边的标准标志牌（圆角），f 在里面画图案
const rrect=(x,a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
const regSign=(w,h,f)=>cv(w,h,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='#999';x.lineWidth=2;rrect(x,1,1,w-2,h-2,w*.06);x.stroke();
 x.strokeStyle='#111';x.lineWidth=w*.035;rrect(x,w*.05,w*.05,w*.9,h-w*.1,w*.05);x.stroke();x.fillStyle='#111';f(x,w,h)});
// 靠右行驶（中央隔离带）：左上是隔离带（盾形），箭头从下面弯到右上
const keepTex=regSign(160,200,(x)=>{x.beginPath();x.moveTo(30,38);x.lineTo(78,38);x.lineTo(78,78);x.bezierCurveTo(78,104,62,116,54,116);x.bezierCurveTo(46,116,30,104,30,78);x.closePath();x.fill();
 x.lineWidth=22;x.lineCap='butt';x.beginPath();x.moveTo(102,182);x.lineTo(102,150);x.bezierCurveTo(102,120,124,112,124,86);x.lineTo(124,56);x.stroke();
 x.beginPath();x.moveTo(124,18);x.lineTo(148,60);x.lineTo(100,60);x.closePath();x.fill()});
// 限速牌 MAXIMUM 60
const maxTex=regSign(240,300,(x,w)=>{x.textAlign='center';x.textBaseline='alphabetic';x.font='bold 46px Arial,Helvetica,sans-serif';x.save();x.translate(w/2,80);x.scale(.8,1);x.fillText('MAXIMUM',0,0);x.restore();
 x.font='bold 190px Arial,Helvetica,sans-serif';x.save();x.translate(w/2,262);x.scale(.86,1);x.fillText('60',0,0);x.restore()});
// 路边立一块限速牌：(x,z) 是路线坐标，牌子朝向 -x 方向开来的车（从路口往 +x 开的车看得到）
function speedSign(x,z){const g=new T.Group();g.add(mesh(new T.CylinderGeometry(.05,.05,2.9,8),M(GRY),0,1.45,0));
 const f=mesh(new T.PlaneGeometry(.75,.94),new T.MeshBasicMaterial({map:maxTex}),.06,2.35,0);f.rotation.y=Math.PI/2;g.add(f);
 const b=mesh(new T.PlaneGeometry(.75,.94),M(GRY),.05,2.35,0);b.rotation.y=-Math.PI/2;g.add(b);g.position.set(-x,0,z);scene.add(g);return g}
speedSign(30+hwM,-(hwX+1.7));      // 右转进去以后大约 30 米
// 黄黑斜纹障碍物标志（30×90 cm，斜纹往右下，车从右边过）：黄底、黑斜带等宽，细白圆角边
const hazTex=cv(96,288,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#f5e02a';rrect(x,3,3,w-6,h-6,8);x.fill();x.save();x.clip();x.fillStyle='#111';
 const P=62,B=31;for(let k=-3;k<9;k++){const y=k*P;x.beginPath();x.moveTo(0,y);x.lineTo(w,y+w);x.lineTo(w,y+w+B);x.lineTo(0,y+B);x.closePath();x.fill()}x.restore()});
const arrTex=d=>cv(64,64,(x,w,h)=>{x.fillStyle='#15171b';x.fillRect(0,0,w,h);x.strokeStyle=x.fillStyle='#1f4a26';x.lineWidth=7;x.beginPath();x.moveTo(d<0?50:14,32);x.lineTo(d<0?20:44,32);x.stroke();x.beginPath();
 if(d<0){x.moveTo(10,32);x.lineTo(28,16);x.lineTo(28,48)}else{x.moveTo(54,32);x.lineTo(36,16);x.lineTo(36,48)}x.fill()});
const sgL=arrTex(-1),sgR=arrTex(1);
// 亮着的方向箭头（绿色／黄色），给有左转箭头灯的项目用
const arrLit=(d,col)=>cv(64,64,(x,w,h)=>{x.fillStyle='#15171b';x.fillRect(0,0,w,h);x.strokeStyle=x.fillStyle=col;x.lineWidth=7;x.beginPath();x.moveTo(d<0?50:14,32);x.lineTo(d<0?20:44,32);x.stroke();x.beginPath();
 if(d<0){x.moveTo(10,32);x.lineTo(28,16);x.lineTo(28,48)}else{x.moveTo(54,32);x.lineTo(36,16);x.lineTo(36,48)}x.fill()});
let ARR=null;const LARR=[];      // 所有左转箭头灯
function setArrow(st,rot){if(!ARR)ARR={g:new T.MeshBasicMaterial({map:arrLit(-1,'#2ee66b')}),y:new T.MeshBasicMaterial({map:arrLit(-1,'#ffc21a')}),off:new T.MeshBasicMaterial({map:sgL})};LARR.forEach(m=>{if(rot==null||Math.abs(m.userData.rot-rot)<.01)m.material=ARR[st]||ARR.off})}      // rot：只改某一个方向的箭头（0＝本方看到的，π＝对面）
// 四格灯头（参照实拍图）：红、黄、圆形绿，最下面是方向箭头灯；本场景只亮圆形绿灯
const HEADS=[],CHEADS=[],SIGK=1.9,HY=8.41-(SIGK-1)*1.075;      // 信号灯头放大 1.9 倍；整组灯（杆、悬臂、灯头）比原来抬高 1 米（手机上远处的灯也看得清），顶部高度不变
let SROT=0;      // 正在建哪个方向的灯（approach 的 rot）
function sigHead(on,ar){const g=new T.Group(),lm={rot:SROT};if(on==='g')HEADS.push(lm);else CHEADS.push(lm);g.add(mesh(new T.BoxGeometry(.66,2.15,.46),M(YEL),0,0,0));
 const visor=y=>g.add(mesh(new T.BoxGeometry(.44,.05,.3),M(0x15171b),0,y+.24,-.3));
 [[.78,'r',0xff2b2b,0x4a1717],[.26,'y',0xffc21a,0x4a3d0c],[-.26,'g',0x2ee66b,0x1c3a22]].forEach(a=>{
  const d=mesh(new T.CircleGeometry(.23,16),BM(0x15171b),0,a[0],-.235);d.rotation.y=Math.PI;g.add(d);
  const b=mesh(new T.SphereGeometry(.18,12,8),BM(a[1]===on?a[2]:a[3]),0,a[0],-.24);g.add(b);lm[a[1]]={m:b,on:BM(a[2]),off:BM(a[3])};visor(a[0])});
 const al=mesh(new T.CircleGeometry(.23,20),new T.MeshBasicMaterial({map:ar<0?sgL:sgR}),0,-.78,-.236);al.rotation.y=Math.PI;g.add(al);visor(-.78);if(ar<0&&on==='g'){al.userData.rot=SROT;LARR.push(al)}
 g.scale.setScalar(SIGK);return g}
// 行人灯：上面手掌、下面白色人形；M＝和本方同相位（走转入道路的人行横道），X＝和横向同相位
const PHEADS=[],PSIG={M:'walk',X:'hand'};let PTEX=null;
function pHead(ph){const g=new T.Group();g.add(mesh(new T.BoxGeometry(.66,1.6,.3),M(YEL),0,0,0));
 if(!PTEX)PTEX={hand:new T.MeshBasicMaterial({map:icon('hand')}),handd:new T.MeshBasicMaterial({map:icon('handd')}),walk:new T.MeshBasicMaterial({map:icon('walk')}),walkd:new T.MeshBasicMaterial({map:icon('walkd')})};
 const h=mesh(new T.PlaneGeometry(.44,.64),PTEX.handd,0,.4,.16),w=mesh(new T.PlaneGeometry(.44,.64),PTEX.walk,0,-.4,.16);g.add(h,w);PHEADS.push({ph,h,w});return g}
function setPedSig(ph,st){PSIG[ph]=st;pedSigTick(0)}
function pedSigTick(ts){const on=Math.sin(ts/1000*Math.PI*2*1.6)>0;      // 闪烁：每秒约 1.6 次
 PHEADS.forEach(p=>{const st=PSIG[p.ph];p.h.material=st==='hand'?PTEX.hand:PTEX.handd;p.w.material=(st==='walk'||(st==='flash'&&on))?PTEX.walk:PTEX.walkd})}
function approach(rot,on){SROT=rot;const main=Math.abs(Math.sin(rot))<.5,g=new T.Group(),px=(main?hwM:hwX)+2.65,pz=(main?hwX:hwM)+7,y0=8.6;
 const pole=(x,z,h)=>g.add(mesh(new T.CylinderGeometry(.13,.17,h,10),M(GRY),x,h/2,z));
 const AL=.17,ey=l=>y0+l*Math.tan(AL);
 const arm=(x,z,len,dir)=>{const a=mesh(new T.CylinderGeometry(.09,.09,len/Math.cos(AL),8),M(GRY),x+dir*len/2,ey(len/2),z);a.rotation.z=dir*(AL-Math.PI/2);g.add(a);
  const b=mesh(new T.CylinderGeometry(.06,.06,2.31,6),M(GRY),x+dir*.8,y0-.57,z);b.rotation.z=-dir*.766;g.add(b)};
 // 路右侧（人行道边缘）：悬臂＋灯头＋路名牌＋两个行人灯
 pole(-px,pz,9.2);arm(-px,pz,5.9,1);
 let h=sigHead(on,1);h.position.set(-px+5.6,HY,pz-.3);g.add(h);
 const sg=mesh(new T.PlaneGeometry(2.3,.5),new T.MeshBasicMaterial({map:signTex(main?'G One Plus Rd':'RoadTest Ready Ave')}),-px+2,ey(2)-.4,pz-.06);sg.rotation.y=Math.PI;g.add(sg);
 let q=pHead(main?'X':'M');q.position.set(-px+.3,2.7,pz);q.rotation.y=Math.PI/2;g.add(q);
 q=pHead(main?'M':'X');q.position.set(-px,2.7,pz-.3);q.rotation.y=Math.PI;g.add(q);
 // 路左侧：悬臂＋灯头
 pole(px,pz,9.2);arm(px,pz,5.4,-1);
 h=sigHead(on,-1);h.position.set(px-4.0,HY,pz-.3);g.add(h);      /* 和对面那个方向的灯头左右错开约 1.5 米：远远看过去，近处背对你的灯头不会正好挡住对面朝你的灯头 */
 // 中央隔离带：杆顶灯头＋靠右行驶牌＋黄黑警示板
 const pm=LTL?(main?hwX:hwM)+NT+4.2:pz,mx=LTL?-1.75:0;      // 有左转道的路口：隔离带在对面那段路的驶离一侧（正对你的左转道），杆子立在隔离带半圆头后面
 pole(mx,pm,9.5);
 {const ox=LTL?0:-.8;h=sigHead(on,-1);h.position.set(mx+ox,HY,pm-.35);g.add(h);if(ox)g.add(mesh(new T.BoxGeometry(Math.abs(ox)+.1,.08,.08),M(0x6b7078),mx+ox/2,HY+.6,pm-.2))}      // 中间的灯头往左挂出一点（短支架），和对面方向的灯头错开
 const kr=mesh(new T.PlaneGeometry(.6,.75),new T.MeshBasicMaterial({map:keepTex}),mx,1.9,pm-.26);kr.rotation.y=Math.PI;g.add(kr);
 const hz=mesh(new T.PlaneGeometry(.3,.9),new T.MeshBasicMaterial({map:hazTex}),mx,.98,pm-.26);hz.rotation.y=Math.PI;g.add(hz);
 g.rotation.y=rot;scene.add(g)}
approach(0,'g');approach(Math.PI,'g');approach(-Math.PI/2,'r');approach(Math.PI/2,'r');
// 行人灯
function icon(type){const c=document.createElement('canvas');c.width=64;c.height=96;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,64,96);
 if(type==='walk'||type==='walkd'){x.fillStyle=type==='walk'?'#fff':'#2a2c30';x.beginPath();x.arc(32,24,8,0,7);x.fill();x.fillRect(26,34,12,26);x.fillRect(22,60,8,26);x.fillRect(34,60,8,26);x.fillRect(16,36,8,22);x.fillRect(40,36,8,22)}
 else{x.fillStyle=type==='handd'?'#4d1b1b':'#ff3b30';x.fillRect(18,44,28,34);[[16,22],[24,14],[32,14],[40,22]].forEach(f=>x.fillRect(f[0],f[1],6,32));x.fillRect(8,50,12,8)}
 return new T.CanvasTexture(c)}
