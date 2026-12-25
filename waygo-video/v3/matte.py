import cv2,numpy as np,onnxruntime as ort,os,sys
c,N=sys.argv[1],int(sys.argv[2]);os.makedirs(f"m/{c}",exist_ok=True)
o=ort.SessionOptions();o.intra_op_num_threads=1;s=ort.InferenceSession("../rvm.onnx",o)
Z=lambda:[np.zeros(z,np.float32) for z in((1,16,180,180),(1,20,90,90),(1,40,45,45),(1,64,23,23))]
def run(im,r):
  x=(im[:,:,::-1].astype(np.float32)/255).transpose(2,0,1)[None]
  _,p,*r=s.run(['fgr','pha','r1o','r2o','r3o','r4o'],{'src':x,'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3]});return p[0,0],r
def gf(I,p,r,e):
  b=lambda x:cv2.blur(x,(r,r));mi,mp=b(I),b(p);a=(b(I*p)-mi*mp)/(b(I*I)-mi*mi+e);return b(a)*I+b(mp-a*mi)
Y=int(sys.argv[3]);r1,r2=Z(),Z()
ramp=np.clip((Y+1080-np.arange(1920)-40)/160.,0,1)[:,None].astype(np.float32)
for i in [1]*6+list(range(1,N+1)):
  im=cv2.imread(f"v/{c}/{i:04d}.jpg")
  A,r1=run(cv2.resize(im[Y:Y+1080],(720,720),interpolation=cv2.INTER_AREA),r1)
  sm=cv2.copyMakeBorder(cv2.resize(im,(405,720),interpolation=cv2.INTER_AREA),0,0,157,158,cv2.BORDER_REPLICATE)
  B,r2=run(sm,r2)
  a=cv2.resize(B[:,157:562],(1080,1920),interpolation=cv2.INTER_CUBIC);t=a.copy();t[Y:Y+1080]=cv2.resize(A,(1080,1080),interpolation=cv2.INTER_CUBIC)
  a=t*ramp+a*(1-ramp)
  if Y: a[:Y]=0
  g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
  q=gf(g,a.astype(np.float32),9,2e-4);a=np.clip((q-.06)/.88,0,1)
  cv2.imwrite(f"m/{c}/{i:04d}.jpg",(a*255).astype(np.uint8),[1,92])
