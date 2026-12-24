const CUTS=[[.6,10],[11.05,30.05],[30.75,34.05],[34.65,43.6]],HOLD=1.9;
const DUR=CUTS.reduce((a,c)=>a+c[1]-c[0],0)+HOLD;window.DUR=DUR;
const toSrc=t=>{for(const c of CUTS){const d=c[1]-c[0];if(t<d)return c[0]+t;t-=d}return 43.6+t};
const O=s=>{let o=0;for(const c of CUTS){if(s<c[1])return o+Math.max(0,s-c[0]);o+=c[1]-c[0]}return o+s-43.6};
const bez=(a,b,c,d)=>x=>{if(x<=0)return 0;if(x>=1)return 1;let l=0,h=1,u;for(let i=0;i<20;i++){u=(l+h)/2;3*(1-u)**2*u*a+3*(1-u)*u*u*c+u**3<x?l=u:h=u}return 3*(1-u)**2*u*b+3*(1-u)*u*u*d+u**3};
const OUT=bez(.12,.85,.15,1),IN=bez(.6,0,.9,.4),IO=bez(.7,0,.15,1);
const P=(t,a,d,e=OUT)=>e(Math.min(1,Math.max(0,(t-a)/d))),mix=(a,b,p)=>a+(b-a)*p;
const S=document.getElementById('S'),el=(h,p=S)=>{const d=document.createElement('div');d.innerHTML=h.trim();return p.appendChild(d.firstChild)};
const show=(n,b)=>n.style.display=b?'':'none',pad=(n,k)=>String(n).padStart(k,'0');
const logo=(x,y,h,c)=>`<g transform="translate(${x},${y}) scale(${h/1140})"><path fill="${c}" fill-rule="evenodd" d="${LOGO}"/></g>`;
// ---- speaker: [in, out, scale, head-x, head-top-target, src head-top]
const SP=[[1.86,4.36,1.36,400,690,527],[8.42,10.01,1.38,441,700,525],[12.1,13.12,1.5,548,600,527],[18.8,22,1.3,554,720,527],[25.08,26.4,1.46,528,600,516],[30.7,32.47,1.34,461,690,502],[37.24,40.2,1.2,475,710,423],[40.2,42.4,1.3,493,700,427]];
// ---- b-roll: [in, out, folder, zoom from, zoom to, brightness, playback]
const BR=[[.5,1.86,'hook',1.02,1.12,.95],[4.36,6.62,'driver',1.0,1.08,.92],[6.62,8.42,'grow',1.14,1.02,.8],[11.0,12.1,'prim',1.0,1.1,.85],[13.12,15.2,'power',1.02,1.02,.95],[15.2,18.8,'night',1.0,1.16,.75],[22,25.08,'hills',1.02,1.1,.42],[26.4,28.42,'freight',1.02,1.12,.85],[28.42,30.1,'disp',1.0,1.09,.72],[32.47,34.1,'flow',1.14,1.02,.78],[34.6,37.24,'miles',1.0,1.12,.85],[42.4,50,'end',1.0,1.12,.85]];
const N={hook:42,driver:75,owner:46,grow:60,prim:36,power:66,night:112,hills:100,freight:66,disp:54,flow:54,miles:84,end:100};
const spk=el(`<div class=f style="background:#0b0e10"></div>`);
const sbg=el(`<img class=v style="filter:brightness(.34) saturate(.55) contrast(1.15) blur(3px);-webkit-mask-image:linear-gradient(transparent,#000 34%)">`,spk);
el(`<div class=f style="background:radial-gradient(900px 700px at 50% 34%,rgba(255,176,94,.20),transparent 70%),linear-gradient(#080a0c 0,rgba(8,10,12,.55) 260px,transparent 620px)"></div>`,spk);
const back=el(`<div class=f></div>`,spk);
const sfg=el(`<img class=v style="filter:contrast(1.09) saturate(.92) brightness(.98)">`,spk);
el(`<div class=f style="background:linear-gradient(transparent 1150px,rgba(6,8,10,.66) 1440px,#06080a 1650px)"></div>`,spk);
const br=el(`<div class=f></div>`),bi=el(`<img class=b>`,br);
const shade=el(`<div class=f style="background:linear-gradient(rgba(4,6,8,.3),transparent 38%,transparent 58%,rgba(4,6,8,.78) 88%)"></div>`,br);
const own=el(`<div class=f style="top:960px;height:960px"></div>`,br),oi=el(`<img style="position:absolute;left:0;top:-900px;width:1080px;height:1920px">`,own);el(`<div class=f style="background:linear-gradient(transparent 20%,rgba(4,6,8,.82) 78%)"></div>`,own);
const front=el(`<div class=f></div>`),cap=el(`<div id=cap></div>`),flash=el(`<div class=f style="mix-blend-mode:screen;background:radial-gradient(1300px 900px at 78% 30%,rgba(255,190,110,.95),rgba(255,120,40,.35) 45%,transparent 75%)"></div>`);
// ---- headlines: chars rise out of blur; [start,end,parent,x,y,size,text,{opts}]
const H=[];
const T=(a,b,p,x,y,s,txt,o={})=>{for(const c of [...SP,...BR].map(s=>s[1]))if(Math.abs(b-c)<.12)b=Math.min(b,c); // never outlive the shot
 const n=el(`<div class="h ${o.c||''}" style="${o.al=='c'?'left:0;width:1080px;text-align:center':`left:${x}px`};top:${y}px;font-size:${s}px;${o.st||''}">${[...txt].map(c=>`<span>${c}</span>`).join('')}</div>`,p);H.push({n,a,b,o,s,ch:[...n.children]});return n};
T(.74,1.9,front,64,1130,250,'Hey',{c:'sh',d:.012});T(.96,1.9,front,60,1346,270,'driver.',{c:'sh',d:.012});
T(3.1,4.4,back,0,190,120,'is',{al:'c',st:'font-weight:500;opacity:.8'});T(3.2,4.4,back,0,300,385,'hiring',{al:'c'});
T(4.42,6.7,front,64,250,190,'Company',{c:'sh'});T(5.1,6.7,front,64,424,190,'drivers',{c:'sh'});
T(5.92,6.7,front,64,1310,190,'Owner',{c:'sh',d:.012});T(6.18,6.7,front,64,1484,190,'operators',{c:'sh',d:.01});
T(7.86,8.46,front,0,560,258,'growing',{al:'c',c:'sh',d:.02});
T(8.46,10.1,back,0,250,186,'professional',{al:'c'});T(9.48,10.1,back,0,418,300,'team.',{al:'c'});
T(13.16,15.25,front,60,1120,250,'Power',{c:'sh'});T(13.68,15.25,front,60,1346,250,'only',{c:'sh am'});T(14.14,15.25,front,370+190,1408,170,'loads',{c:'sh'});
T(16.62,18.84,front,64,210,178,'Major U.S.',{c:'sh'});T(17.33,18.84,front,64,380,178,'brokerage',{c:'sh am'});T(17.9,18.84,front,64,550,110,'companies',{c:'sh',st:'font-weight:500'});
const NM=[[18.84,'Amazon'],[19.83,'Schneider'],[20.9,'J.B. Hunt']].map(([a,s],i)=>[a,T(a,22.05,back,0,150+i*182,196,s,{al:'c'})]);
T(23.64,25.12,front,64,170,300,'DAT',{});T(24.26,25.12,front,70,440,140,'load board',{c:'am'});
T(26.42,28.46,front,64,210,172,'Consistent',{c:'sh'});T(27.42,28.46,front,64,374,240,'freight',{c:'sh am'});
T(28.46,30.1,front,60,1080,160,'Professional',{c:'sh'});T(29.0,30.1,front,60,1230,190,'dispatch',{c:'sh am'});T(29.4,30.1,front,60,1412,190,'support',{c:'sh'});
T(31.02,32.5,back,0,210,262,'Reliable',{al:'c'});T(31.68,32.5,back,0,430,262,'loads',{al:'c',c:'am'});
T(32.92,34.15,front,0,640,300,'Steady',{al:'c',c:'sh'});T(33.42,34.15,front,0,910,226,'workflow',{al:'c',c:'sh'});
T(35.78,37.3,front,0,250,204,'Consistent',{al:'c',c:'sh',st:'color:#1a120a;text-shadow:none'});
T(37.78,40.25,back,0,130,190,'Stable',{al:'c'});T(38.42,40.25,back,0,300,190,'weekly gross',{al:'c',c:'am',fit:960});
T(41.32,42.44,back,0,210,210,'The right',{al:'c'});T(41.72,42.44,back,0,392,330,'place',{al:'c',c:'am'});
// logo reveal (behind head)
const lg=el(`<svg width=1080 height=700><defs><linearGradient id=sw gradientUnits="userSpaceOnUse" x1="-300" y1="0" x2="0" y2="120"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#FFB765"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>${logo(405,96,324,'url(#none)').replace('url(#none)','#fff')}<text x="540" y="575" text-anchor="middle" font-family="AF" font-size="122" fill="#fff">WayGo Logistics</text></svg>`,back);
// tracking bracket on the tractor
const trk=el(`<svg width=1080 height=1920 fill=none stroke="#FFB765"><g id=tb stroke-width="5"><path d="M-74-44v-34h34M74-44v-34h-34M-74 150v34h34M74 150v34h-34"/><path id=tl stroke-width="3" pathLength="1" stroke-dasharray="1"/></g></svg>`,front);
// map
const map=el(`<div class=f style="perspective:1500px"><svg width=1080 height=1920><g id=mg></g></svg></div>`,front),mg=map.querySelector('#mg');
const C={LA:[128,358],SEA:[132,62],DEN:[354,268],DAL:[490,424],CHI:[616,226],ATL:[704,378],NY:[862,196],MIA:[812,540]};
const RT=[['LA','DEN'],['DEN','CHI'],['CHI','NY'],['LA','DAL'],['DAL','ATL'],['ATL','NY'],['SEA','CHI'],['ATL','MIA']];
mg.innerHTML=`<defs><filter id=gl x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter></defs>`+DOTS.map(([x,y])=>`<circle class=dt cx="${x}" cy="${y}" r="3.1" fill="#fff"/>`).join('')+RT.map(([a,b])=>{const[x,y]=C[a],[u,v]=C[b],L=Math.hypot(u-x,v-y),d=`M${x} ${y}Q${(x+u)/2} ${(y+v)/2-L*.36} ${u} ${v}`;return `<path class=r d="${d}" fill="none" stroke="#FF9A3C" stroke-width="9" filter="url(#gl)" opacity=".8"/><path class=r d="${d}" fill="none" stroke="#FFD9A6" stroke-width="3.2"/>`}).join('')+Object.values(C).map(([x,y])=>`<g class=ct><circle cx="${x}" cy="${y}" r="7" fill="#fff"/><circle class=rg cx="${x}" cy="${y}" r="10" fill="none" stroke="#FFB765" stroke-width="2.5"/></g>`).join('');
const dts=[...mg.querySelectorAll('.dt')],rts=[...mg.querySelectorAll('.r')].map(r=>[r,r.getTotalLength()]),cts=[...mg.querySelectorAll('.ct')];
// load board glass
const LD=[['Dallas, TX','Atlanta, GA'],['Chicago, IL','Newark, NJ'],['Memphis, TN','Denver, CO'],['Phoenix, AZ','Dallas, TX'],['Columbus, OH','Miami, FL'],['Seattle, WA','Chicago, IL'],['Kansas City, MO','Laredo, TX'],['Houston, TX','Tulsa, OK'],['Reno, NV','Boise, ID']];
const bd=el(`<div class=f style="perspective:1700px"><div id=pn style="position:absolute;left:70px;top:640px;width:940px;height:850px;border-radius:44px;overflow:hidden;background:linear-gradient(150deg,rgba(255,255,255,.17),rgba(255,255,255,.05));border:1.5px solid rgba(255,255,255,.28);box-shadow:0 60px 120px rgba(0,0,0,.55);backdrop-filter:blur(26px)"><div id=sc style="position:absolute;left:0;top:0;width:100%">${LD.map(([a,b])=>`<div class=lr style="height:142px;padding:0 48px;display:flex;align-items:center;justify-content:space-between;border-bottom:1.5px solid rgba(255,255,255,.13);font-weight:500;font-size:46px;letter-spacing:-.02em"><span style="width:330px">${a}</span><svg style="position:relative" width=90 height=20><path d="M0 10h84M74 2l10 8-10 8" fill="none" stroke="#FFB765" stroke-width="3.5"/></svg><span style="width:330px;text-align:right">${b}</span></div>`).join('')}</div><div id=hl style="position:absolute;left:16px;top:438px;width:908px;height:118px;border-radius:26px;border:3px solid #FFB765;box-shadow:0 0 60px rgba(255,160,70,.45),inset 0 0 50px rgba(255,160,70,.22)"></div></div></div>`,front),pn=bd.querySelector('#pn'),scr=bd.querySelector('#sc'),hl=bd.querySelector('#hl'),lr=[...bd.querySelectorAll('.lr')];
// "miles" lying on the road
const ml=el(`<div class=f style="perspective:760px;perspective-origin:50% 45%"><div id=mt style="position:absolute;left:0;top:1190px;width:1080px;text-align:center;font-size:262px;line-height:.8;letter-spacing:-.04em;transform-origin:50% 0;color:#fff;mix-blend-mode:overlay">miles</div><div id=mt2 style="position:absolute;left:0;top:1190px;width:1080px;text-align:center;font-size:262px;line-height:.8;letter-spacing:-.04em;transform-origin:50% 0;color:#fff;opacity:.72">miles</div></div>`,front),mt=[...ml.querySelectorAll('#mt,#mt2')];
// chart line
const PTS=[[-40,905],[120,880],[300,835],[480,850],[660,790],[840,770],[1000,715],[1120,700]];
let cd=`M${PTS[0]}`;for(let i=1;i<PTS.length;i++){const[a,b]=PTS[i-1],[c,d]=PTS[i],m=(a+c)/2;cd+=`C${m} ${b} ${m} ${d} ${c} ${d}`}
const ch=el(`<svg width=1080 height=1920><defs><linearGradient id=ar x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB765" stop-opacity=".42"/><stop offset="1" stop-color="#FFB765" stop-opacity="0"/></linearGradient><filter id=g2 x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="14"/></filter><clipPath id=cc><rect id=cr x="-50" y="0" width="0" height="1920"/></clipPath></defs>${[620,740,860,980].map(y=>`<path d="M0 ${y}H1080" stroke="#fff" stroke-opacity=".10" stroke-width="2"/>`).join('')}<g clip-path="url(#cc)"><path d="${cd}V1300H-40Z" fill="url(#ar)"/><path d="${cd}" fill="none" stroke="#FF9A3C" stroke-width="16" filter="url(#g2)"/><path id=cl d="${cd}" fill="none" stroke="#FFD9A6" stroke-width="7"/></g><g id=tip><circle r="34" fill="#FF9A3C" opacity=".35" filter="url(#g2)"/><circle r="13" fill="#fff"/></g></svg>`,back),cl=ch.querySelector('#cl'),CL=cl.getTotalLength();
// end card
const ec=el(`<div class=f><div class=f style="background:radial-gradient(900px 1100px at 50% 45%,rgba(4,6,8,.42),rgba(4,6,8,.66))"></div><svg width=1080 height=1920><g id=e0 style="transform-origin:540px 640px">${logo(350,410,456,'#fff')}</g></svg><div id=e1 style="position:absolute;top:955px;width:1080px;text-align:center;font:126px AF">WayGo Logistics</div><div id=e2 style="position:absolute;top:1118px;width:1080px;text-align:center;font-weight:500;font-size:44px;letter-spacing:-.01em;color:rgba(255,255,255,.82)">The company worth to work with</div><div id=e3 style="position:absolute;left:290px;top:1290px;width:500px;height:128px;border-radius:64px;background:#fff;color:#0b0e10;font-size:54px;letter-spacing:-.03em;text-align:center;line-height:126px">Join the team</div></div>`,front),q=s=>ec.querySelector(s);
// ---- small captions for the words the headlines don't carry
const CP=[[3.7,4.42,'3.74 professional'],[5.7,5.95,''],[6.64,7.84,'6.64 to|7.08 join|7.30 our'],[11.1,13.1,'11.15 We|11.5 primarily|12.1 work|12.72 with'],[15.22,16.6,'15.22 including|15.76 working|16.32 with'],[18.45,18.82,'18.5 like'],[22.0,23.62,'22 as|22.62 well|22.86 as|23.08 loads|23.38 from'],[25.1,26.4,'25.12 We|25.7 offer'],[30.82,31.02,'30.85 and'],[32.48,32.92,'32.5 and'],[34.68,35.76,'34.7 If|34.8 you|34.95 are|35.1 looking|35.48 for'],[37.02,37.78,'37.05 and'],[40.24,41.34,'40.26 WayGo|40.52 Logistics|41.0 is'],[42.08,43.0,'42.12 for|42.36 you|42.54 to|42.7 join']]
 .map(([a,b,s])=>[a,b,s?s.split('|').map(w=>{const i=w.indexOf(' ');return[+w.slice(0,i),w.slice(i+1)]}):[]]);
document.fonts.ready.then(()=>{});
window.fit=()=>H.forEach(h=>{h.n.style.display='';const max=h.o.fit||984,r=document.createRange();r.selectNodeContents(h.n);const w=r.getBoundingClientRect().width;if(w>max)h.n.style.fontSize=h.s*max/w+'px'});
const HARD=[1.86,6.62,12.1,15.2,18.8,26.4,30.75,34.65,37.24,42.4]; // cuts that get a light hit
window.seek=async(TT,FT)=>{const t=toSrc(TT),tf=toSrc(FT);
 const s=SP.find(s=>tf>=s[0]&&tf<s[1]),b=BR.find(b=>tf>=b[0]&&tf<b[1])||BR[BR.length-1],A=ASSETS,wait=[];
 show(spk,!!s);show(br,!s);
 const cut=(s||b)[0],age=TT-(cut==.5?0:O(cut)),punch=1+.10*(1-P(age,0,.5));
 if(s){const f=pad(Math.min(1320,Math.max(1,Math.floor(tf*30+1e-3)+1)),4),k=s[2]*punch*(1+.022*age);
  const dx=Math.min(0,Math.max(1080-1080*k,540-s[3]*k)),dy=s[4]-s[5]*k;sbg.style.transform=sfg.style.transform=`translate(${dx}px,${dy}px) scale(${k})`;
  sbg.src=`${A}/bg/${f}.jpg`;sfg.src=`${A}/fg/${f}.webp`;wait.push(sbg,sfg);back.style.transform=`scale(${1+.012*age})`;back.style.transformOrigin='50% 25%'}
 else{const fa=Math.max(0,Math.floor((FT-(cut==.5?0:O(cut)))*30+1e-3)),n=b[2],i=pad(Math.min(N[n],fa+1),3),end=Math.min(b[1],45.6)-b[0];bi.src=`${A}/b2/${n}/${i}.jpg`;wait.push(bi);
  bi.style.filter=`brightness(${b[5]})`;let ty=0;if(n=='driver')ty=-430*P(t,5.66,.55,IO);bi.style.transform=`translateY(${ty}px) scale(${mix(b[3],b[4],age/end)*punch})`;
  const o=n=='driver'&&t>5.64;show(own,o);if(o){const oa=Math.max(0,Math.floor((FT-O(5.66))*30));oi.src=`${A}/b2/owner/${pad(Math.min(46,oa+1),3)}.jpg`;wait.push(oi);const p=P(t,5.66,.55,IO);own.style.transform=`translateY(${960*(1-p)}px)`;oi.style.transform=`scale(${1.1-.05*p})`}}
 // light hit
 {const h=HARD.map(x=>TT-O(x)).filter(x=>x>=-.07&&x<.34).pop();show(flash,h!==undefined);if(h!==undefined){flash.style.opacity=h<0?(h+.07)/.07*.5:.62*Math.exp(-h*12);flash.style.transform=`translateX(${(h*500)}px)`}}
 // headlines
 for(const h of H){const on=t>=h.a-.03&&tf<h.b;show(h.n,on);if(!on)continue;const d=h.o.d||.022,x=P(t,h.b-.16,.16,IN);
  h.ch.forEach((c,i)=>{const p=P(t,h.a-.03+i*d,.55),bl=(1-p)*16+x*10;c.style.transform=`translateY(${(1-p)*.62*h.s-x*50}px) scale(${mix(1.12,1,p)})`;c.style.opacity=Math.min(1,p*1.6)*(1-x);c.style.filter=bl>.4?`blur(${bl}px)`:'none'})}
 NM.forEach(([a,n],i)=>{const nx=NM[i+1];n.style.opacity=nx?mix(1,.3,P(t,nx[0]-.05,.35)):1});
 // logo
 {const on=t<3.14&&!!s&&t>1.8;show(lg,on);if(on){const p=P(t,1.9,.8),x=P(t,2.92,.2,IN);lg.style.opacity=Math.min(1,p*1.5)*(1-x);lg.style.transform=`translateY(${-40*x}px) scale(${mix(1.22,1,p)*(1+.05*x)})`;lg.style.transformOrigin='540px 330px';lg.style.filter=`blur(${(1-p)*18+x*12}px) drop-shadow(0 0 ${mix(70,26,p)}px rgba(255,190,120,${mix(.9,.35,p)}))`}}
 // tracking
 {const on=!s&&b[2]=='power'&&t>13.3;show(trk,on);if(on){const f=(TT-O(13.12))*30,y=mix(1286,345,(f-3)/59),x=mix(612,640,(f-3)/59),p=P(t,13.3,.5),g=trk.querySelector('#tb');g.style.transform=`translate(${x}px,${y}px) scale(${mix(1.7,1,p)})`;g.style.opacity=p;const l=trk.querySelector('#tl');l.setAttribute('d',`M-74 50H${-x+300}V${1100-y}`);l.style.strokeDashoffset=1-P(t,13.45,.6,IO)}}
 // map
 {const on=!s&&b[2]=='night';show(map,on);if(on){const p=P(t,15.2,1.1);mg.parentNode.style.transformOrigin='540px 1050px';mg.parentNode.style.transform=`rotateX(${mix(68,46,p)}deg) rotateZ(${mix(-14,-5,P(t,15.2,3.6,x=>x))}deg) scale(${mix(.9,1.12,p)+.02*(t-15.2)})`;mg.setAttribute('transform','translate(62,790) scale(.98)');
  dts.forEach((c,i)=>{const[x,y]=DOTS[i],r=Math.hypot(x-490,y-300)/520,k=P(t,15.22+r*.55,.4),w=Math.max(0,1-Math.abs(((t-15.2)*.55%1.4)-r)*7);c.style.opacity=k*(.5+.5*w);});
  rts.forEach(([r,L],i)=>{const k=P(t,15.85+(i>>1)*.16,.8,IO);r.style.strokeDasharray=L;r.style.strokeDashoffset=L*(1-k);r.style.visibility=k>0?'':'hidden'});
  cts.forEach((c,i)=>{const a=15.6+i*.09;c.style.opacity=P(t,a,.3);const z=((t-a)*.8+9)%1,r=c.querySelector('.rg');r.setAttribute('r',7+z*26);r.style.opacity=1-z})}}
 // load board
 {const on=!s&&b[2]=='hills';show(bd,on);if(on){const p=P(t,22,.9),z=t-22;pn.style.transform=`translateY(${mix(700,0,p)}px) rotateX(${mix(38,9,p)}deg) rotateY(${mix(-22,-9+z*2.6,p)}deg) rotateZ(${mix(5,1.5,p)}deg)`;scr.style.transform=`translateY(${-mix(0,426,P(t,22.35,1.5,IO))}px)`;const h=P(t,23.75,.45);hl.style.opacity=h;hl.style.transform=`scale(${mix(1.12,1,h)})`;lr.forEach((r,i)=>r.style.opacity=i==6?1:1-.62*h)}}
 // miles on road
 {const on=!s&&b[2]=='miles'&&t>36.3;show(ml,on);if(on){const p=P(t,36.36,.75);mt.forEach((m,i)=>{m.style.transform=`rotateX(58deg) translateY(${mix(-260,40+(t-36.4)*70,p)}px) scale(${mix(.35,1,p)})`;m.style.opacity=(i?.72:1)*Math.min(1,p*1.5)})}}
 // chart
 {const on=!!s&&s[0]==37.24;show(ch,on);if(on){const p=P(t,37.3,2.1,IO),pt=cl.getPointAtLength(CL*Math.max(.001,p*.97));ch.querySelector('#cr').setAttribute('width',Math.max(0,pt.x+50));ch.querySelector('#tip').setAttribute('transform',`translate(${pt.x},${pt.y})`)}}
 // end
 {const on=t>=42.4;show(ec,on);if(on){let p=P(t,42.42,.9);q('#e0').style.transform=`scale(${mix(1.35,1,p)})`;q('#e0').style.opacity=p;q('#e0').parentNode.style.filter=`blur(${(1-p)*18}px)`;[['#e1',42.6],['#e2',42.76],['#e3',43.0]].forEach(([i,a])=>{const p=P(t,a,.7);q(i).style.opacity=p;q(i).style.transform=`translateY(${(1-p)*60}px)`;q(i).style.filter=`blur(${(1-p)*10}px)`})}}
 // captions
 {const c=CP.findIndex(c=>t>=c[0]-.02&&t<c[1]);show(cap,c>=0);if(c>=0){if(cap.dataset.k!=c){cap.dataset.k=c;cap.innerHTML=CP[c][2].map(w=>`<span>${w[1]}</span>`).join('')}cap.style.top=c==13?'1500px':'1530px';[...cap.children].forEach((n,i)=>{const p=P(t,CP[c][2][i][0]-.05,.3);n.style.opacity=p;n.style.transform=`translateY(${(1-p)*20}px)`})}}
 await Promise.all(wait.map(i=>i.decode()));
};
