import cv2,numpy as np
L=cv2.imread('L1.jpg');h,w=L.shape[:2];g=cv2.cvtColor(L,cv2.COLOR_BGR2GRAY);sat=cv2.cvtColor(L,cv2.COLOR_BGR2HSV)[...,1]
m=((g<236)|(sat>60)).astype(np.uint8);m[:430,930:]=0
yy,xx=np.mgrid[0:h,0:w]
low=(yy>1330);m[low&(g>88)&(xx<610)&(yy>1480)]=0;m[low&(g>88)&(xx>=480)&(yy>1375)&(xx<730)]=0;m[(yy>1445)&(g>88)]=0
m[(yy>1500)&(xx>505)]=0
n,l,s,_=cv2.connectedComponentsWithStats(m);m=(l==1+s[1:,4].argmax()).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats((m==0).astype(np.uint8),connectivity=4)
for i in range(1,n):
    x,y,ww,hh,ar=s[i]
    if ar<900 or (np.median(g[l==i])<236): 
        if ar<60000: m[l==i]=1
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
al=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8))*255,(0,0),.9);cv2.imwrite('sellercut.png',np.dstack([L,al]))
o=(np.full_like(L,(150,190,120))*(1-al[...,None]/255.)+L*(al[...,None]/255.)).astype(np.uint8)
P=cv2.resize(cv2.imread('p7bg.img'),(1080,1920));P=cv2.resize(P[100:1740,0:922],(1080,1920));H=1130/1530;c=cv2.resize(np.dstack([L,al]),None,fx=H,fy=H,interpolation=cv2.INTER_AREA);ys,xs=np.where(c[...,3]>128);c=c[ys.min():ys.max()+1,xs.min():xs.max()+1];ch,cw=c.shape[:2];x,y=110,470
A=c[...,3:]/255.;sh=np.zeros(P.shape[:2],np.float32);k=ch//9;sh[y+ch-k+4:y+ch+4,x-14:x-14+cw]=cv2.resize(c[...,3],(cw,k)).astype(np.float32)/255.;sh=cv2.GaussianBlur(sh,(0,0),14)[...,None]
t=P*(1-.7*sh);t[y:y+ch,x:x+cw]=t[y:y+ch,x:x+cw]*(1-A)+c[...,:3]*np.array([.80,.88,.93])*A
cv2.imwrite('c.jpg',np.hstack([cv2.resize(o,(1200,1200)),cv2.resize(t.astype(np.uint8),(675,1200))]))
