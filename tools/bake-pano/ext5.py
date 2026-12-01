# 车外从车里透过玻璃看得到的部分（引擎盖、翼子板、前保险杠、车头格栅、雨刮、车身外框）：只留从驾驶员眼睛看得见的三角形
import json,struct,numpy as np,base64,math
from PIL import Image
exec(open('info.py').read().split('out=[]')[0])
BIN=f[20+L+8:]
NC={5126:('f',4),5123:('H',2),5125:('I',4)}
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t,bs=NC[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
    o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',n*bs)
    return np.array(struct.unpack_from('<'+(t*n+('x'*(st-n*bs)))*(a['count']-1)+t*n,BIN,o)).reshape(a['count'],n) if st==n*bs else np.array([struct.unpack_from('<'+t*n,BIN,o+k*st) for k in range(a['count'])])
im=Image.open('pano3.png');PA=np.asarray(im)[...,3];PH,PW=PA.shape;t0=math.pi/2-1.05
EYE=np.array([.37,.5,-.2])
def vis(P):      # 驾驶舱坐标里的点：从眼睛看过去是不是透过玻璃（座位往后 9 厘米的眼睛，和红灯右转往前右探头时的眼睛，两个都算）
    return vis1(P,np.array([.32,0,-.03]))|vis1(P,np.array([.26,0,-.03]))
def vis1(P,E):
    d=P-E;r=np.linalg.norm(d,axis=1);th=np.arccos(np.clip(d[:,1]/r,-1,1));ph=np.arctan2(d[:,2],-d[:,0])%(2*math.pi)
    x=(PW*ph/(2*math.pi)).astype(int)%PW;y=np.clip(((th-t0)/2.1*PH).astype(int),0,PH-1);return PA[y,x]<128
groups={'B':[],'K':[]}      # B 车身色，K 黑色塑料
for i,n in enumerate(j['nodes']):
    if 'mesh' not in n:continue
    nm=n['name']
    if 'glass' in nm or 'mechanics' in nm:continue
    if not any(k in nm for k in ['hood','fender-front','bumper-front','wiper-left','wiper-right','grill']):continue
    for p in j['meshes'][n['mesh']]['primitives']:
        mt=j['materials'][p.get('material',0)]['name']
        P=acc(p['attributes']['POSITION']);I=acc(p['indices']).ravel()
        P=(np.c_[P,np.ones(len(P))]@W[i].T)[:,:3]
        P=P-EYE+np.array([.38,0,0])
        v=vis(P);T=I.reshape(-1,3)
        # 三角形三个顶点有一个透过玻璃看得见，而且在车头方向 / 侧面，就留下
        keep=v[T].any(1)
        T=T[keep]
        if not len(T):continue
        g='B' if mt=='body' else 'K'
        print(nm,mt,len(I)//3,'->',len(T))
        groups[g].append((P,T))
out={}
for g,L_ in groups.items():
    Ps=[];Ts=[];off=0
    for P,T in L_:
        u,inv=np.unique(T.ravel(),return_inverse=True);Ps.append(P[u]);Ts.append(inv.reshape(-1,3)+off);off+=len(u)
    P=np.vstack(Ps);T=np.vstack(Ts);mn=P.min(0);sc=float((P.max(0)-mn).max())
    q=np.round((P-mn)/sc*65535).astype('<u2');it='<u2' if len(P)<65536 else '<u4'
    out[g]={'mn':[round(float(x),5) for x in mn],'sc':round(sc,6),'p':base64.b64encode(q.tobytes()).decode(),'i':base64.b64encode(T.astype(it).tobytes()).decode(),'n':len(P),'i32':it=='<u4'}
    print(g,len(P),len(T))
json.dump(out,open('extgeo.json','w'));import os;print(os.path.getsize('extgeo.json'))
