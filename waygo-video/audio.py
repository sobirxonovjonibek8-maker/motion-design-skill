# python3 audio.py <source.mp4> <out.wav> : cut + clean voice, synth music bed + sfx
import numpy as np,subprocess,sys
SR=48000;CUTS=[(.6,10),(11.05,30.05),(30.75,34.05),(34.65,43.6)];HOLD=1.5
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
# music: warm plucky road groove, 104 bpm, Am F C G
mus=np.zeros(N);bt=60/104
def pluck(f,d=.5):
  t=T(d);return sum(np.sin(6.283*f*k*t)/k**1.7*np.exp(-t*(5+3*k)) for k in range(1,7))
def bass(f,d):
  t=T(d);return np.tanh(1.6*np.sin(6.283*f*t))*np.minimum(1,t/.008)*np.exp(-t*2.2)
kick=(lambda t:np.sin(6.283*(48*t+9*(1-np.exp(-t*32))/1))*np.exp(-t*11))(T(.35))
hat=fil(rng.normal(size=int(.06*SR)),7000,15000)*np.exp(-T(.06)*70)
clap=fil(rng.normal(size=int(.2*SR)),900,6500)*np.exp(-T(.2)*24)
CH=[(110,[220,261.6,329.6]),(87.3,[220,261.6,349.2]),(130.8,[196,261.6,329.6]),(98,[196,246.9,293.7])]
b=0
while b*bt<N/SR-1.6:
  t=b*bt;rt,ch=CH[(b//4)%4]
  add(t,mus,kick,.8 if b%2==0 else 0);add(t,mus,clap,.22 if b%2 else 0)
  for h in(0,.5):add(t+h*bt,mus,hat,.10 if h else .05)
  if b%4 in(0,2):add(t,mus,bass(rt/2 if rt>100 else rt,bt*1.4),.42)
  if b%4==1:add(t+bt*.5,mus,bass(rt/2 if rt>100 else rt,bt*.5),.3)
  for k,h in enumerate((0,.5)):add(t+h*bt,mus,pluck(ch[(b*2+k)%3]*(2 if (b+k)%4==3 else 1)),.17)
  if b%4==0:
    p=T(bt*4.1);add(t,mus,sum(np.sin(6.283*f*p+np.sin(6.283*.6*p)*.6) for f in ch)*np.minimum(1,p/.3)*np.minimum(1,(p[-1]-p)/.4),.035)
  b+=1
for f in(110,220,261.6,329.6,440):add(b*bt,mus,pluck(f,1.6),.2)
env=np.convolve(np.abs(v[::480]),np.ones(18)/18,'same');duck=np.interp(np.arange(N),np.arange(len(env))*480,1-.55*np.clip(env/.07,0,1))
# sfx
fx=np.zeros(N)
def whoosh(d,lo,hi):
  t=T(d);return fil(rng.normal(size=len(t)),lo,hi)*np.sin(np.pi*t/d)**2
def clunk(p=1):
  t=T(.3);return (np.sin(6.283*190*p*t)*np.exp(-t*30)+.6*np.sin(6.283*523*p*t)*np.exp(-t*22)+.35*np.sin(6.283*1340*p*t)*np.exp(-t*34))
pop=lambda f=620:(lambda t:np.sin(6.283*(f*t+f*.35*(1-np.exp(-t*50))/50*10))*np.exp(-t*38))(T(.14))
tick=fil(rng.normal(size=int(.02*SR)),2500,9000)*np.exp(-T(.02)*260)
for c,h in((O(6.62),.36),(O(11.05)+.18,.5),(O(15.18),.36),(O(34.66),.36),(O(42.98),.36)):
  add(c-h,fx,whoosh(h*2,120,1800),.55);add(c-h*.6,fx,whoosh(h*1.4,40,160),.7)
for s in(1.88,3.06,4.34,5.86,7.0,13.12,18.82,19.8,20.86,41.3):add(O(s),fx,whoosh(.3,500,4000),.16);add(O(s)+.13,fx,clunk(1+.05*(s%3)),.13)
add(O(13.7),fx,clunk(.5),.42);add(O(13.7)+.03,fx,clunk(.8),.2)
for i in range(7):add(O(23.0+i*.27)+.04,fx,pop(560+i*45),.10)
for i in range(8):add(O(15.55+i*.05),fx,tick,.25)
for i,s in enumerate((26.42,28.46,31.05,32.95)):add(O(s),fx,pop(520+i*70),.17)
for k in range(26):add(O(34.75)+2.3*(k/26)**1.5,fx,tick,.3)
for i in range(6):add(O(37.32)+i*.085+.1,fx,pop(420+i*60),.10)
add(O(43.42),fx,pop(700),.2)
# horn, soft, on the hook
t=T(.55);horn=sum(np.sign(np.sin(6.283*f*t))*.3+np.sin(6.283*f*t) for f in(185,233,277));horn=fil(horn,120,1300)*np.minimum(1,t/.05)*np.minimum(1,(.55-t)/.15);add(O(42.98)+.75,fx,horn,.035)
mus/=np.abs(mus).max();fade=np.minimum(1,np.arange(N)/SR/.15)
L=v+mus*duck*.2*fade+fx;x=np.tanh(L*.95)
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=I=-14:TP=-1.5:LRA=9:linear=false,volume=1.6dB,alimiter=limit=0.84:level=false,aresample=48000","-ac","2",sys.argv[2]],input=x.astype(np.float32).tobytes(),check=True)
print(N/SR)
