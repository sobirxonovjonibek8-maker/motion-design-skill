# python3 audio.py <A> <B> <C> <D> <out.wav> : voice from the four clips, synth music, sfx
import numpy as np,subprocess,sys
SR=48000;HOLD=0
EDL=[('A',.28,2.52),('A',2.70,4.98),('A',5.30,8.95),('B',1.15,5.98),('B',6.98,10.95),('B',11.22,14.05),('C',.62,5.45),('C',5.85,11.78),('D',.62,4.28),('D',4.84,8.24),('D',9.14,13.75)]
def nn(raw,wet):
  # RNNoise (pip install pyrnnoise); output is latency-aligned with the input before mixing
  import tempfile,os,wave
  from pyrnnoise import RNNoise
  d=tempfile.mkdtemp();f,g=d+"/i.wav",d+"/o.wav";w=wave.open(f,"wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(raw,-1,1)*32767).astype(np.int16).tobytes());w.close()
  for _ in RNNoise(SR).denoise_wav(f,g):pass
  w=wave.open(g);y=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float64)/32768;n=min(len(y),len(raw));y=y[:n];r=raw[:n]
  c=np.fft.irfft(np.fft.rfft(y,2*n)*np.conj(np.fft.rfft(r,2*n)));L=int(np.argmax(np.abs(np.r_[c[-2400:],c[:2400]])))-2400;y=np.roll(y,-L);print("lag",L)
  return (y*wet+r*(1-wet)).astype(np.float32)
def ff(inp,af,x=None):
  r=subprocess.run(["ffmpeg","-v","error",*inp,"-af",af,"-ac","1","-ar",str(SR),"-f","f32le","-"],input=x,capture_output=True).stdout;return np.frombuffer(r,np.float32).copy()
WET=dict(A=.6,B=.6,C=.97,D=.9)
def load(i,c):
  raw=ff(["-i",sys.argv[i],"-map","0:a:0"],"highpass=f=85")
  raw=nn(raw*min(8,.7/np.abs(raw).max()),WET[c])
  # C was recorded on the phone mic: less boxy, more presence
  eq="equalizer=f=300:t=q:w=1:g=-3,equalizer=f=3500:t=q:w=1:g=5,equalizer=f=8000:t=q:w=1:g=3," if c=='C' else "equalizer=f=3200:t=q:w=1:g=2.5,"
  x=ff(["-f","f32le","-ar",str(SR),"-ac","1","-i","-"],eq+"acompressor=threshold=-24dB:ratio=3:attack=8:release=140:makeup=4dB",raw.tobytes())
  h=2400;e=np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1));return x*.2/np.sqrt((e[e>np.percentile(e,97)*.25]**2).mean())
V={c:load(i+1,c) for i,c in enumerate('ABCD')};parts=[]
for c,a,b in EDL:
  n0=round((b-a)*SR);s=V[c][int(a*SR):int(a*SR)+n0].copy();s=np.pad(s,(0,n0-len(s)));n=int(.015*SR);s[:n]*=np.linspace(0,1,n);s[-n:]*=np.linspace(1,0,n)
  if c=='D' and b>13:s[int((12.1-a)*SR):]=0  # off-script talk after the last line
  parts.append(s)
v=np.concatenate(parts).astype(np.float64);N=len(v)
def O(c,s):
  o=0;r=0
  for e,a,b in EDL:
    if e==c:
      if s<a:return o
      if s<=b:return o+s-a
      r=o+b-a
    o+=b-a
  return r
rng=np.random.default_rng(4)
def fil(x,lo,hi):
  F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F*=1/(1+(f/hi)**6)*(1-1/(1+(f/max(lo,1))**4));return np.fft.irfft(F,len(x))
def add(t,buf,s,g=1):
  i=int(t*SR);
  if i<0:s=s[-i:];i=0
  s=s[:max(0,len(buf)-i)];buf[i:i+len(s)]+=s*g
T=lambda d:np.arange(int(d*SR))/SR
# music: driving 122 bpm bed, Am F C G, builds in layers
mus=np.zeros(N);bt=60/122
def saw(f,d,n=18):
  t=T(d);return sum(np.sin(6.283*f*k*t+k*.7)/k for k in range(1,n) if f*k<9000)
kick=(lambda t:np.sin(6.283*(46*t+4.2*(1-np.exp(-t*42))))*np.exp(-t*8.5))(T(.4))
hat=fil(rng.normal(size=int(.06*SR)),7500,16000)*np.exp(-T(.06)*70)
clap=fil(rng.normal(size=int(.3*SR)),900,6500)*(np.exp(-T(.3)*20)+.5*np.exp(-np.abs(T(.3)-.015)*300))
CH=[(55,[220,261.6,329.6]),(43.65,[220,261.6,349.2]),(65.4,[196,261.6,329.6]),(49,[196,246.9,293.7])]
side=np.ones(N);END=O('D',12.1);b=0
while b*bt<N/SR-.2:
  t=b*bt;rt,c=CH[(b//4)%4];ph=T(bt);full=t>O('A',1.8);brk=O('C',3.05)<t<O('C',5.3)
  if full and not brk:add(t,mus,kick,.9)
  elif b%2==0:add(t,mus,kick,.6)
  i0=int(t*SR);side[i0:i0+len(ph)]=(.25+.75*np.minimum(1,ph/(bt*.55)))[:max(0,N-i0)]
  if b%2 and full:add(t,mus,clap,.2)
  if full:add(t+bt/2,mus,hat,.11);add(t+bt/4,mus,hat,.04);add(t+bt*.75,mus,hat,.05)
  for h in(1,2,3):
    s=saw(rt*(2 if h==3 else 1),bt/4);add(t+h*bt/4,mus,fil(s,35,620)*np.exp(-T(bt/4)*5)*np.minimum(1,T(bt/4)/.004),.26)
  if full:
    for st in((0,1.5,3) if b%4==0 else (.5,) if b%4==2 else ()):
      p=sum(saw(f*d,.32,12) for f in c for d in(1,2.004));add(t+st*bt*.5,mus,fil(p,250,2600)*np.exp(-T(.32)*9)*np.minimum(1,T(.32)/.003),.035)
    a=saw(c[b%3]*4,.3,5);add(t+bt/2*(b%2),mus,fil(a,500,3500)*np.exp(-T(.3)*11),.03)
  b+=1
w=np.zeros(N)
for d,g in((.043,.3),(.071,.24),(.113,.18),(.167,.13),(.241,.09)):k=int(d*SR);w[k:]+=mus[:-k]*g
mus=mus+fil(w,300,6000)*side
env=np.convolve(np.abs(v[::480]),np.ones(18)/18,'same');duck=np.interp(np.arange(N),np.arange(len(env))*480,1-.62*np.clip(env/.07,0,1))
fx=np.zeros(N)
def whoosh(d,lo,hi):
  t=T(d);return fil(rng.normal(size=len(t)),lo,hi)*(t/d)**2.2*np.minimum(1,(d-t)/.06)
def boom(d=1.3):
  t=T(d);return np.sin(6.283*(36*t+2.6*(1-np.exp(-t*20))))*np.exp(-t*3.4)+.25*fil(rng.normal(size=len(t)),60,900)*np.exp(-t*7)
tick=fil(rng.normal(size=int(.012*SR)),3000,9000)*np.exp(-T(.012)*300)
def riser(d):
  t=T(d);return fil(rng.normal(size=len(t)),600,7000)*(t/d)**3+.25*np.sin(6.283*(200*t+500*t*t/d))*(t/d)**3
def pop(f=620):
  t=T(.12);return np.sin(6.283*(f*t+f*.9*t*t/.12))*np.exp(-t*34)
def ding(f):
  t=T(.9);return (np.sin(6.283*f*t)+.5*np.sin(6.283*f*2.01*t)+.25*np.sin(6.283*f*3.02*t))*np.exp(-t*6)
def clunk():
  t=T(.35);return np.sin(6.283*(90*t))*np.exp(-t*16)+.8*fil(rng.normal(size=len(t)),700,4200)*np.exp(-t*42)+.3*np.sin(6.283*1130*t)*np.exp(-t*22)
def engine(d):
  t=T(d);f=62+34*np.sin(np.pi*t/d);p=np.cumsum(f)/SR*6.283;return fil(sum(np.sin(p*k+k)/k**.7 for k in(1,2,3,4,6,8)),40,900)*np.sin(np.pi*t/d)**.7*(1+.3*np.sin(6.283*23*t))
def crash():
  t=T(1.0);x=fil(rng.normal(size=len(t)),1800,12000)*np.exp(-t*6)
  for i in range(14):
    j=int(rng.uniform(.02,.6)*SR);q=ding(rng.uniform(1800,4200))[:SR//5]*.25;x[j:j+len(q)]+=q[:len(x)-j]
  return x
w_=lambda c,s,g=.25,lead=.3:add(O(c,s)-lead,fx,whoosh(lead+.04,300,5200),g)
add(0,fx,engine(1.9),.16);w_('A',.92);add(O('A',1.8)-.9,fx,riser(.9),.22);add(O('A',1.8),fx,boom(1.6),.75);add(O('A',1.8),fx,clunk(),.35)
w_('A',3.06,.2);w_('A',4.02,.3);add(O('A',4.02),fx,ding(880),.09);w_('A',5.32,.3);w_('A',6.42,.28,.45);w_('A',7.95,.22)
add(O('B',1.15),fx,engine(1.7),.2);w_('B',2.72,.3,.5);add(O('B',2.72)+.66,fx,clunk(),.55);add(O('B',2.72)+.66,fx,boom(.7),.35);w_('B',3.62,.25);w_('B',4.1,.2);add(O('B',4.62),fx,ding(1174),.09)
w_('B',7.2,.25)
for s in(8.42,8.98,10.18):add(O('B',s),fx,boom(.8),.5);add(O('B',s),fx,clunk(),.42);w_('B',s,.18,.22)
w_('B',11.25,.32,.4)
for i,s in enumerate((12.35,13.0,13.5)):add(O('B',s),fx,ding([784,988,1174][i]),.12);add(O('B',s)-.05,fx,pop(),.12)
w_('C',.7,.34,.4);add(O('C',.72),fx,boom(.9),.45)
for s in(2.02,2.45):w_('C',s,.22);add(O('C',s),fx,pop(420),.16)
w_('C',3.1,.25);add(O('C',4.78),fx,boom(1.0),.6);add(O('C',4.78),fx,clunk(),.45);add(O('C',5.16),fx,crash(),.24)
w_('C',5.95,.32,.4)
for i in range(3):add(O('C',5.9)+.25+i*.12,fx,pop(500+i*120),.16)
w_('C',6.85,.25);w_('C',7.42,.22);w_('C',7.95,.28)
for i in range(7):add(O('C',7.95)+.06+i*.07,fx,pop(420+i*70),.13)
w_('C',9.1,.2);w_('C',9.92,.22);add(O('C',10.67),fx,ding(1568),.16);add(O('C',10.67)+.09,fx,ding(2093),.13);add(O('C',10.67),fx,boom(.7),.35)
w_('D',.98,.28)
for i in range(4):add(O('D',2.05)+.18+i*.12,fx,pop(560+i*110),.18);
w_('D',2.05,.24);w_('D',2.95,.24);add(O('D',4.84),fx,engine(1.4),.2);w_('D',5.92,.3);add(O('D',5.92),fx,boom(.7),.35)
add(O('D',7.02)-.9,fx,riser(.9),.24);add(O('D',7.02),fx,boom(1.6),.8);add(O('D',7.02),fx,clunk(),.35);w_('D',7.58,.2)
w_('D',9.2,.3);add(O('D',9.62),fx,clunk(),.4);add(O('D',9.62),fx,ding(1318),.12);w_('D',10.22,.22)
for i in range(10):add(O('D',10.32)+i*.075,fx,tick,.4);add(O('D',10.32)+i*.075,fx,pop(900),.05)
w_('D',11.32,.25);w_('D',12.1,.34,.45);add(O('D',12.1),fx,boom(1.4),.6);add(O('D',12.1),fx,ding(659),.1);add(O('D',12.1)+.1,fx,ding(988),.09);add(O('D',12.55),fx,clunk(),.35)
mus/=np.abs(mus).max();fade=np.minimum(1,np.arange(N)/SR/.15)
L=v+mus*duck*.085*fade*np.minimum(1,(N-np.arange(N))/SR/.5)+fx*.24;x=np.tanh(L*.95)
import re
B=x.astype(np.float32).tobytes();pin=["ffmpeg","-hide_banner","-nostats","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-"]
def master(g,out):
  # constant gain + limiter, so pauses are not pumped up
  r=subprocess.run(pin+["-af",f"volume={g}dB,alimiter=limit=0.84:attack=3:release=60:level=false,aformat=channel_layouts=stereo,ebur128=framelog=quiet",*out],input=B,capture_output=True).stderr.decode();return float(re.findall(r"I:\s+(-?[\d.]+) LUFS",r)[-1])
g=0
for _ in range(4):g+=-12.5-master(g,["-f","null","-"])
print("gain",round(g,1),"LUFS",master(g,["-ar","48000",sys.argv[5]]))
bed=mus*duck*.085+fx*.24;h=2400;r=lambda z:np.sqrt((z[:len(z)//h*h].reshape(-1,h)**2).mean(1))
ev=r(v);sp=ev>.06;print(N/SR,"voice over bed dB",round(20*np.log10(np.sqrt((ev[sp]**2).mean()/(r(bed)[sp]**2).mean())),1))
for k,c in V.items():
  e=20*np.log10(r(c)+1e-7);print(k,"speech",round(np.percentile(e,90),1),"noise",round(np.percentile(e,10),1))
