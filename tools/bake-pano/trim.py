# 左 A 柱变细：每一行里，左右两边都是玻璃（透明）的那段立柱，去掉靠里（靠右、靠正前方）的 K 部分
import sys,math,numpy as np
from PIL import Image
K=float(sys.argv[3]) if len(sys.argv)>3 else .35
im=np.array(Image.open(sys.argv[1]).convert('RGBA'));H,W=im.shape[:2]
u0=int((math.pi/2+math.radians(6))/(2*math.pi)*W);u1=int((math.pi/2+math.radians(50))/(2*math.pi)*W)
cnt=0
for y in range(H):
  a=im[y,u0:u1,3]>12
  if a.all() or not a.any():continue
  i=0;n=len(a)
  while i<n:
    if a[i]:
      j=i
      while j<n and a[j]:j+=1
      if i>0 and j<n and (j-i)<n*.4:      # 两边都是玻璃
        k=int(round((j-i)*K));im[y,u0+i:u0+i+k,3]=0;im[y,u0+i+k,3]=im[y,u0+i+k,3]//3;im[y,u0+i+k+1,3]=int(im[y,u0+i+k+1,3])*2//3
        if k>0:cnt+=1
      i=j
    else:i+=1
Image.fromarray(im).save(sys.argv[2]);print('rows',cnt)
