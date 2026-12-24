# python3 audio.py <source.mp4> <out.wav> : cut + clean voice, synth music bed + sfx
import numpy as np,subprocess,sys
SR=48000;CUTS=[(.6,10),(11.05,30.05),(30.75,34.05),(34.65,43.6)];HOLD=1.9
raw=subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-af","highpass=f=80,afftdn=nr=10:nf=-45,equalizer=f=3200:t=q:w=1:g=2.5,acompressor=threshold=-26dB:ratio=3:attack=8:release=140:makeup=5dB","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout
v=np.frombuffer(raw,np.float32).copy();parts=[]
for a,b in CUTS:
  s=v[int(a*SR):int(b*SR)].copy();n=int(.012*SR);s[:n]*=np.linspace(0,1,n);s[-n:]*=np.linspace(1,0,n);parts.append(s)
v=np.concatenate(parts+[np.zeros(int(HOLD*SR),np.float32)]);N=len(v);v=v/np.sqrt((v[np.abs(v)>.02]**2).mean())*.17
def O(s):
  o=0
  for a,b in CUTS:
    if s<b:return o+max(0,s-a)
    o+=b-a
  return o
rng=np.random.default_rng(4)
def fil(x,lo,hi):
  F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F*=1/(1+(f/hi)**6)*(1-1/(1+(f/max(lo,1))**4));return np.fft.irfft(F,len(x))
def add(t,buf,s,g=1):
  i=int(t*SR);
  if i<0:s=s[-i:];i=0
  s=s[:max(0,len(buf)-i)];buf[i:i+len(s)]+=s*g
T=lambda d:np.arange(int(d*SR))/SR
# music: dark cinematic pulse, 100 bpm, Dm Bb F C
mus=np.zeros(N);bt=.6
def saw(f,d,n=18):
  t=T(d);return sum(np.sin(6.283*f*k*t+k*.7)/k for k in range(1,n) if f*k<9000)
kick=(lambda t:np.sin(6.283*(42*t+3.2*(1-np.exp(-t*34))))*np.exp(-t*7))(T(.5))
hat=fil(rng.normal(size=int(.05*SR)),8000,16000)*np.exp(-T(.05)*90)
snr=fil(rng.normal(size=int(.45*SR)),500,5200)*np.exp(-T(.45)*13)
CH=[(73.4,[146.8,220,293.7,349.2]),(58.3,[146.8,233.1,293.7,349.2]),(87.3,[174.6,220,261.6,349.2]),(65.4,[164.8,196,261.6,392])]
b=0
while b*bt<N/SR-2.3:
  t=b*bt;rt,c=CH[(b//4)%4];rise=min(1,.45+t/30)
  add(t,mus,kick,.95 if b%4 in(0,2) else (.5 if b%8==7 else 0))
  if b%4==2 and t>4:add(t,mus,snr,.16)
  for h in range(4):
    if t>8:add(t+h*bt/4,mus,hat,[.05,.025,.045,.025][h])
    s=saw(rt,bt/4*.95);n=len(s);add(t+h*bt/4,mus,fil(s,30,260+520*rise)*np.exp(-T(bt/4*.95)[:n]*9)*np.minimum(1,np.arange(n)/200),.26)
    if h%2==0 and t>4:
      p=saw(c[(b*2+h//2)%4]*2,.5,8);add(t+h*bt/4,mus,fil(p,200,1500*rise)*np.exp(-T(.5)*7)*np.minimum(1,np.arange(len(p))/120),.06)
  if b%4==0:
    p=T(bt*4.6);add(t,mus,fil(sum(saw(f*d,bt*4.6,10) for f in c for d in(.997,1.003)),90,900)*np.minimum(1,p/.7)*np.minimum(1,(p[-1]-p)/.8),.022)
  b+=1
p=T(2.6);add(b*bt,mus,kick,1.1);add(b*bt,mus,fil(sum(saw(f,2.6,10) for f in(73.4,146.8,220,293.7)),50,900)*np.exp(-p*1.4),.07)
w=np.zeros(N) # simple reverb tail
for d,g in((.043,.32),(.071,.26),(.113,.2),(.167,.15),(.241,.1),(.337,.07)):k=int(d*SR);w[k:]+=mus[:-k]*g
mus+=fil(w,250,5000)
env=np.convolve(np.abs(v[::480]),np.ones(18)/18,'same');duck=np.interp(np.arange(N),np.arange(len(env))*480,1-.5*np.clip(env/.07,0,1))
fx=np.zeros(N)
def whoosh(d,lo,hi):
  t=T(d);return fil(rng.normal(size=len(t)),lo,hi)*(t/d)**2.2*np.minimum(1,(d-t)/.06)
def boom(d=1.3):
  t=T(d);return np.sin(6.283*(36*t+2.6*(1-np.exp(-t*20))))*np.exp(-t*3.4)+.25*fil(rng.normal(size=len(t)),60,900)*np.exp(-t*7)
tick=fil(rng.normal(size=int(.012*SR)),3000,9000)*np.exp(-T(.012)*300)
for s,g in((1.86,.42),(6.62,.22),(12.1,.16),(13.12,.4),(15.2,.3),(18.82,.34),(26.4,.3),(30.75,.18),(34.65,.4),(37.24,.24),(42.4,.5)):
  add(O(s)-.5,fx,whoosh(.52,200,3800),.30);add(O(s),fx,boom(),g)
for s in(3.2,5.66,8.46,19.83,20.9,28.42,32.47,36.4,41.72):add(O(s)-.22,fx,whoosh(.3,400,5000),.16);add(O(s),fx,boom(.6),.13)
for i in range(18):add(O(22.35)+1.35*(i/18)**1.6,fx,tick,.22)
add(O(23.75),fx,(np.sin(6.283*880*T(.4))+.5*np.sin(6.283*1320*T(.4)))*np.exp(-T(.4)*12),.03)
mus/=np.abs(mus).max();fade=np.minimum(1,np.arange(N)/SR/.15)
L=v+mus*duck*.27*fade+fx*.8;x=np.tanh(L*.95)
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=I=-14:TP=-1.5:LRA=9:linear=false,volume=1.6dB,alimiter=limit=0.84:level=false,aresample=48000","-ac","2",sys.argv[2]],input=x.astype(np.float32).tobytes(),check=True)
print(N/SR)
