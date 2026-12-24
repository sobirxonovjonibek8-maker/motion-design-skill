// ---------- time ----------
const CUTS=[[.6,10],[11.05,30.05],[30.75,34.05],[34.65,43.6]],HOLD=1.5;
const DUR=CUTS.reduce((a,c)=>a+c[1]-c[0],0)+HOLD;
const toSrc=t=>{for(const c of CUTS){const d=c[1]-c[0];if(t<d)return c[0]+t;t-=d}return 43.6+t};
// ---------- easing ----------
const bez=(a,b,c,d)=>x=>{if(x<=0)return 0;if(x>=1)return 1;let l=0,h=1,u;for(let i=0;i<22;i++){u=(l+h)/2;const X=3*(1-u)**2*u*a+3*(1-u)*u*u*c+u**3;X<x?l=u:h=u}return 3*(1-u)**2*u*b+3*(1-u)*u*u*d+u**3};
const OUT=bez(.05,.7,.1,1),IN=bez(.5,0,1,.6),IO=bez(.45,0,.15,1),BACK=bez(.2,1.35,.4,1);
const P=(t,a,d,e=OUT)=>e(Math.min(1,Math.max(0,(t-a)/d)));
const mix=(a,b,p)=>a+(b-a)*p;
const settle=(t,a,amp=5,f=2.1,k=4.2)=>t<a?0:amp*Math.exp(-k*(t-a))*Math.cos((t-a)*f*6.283);
// ---------- dom ----------
const S=document.getElementById('stage');
const el=(h,p=S)=>{const d=document.createElement('div');d.innerHTML=h.trim();const n=d.firstChild;p.appendChild(n);return n};
const tr=(n,s,o)=>{n.style.transform=s;if(o!==undefined)n.style.opacity=o};
const logo=(x,y,h,c)=>`<g transform="translate(${x},${y}) scale(${h/1140})"><path fill="${c}" fill-rule="evenodd" d="${LOGO}"/></g>`;
const wheel=(x,y,r=40)=>`<g class="wh" data-x="${x}" data-y="${y}"><circle cx="${x}" cy="${y}" r="${r}" fill="#15181A"/><circle cx="${x}" cy="${y}" r="${r*.56}" fill="#C9D1D0"/><g class="sp" style="transform-origin:${x}px ${y}px">${[0,72,144,216,288].map(a=>`<circle cx="${x+r*.33*Math.cos(a/57.3)}" cy="${y+r*.33*Math.sin(a/57.3)}" r="${r*.09}" fill="#15181A"/>`).join('')}</g></g>`;
// tractor: origin = ground under rear-most frame, faces right, ~400 wide
const tractor=(c,c2)=>`<g>
<rect x="0" y="-78" width="395" height="24" fill="#2B3033"/><rect x="28" y="-92" width="96" height="14" rx="4" fill="#444B4E"/>
<rect x="152" y="-322" width="13" height="250" rx="5" fill="#AEB8B7"/>
<path d="M172-60V-286q0-26 26-26h66q22 0 30 20l34 92 62 12q18 4 18 24v104z" fill="${c}"/>
<path d="M172-286q0-26 26-26h66q22 0 30 20l3 8H172z" fill="${c2}"/>
<path d="M246-280h30q9 0 12 8l26 70h-68z" fill="#17323A"/><path d="M252-274h16l-10 66h-6z" fill="#fff" opacity=".22"/>
<rect x="172" y="-126" width="236" height="14" fill="${c2}"/>
<path d="M236-296v232" stroke="#000" stroke-opacity=".16" stroke-width="3"/><rect x="246" y="-178" width="26" height="7" rx="3" fill="#2B3033"/>
<rect x="394" y="-150" width="16" height="30" rx="6" fill="#FFF3C4"/><rect x="380" y="-74" width="42" height="34" rx="8" fill="#C9D1D0"/>
<rect x="186" y="-64" width="86" height="34" rx="14" fill="#C9D1D0"/>
${wheel(48,-40)}${wheel(136,-40)}${wheel(334,-40)}</g>`;
// trailer: origin = ground at rear, faces right, 690 long
const trailer=(c,ink)=>`<g><rect x="0" y="-352" width="690" height="258" rx="8" fill="${c}"/><rect x="0" y="-112" width="690" height="18" fill="${ink}"/>
${[...Array(12)].map((_,i)=>`<path d="M${40+i*56}-344v226" stroke="#000" stroke-opacity=".06" stroke-width="3"/>`).join('')}
${logo(56,-326,190,ink)}<text x="246" y="-212" font-family="AF" font-size="57" fill="${ink}">WayGo Logistics</text>
<rect x="20" y="-94" width="200" height="16" fill="#2B3033"/>${wheel(62,-40)}${wheel(152,-40)}</g>`;
const legs=`<g class="legs"><rect x="520" y="-96" width="14" height="86" fill="#5B6467"/><rect x="506" y="-14" width="42" height="14" fill="#5B6467"/></g>`;
const spin=(n,dist)=>n.querySelectorAll('.sp').forEach(s=>s.style.transform=`rotate(${dist/40*57.3}deg)`);
const ICON={
 wheel:`<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="11"/><circle cx="50" cy="50" r="11" fill="currentColor"/><path d="M12 46h76M50 55v33" stroke="currentColor" stroke-width="11"/>`,
 key:`<circle cx="28" cy="50" r="19" fill="none" stroke="currentColor" stroke-width="12"/><path d="M47 50h46v18M74 50v15" fill="none" stroke="currentColor" stroke-width="12"/>`};
const icon=(n,s)=>`<svg style="position:relative" width="${s}" height="${s}" viewBox="0 0 100 100">${ICON[n]}</svg>`;

// ---------- layers ----------
const spk=el(`<div class=sc></div>`);
const bg=el(`<img class=v>`,spk),greenBg=el(`<div class=abs style="background:var(--g)"></div>`,spk),behind=el(`<div class=abs></div>`,spk),fg=el(`<img class=v>`,spk);
const panel=el(`<div class=abs></div>`,spk);
const full=el(`<div class=sc></div>`);
const road=el(`<div class=abs style="top:1480px;height:440px;background:var(--a)"><div style="position:absolute;top:10px;width:1080px;height:9px;background:#fff"></div><svg width=1080 height=440><g id=dash></g></svg></div>`);
const dash=road.querySelector('#dash');dash.innerHTML=[...Array(8)].map((_,i)=>`<path d="M${i*240} 262h130l-14 20h-130z" fill="#FFC72C"/>`).join('');
const bug=el(`<svg width=1080 height=300>${logo(48,56,150,'#0d0f10')}</svg>`);
const cap=el(`<div id=cap></div>`);
const wipe=el(`<svg width=1080 height=1920><g id=wp>
<rect x="-2900" y="-40" width="2500" height="2010" fill="#F4F7F5"/>${[...Array(16)].map((_,i)=>`<rect x="${-2820+i*160}" width="7" y="-40" height="1960" fill="#000" opacity=".05"/>`).join('')}
<rect x="-2900" y="1560" width="2500" height="90" fill="#006747"/><rect x="-2900" y="1690" width="2500" height="26" fill="#FFC72C"/>
${logo(-2400,430,640,'#006747')}<text x="-1820" y="860" font-family="AF" font-size="290" fill="#006747">WayGo</text></g></svg>`);
const wp=wipe.querySelector('#wp');

// ---------- behind-the-head graphics ----------
const mk=(x,y,w,h,inner,cls='')=>el(`<div class="abs" style="overflow:visible"><div class="sign ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform-origin:50% -${y+60}px"><div>${inner}</div></div></div>`,behind);
const hang=(n,t,a,b)=>{ // drops from gantry, swings, exits up
 const s=n.firstChild,p=P(t,a,.5,OUT),q=P(t,b,.26,IN);n.style.display=t>=a&&t<b+.27?'':'none';
 tr(s,`translateY(${mix(-620,0,p)-q*640}px) rotate(${settle(t,a+.12,1.7,1.5,3.4)}deg)`)};
const hey=el(`<div class=t style="left:56px;top:172px;font-size:215px;color:var(--g);letter-spacing:-6px">HEY</div>`,behind);
const drv=el(`<div class=t style="left:50px;top:372px;font-size:252px;color:var(--g);letter-spacing:-9px">DRIVER</div>`,behind);
const sLogo=mk(110,96,860,372,`<svg width=860 height=372>${logo(54,62,248,'#fff')}<text x="296" y="186" font-family="AF" font-size="126" fill="#fff">WayGo</text><text x="300" y="282" font-family="AF" font-size="86" fill="#fff">Logistics</text></svg>`);
const sHire=mk(110,96,860,372,`<span style="font-size:176px;letter-spacing:-5px;padding-top:26px;line-height:.86">NOW<br><b style="color:var(--y);font-weight:900">HIRING</b></span>`);
const sCo=mk(40,96,490,390,`<span style="font-size:80px;line-height:.95;letter-spacing:-2px;display:block">${icon('wheel',122)}<br>COMPANY<br>DRIVERS</span>`);
const sOw=mk(550,96,490,390,`<span style="font-size:69px;line-height:1;letter-spacing:-2px;display:block">${icon('key',122)}<br>OWNER<br>OPERATORS</span>`);
sOw.firstChild.style.background='#FFC72C';sOw.firstChild.style.color='#15181A';sOw.firstChild.classList.add('blk');
el(`<style>.blk:before{border-color:#15181A!important}</style>`);
const sPow=mk(80,100,920,390,`<span style="font-size:200px;letter-spacing:-6px;line-height:.86;padding-top:28px"><b style="color:var(--y);font-weight:900">POWER</b><br>ONLY</span>`);
const brk=['AMAZON','SCHNEIDER','J.B. HUNT'].map((n,i)=>mk(60,44+i*160,960,150,`<svg width=960 height=150><text x="52" y="113" font-family="OP" font-weight="900" font-size="106" letter-spacing="-2" fill="#fff">${n}</text><path class=ar d="M826 75h70M868 42l34 33-34 33" fill="none" stroke="#FFC72C" stroke-width="19"/></svg>`));
brk.forEach((n,i)=>n.style.zIndex=3-i);
const bars=el(`<div class=abs><div class=t style="left:60px;top:120px;font-size:128px;letter-spacing:-4px;line-height:.9"><span>STABLE</span><br><span style="color:var(--y)">WEEKLY GROSS</span></div>
<svg width=1080 height=1500><g>${[0,1,2,3,4,5].map(i=>`<g class=bar><rect x="${60+i*164}" y="0" width="140" height="800" rx="16" fill="${i==5?'#FFC72C':'#fff'}"/><text x="${130+i*164}" y="56" text-anchor="middle" font-family="OP" font-weight="900" font-size="38" fill="#006747">WK ${i+1}</text></g>`).join('')}</g></svg></div>`,behind);
const sRight=mk(100,48,880,330,`<span style="font-size:142px;letter-spacing:-5px;line-height:.88;padding-top:22px">THE RIGHT<br><b style="color:var(--y);font-weight:900">PLACE</b></span>`);

// ---------- roadside panel ----------
panel.innerHTML=`<div id=side class=abs style="top:1060px;height:430px;background:#CBE4DA;border-top:10px solid #fff">
<svg width=1080 height=420><circle cx="880" cy="120" r="62" fill="#FFC72C"/><g id=h1></g><g id=h2></g><g id=trk></g><g id=trk2></g></svg></div>
<div id=offer class=abs style="top:850px;height:640px;background:var(--g);border-top:10px solid #fff"></div>`;
const side=panel.querySelector('#side'),offer=panel.querySelector('#offer'),h1=panel.querySelector('#h1'),h2=panel.querySelector('#h2');
const hill=(c,b,a,n)=>{let d=`M0 430`;for(let x=0;x<=n*1080;x+=20)d+=`L${x} ${b-a*Math.sin(x/1080*6.283*2)-a*.5*Math.sin(x/1080*6.283*3+1)}`;return `<path fill="${c}" d="${d}V430Z"/>`};
h1.innerHTML=hill('#8FC4AE',240,34,3);h2.innerHTML=hill('#3E9474',318,24,3);
const T1=panel.querySelector('#trk'),T2=panel.querySelector('#trk2');
T1.innerHTML=`<g class=tl>${trailer('#fff','#006747')}${legs}</g><g class=tc transform="translate(600,0)">${tractor('#006747','#004D36')}</g>`;
T2.innerHTML=`<g class=tl>${trailer('#FFF6DA','#15181A').replace(/<g transform[^]*?<\/text>/,'')}</g><g class=tc transform="translate(600,0)">${tractor('#FFC72C','#15181A')}</g>`;
const OFF=['CONSISTENT FREIGHT','PRO DISPATCH SUPPORT','RELIABLE LOADS','STEADY WORKFLOW'],OT=[26.42,28.46,31.05,32.95];
const OI=[`<path d="M12 32 50 14l38 18v40L50 90 12 72z" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="M12 32l38 18 38-18M50 50v40" fill="none" stroke="#fff" stroke-width="9"/>`,
`<path d="M16 58V48a34 34 0 0 1 68 0v10" fill="none" stroke="#fff" stroke-width="9"/><rect x="8" y="52" width="20" height="30" rx="8" fill="#fff"/><rect x="72" y="52" width="20" height="30" rx="8" fill="#fff"/><path d="M82 82q0 12-24 12" fill="none" stroke="#fff" stroke-width="8"/>`,
`<path d="M50 8 86 22v26q0 30-36 44Q14 78 14 48V22z" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path class=ck d="M32 49l14 14 24-27" fill="none" stroke="#fff" stroke-width="10" pathLength="1" stroke-dasharray="1"/>`,
`<g class=cy style="transform-origin:50px 50px"><path d="M18 50a32 32 0 0 1 55-22M82 50a32 32 0 0 1-55 22" fill="none" stroke="#fff" stroke-width="10"/><path d="M60 34h22V12zM40 66H18v22z" fill="#fff"/></g>`];
const rows=OFF.map((s,i)=>{el(`<div style="position:absolute;left:60px;top:${26+i*147}px;width:960px;height:132px;border-radius:26px;border:5px dashed rgba(255,255,255,.28)"></div>`,offer);
 return el(`<div class=row style="top:${26+i*147}px">${s}<div style="position:absolute;left:14px;top:14px;width:104px;height:104px;border-radius:18px;background:${'var(--g)'}"><svg width=72 height=72 style="left:16px;top:16px" viewBox="0 0 100 100">${OI[i]}</svg></div></div>`,offer)});

// ---------- full-screen scenes ----------
const mkFull=(b)=>el(`<div class=abs style="background:${b}"></div>`,full);
const frame=`<div style="position:absolute;left:26px;top:26px;width:1028px;height:1428px;border:12px solid #fff;border-radius:64px"></div>`;
// merge (top-down highway)
const mg=mkFull('#3E9474');
const topTruck=(c,cab)=>`<g><rect x="-46" y="0" width="92" height="292" rx="8" fill="${c}"/><rect x="-46" y="262" width="92" height="30" fill="#000" opacity=".12"/><rect x="-30" y="-26" width="60" height="28" fill="#2B3033"/><rect x="-46" y="-124" width="92" height="104" rx="16" fill="${cab}"/><path d="M-38-108h76l-8 28h-60z" fill="#17323A"/><rect x="-58" y="-98" width="12" height="18" rx="4" fill="${cab}"/><rect x="46" y="-98" width="12" height="18" rx="4" fill="${cab}"/>${logo(-41,90,98,cab)}</g>`;
mg.innerHTML=`<svg width=1080 height=1920><g id=bush></g><path d="M890 700 1100 1130V1500H890z" fill="#1E2225"/><path d="M899 700 1090 1092" stroke="#fff" stroke-width="9"/><rect x="130" width="770" height="1920" fill="#1E2225"/><rect x="150" width="9" height="1920" fill="#FFC72C"/><rect x="872" width="9" height="700" fill="#fff"/><g id=ld></g>
<g id=tks></g></svg>`;
mg.querySelector('#bush').innerHTML=[...Array(12)].map((_,i)=>`<g><circle cx="${i%2?56:1010}" cy="${i*200}" r="${34+i%3*10}" fill="#2C7A5D"/><circle cx="${i%2?80:980}" cy="${i*200+36}" r="24" fill="#2C7A5D"/></g>`).join('');
mg.querySelector('#ld').innerHTML=[...Array(14)].map((_,i)=>[394,636].map(x=>`<rect x="${x}" y="${i*200-200}" width="9" height="96" fill="#fff"/>`).join('')).join('');
const TK=[[272,1010,null],[515,1080,7.0],[272,560,7.75],[515,620,7.9],[757,560,8.05],[757,1010,8.2]];
const tks=TK.map((k,i)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=i==1?topTruck('#FFC72C','#15181A'):topTruck('#fff','#006747');mg.querySelector('#tks').appendChild(g);return g});
const mgSign=el(`<div class=sign style="left:70px;top:90px;width:940px;height:330px"><div><span style="font-size:138px;line-height:.92;letter-spacing:-4px;padding-top:20px">JOIN OUR<br><b style="font-weight:900;color:var(--y)">GROWING TEAM</b></span></div></div>`,mg);mgSign.querySelector('span').style.fontSize='104px';
// map
const mp=mkFull('var(--g)');mp.innerHTML=frame+`<div class=t style="left:92px;top:150px;font-size:168px;letter-spacing:-6px;line-height:.9"><div id=m1>MAJOR U.S.</div><div id=m2 style="color:var(--y);font-size:134px">BROKERAGES</div></div>
<svg width=1080 height=1480><g id=usa transform="translate(62,650) scale(.985)">${STATES.map(d=>`<path d="${d}" fill="#36A67F" stroke="#006747" stroke-width="2.2"/>`).join('')}<g id=rt></g></g></svg>`;
const st=[...mp.querySelectorAll('#usa>path')].map(p=>{const b=p.getBBox();return[p,b.x+b.width/2]});
const C={LA:[128,358],SEA:[132,62],DEN:[354,268],DAL:[490,424],CHI:[616,226],ATL:[704,378],NY:[862,196],MIA:[812,540]};
const RT=[['LA','DAL'],['DAL','ATL'],['SEA','DEN'],['DEN','CHI'],['CHI','NY'],['ATL','NY'],['DAL','CHI'],['ATL','MIA']];
mp.querySelector('#rt').innerHTML=RT.map(([a,b])=>{const[x,y]=C[a],[u,v]=C[b],L=Math.hypot(u-x,v-y);return `<path class=r d="M${x} ${y}Q${(x+u)/2} ${(y+v)/2-L*.24} ${u} ${v}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`}).join('')+RT.map(()=>`<circle class=mv r="11" fill="#FFC72C"/>`).join('')+Object.values(C).map(c=>`<g class=ct data-x=${c[0]} data-y=${c[1]}><circle r="17" fill="#fff"/><circle r="8" fill="#006747"/></g>`).join('');
const rts=[...mp.querySelectorAll('.r')].map(p=>[p,p.getTotalLength()]),mvs=mp.querySelectorAll('.mv'),cts=mp.querySelectorAll('.ct');
// load board
const lb=mkFull('var(--g)');lb.innerHTML=`<div class=t style="left:60px;top:110px;font-size:226px;letter-spacing:-8px"><div id=l1>DAT</div></div><div class=t id=l2 style="left:66px;top:318px;font-size:122px;letter-spacing:-4px;color:var(--y)">LOAD BOARD</div><div id=lr class=abs style="top:480px;height:1000px"></div>`;
const LD=[['Dallas, TX','Atlanta, GA'],['Chicago, IL','Newark, NJ'],['Memphis, TN','Denver, CO'],['Phoenix, AZ','Dallas, TX'],['Columbus, OH','Miami, FL'],['Seattle, WA','Chicago, IL'],['Kansas City, MO','Laredo, TX']];
const lrs=LD.map((d,i)=>el(`<div style="position:absolute;left:60px;top:${i*150}px;width:960px;height:134px;border-radius:24px;background:#fff;color:#15181A;font-size:46px;letter-spacing:-1px"><div class=t style="left:36px;top:47px">${d[0]}</div><svg width=960 height=134><path d="M446 66h52M482 50l18 16-18 16" fill="none" stroke="#006747" stroke-width="9"/></svg><div class=t style="left:536px;top:47px">${d[1]}</div><div class=bk style="position:absolute;right:22px;top:25px;width:84px;height:84px;border-radius:50%;background:var(--g)"><svg width=84 height=84><path d="M22 43l14 15 27-31" fill="none" stroke="#fff" stroke-width="11"/></svg></div></div>`,lb.querySelector('#lr')));
// odometer
const od=mkFull('var(--g)');od.innerHTML=frame+`<div class=t style="left:0;width:1080px;text-align:center;top:140px;font-size:138px;letter-spacing:-4px;line-height:.92"><div id=o1>CONSISTENT</div><div id=o2 style="color:var(--y);font-size:260px;letter-spacing:-8px">MILES</div></div>
<svg width=1080 height=1480><g transform="translate(540,1010)">${[...Array(25)].map((_,i)=>{const a=(180+i*7.5)/57.2958,r=i%4?350:326;return `<path d="M${r*Math.cos(a)} ${r*Math.sin(a)}L${382*Math.cos(a)} ${382*Math.sin(a)}" stroke="#fff" stroke-width="${i%4?6:13}"/>`}).join('')}<path id=arc d="M-414 0A414 414 0 0 1 414 0" fill="none" stroke="#FFC72C" stroke-width="20" pathLength="1" stroke-dasharray="1"/><g id=nd><path d="M-13 0L-3-300h6L13 0z" fill="#FFC72C"/></g><circle r="34" fill="#fff"/></g></svg>
<div style="position:absolute;left:135px;top:1110px;width:810px;height:210px;background:#15181A;border-radius:28px;border:9px solid #fff;overflow:hidden" id=dg></div>`;
const dg=[0,1,2,3,4,5].map(i=>el(`<div style="position:absolute;left:${12+i*129}px;top:12px;width:122px;height:168px;overflow:hidden;background:${i==5?'#FFC72C':'#F4F7F5'};color:#15181A;border-radius:10px"><div class=rl style="font-size:150px;line-height:168px;text-align:center;padding-top:14px">${[...Array(11)].map((_,k)=>`<div style="height:168px">${k%10}</div>`).join('')}</div></div>`,od.querySelector('#dg')).firstChild);
// end card
const ec=mkFull('var(--g)');ec.innerHTML=`<div style="position:absolute;left:26px;top:26px;width:1028px;height:1868px;border:12px solid #fff;border-radius:64px"></div>
<svg width=1080 height=1920><g id=el style="transform-origin:540px 560px">${logo(330,300,504,'#fff')}</g></svg>
<div class=t id=e1 style="width:1080px;text-align:center;top:880px;font:124px AF">WayGo Logistics</div>
<div class=t id=e2 style="width:1080px;text-align:center;top:1062px;font:700 37px MT;letter-spacing:2px">THE COMPANY WORTH TO WORK WITH</div>
<div id=e3 style="position:absolute;left:130px;top:1210px;width:820px;height:214px;background:var(--y);border-radius:34px;color:#15181A;font-size:104px;white-space:nowrap;letter-spacing:-2px;text-align:center;line-height:214px;padding-top:14px">JOIN THE TEAM</div>`;
const q=(n,s)=>n.querySelector(s);

// ---------- wipes at (source time of full cover) ----------
const toOut=s=>{let o=0;for(const c of CUTS){if(s<c[1])return o+Math.max(0,s-c[0]);o+=c[1]-c[0]}return o};
const WIPES=[[toOut(6.62),.36],[toOut(11.05)+.18,.5],[toOut(15.18),.36],[toOut(34.66),.36],[toOut(42.98),.36]]; // [centre, half-duration]; #2 hides the glitch in the source
const show=(n,b)=>{n.style.display=b?'':'none'};
const between=(t,a,b)=>t>=a&&t<b;

window.DUR=DUR;
window.seek=async function(T){
 const t=toSrc(T),f=Math.min(1320,Math.max(1,Math.floor(Math.min(t,43.6)*30+1e-3)+1)),id=String(f).padStart(4,'0');
 // which scene
 const sMg=between(t,6.62,10.5),sMp=between(t,15.18,18.8),sLb=between(t,22.0,25.02),sOd=between(t,34.65,37.3),sEc=t>=42.98;
 const isFull=sMg||sMp||(sLb&&t>22.35)||sOd||sEc;
 show(spk,!isFull);show(full,sMg||sMp||sLb||sOd||sEc);show(mg,sMg);show(mp,sMp);show(lb,sLb);show(od,sOd);show(ec,sEc);
 show(road,!sEc);show(bug,!isFull&&(between(t,25.02,34.1)));
 // speaker framing: [from,to,scale0,scale1,dy]
 const sh=[[0,3.2,1.0,1.03,0],[3.2,6.7,1.03,1.06,0],[11,13.1,1.2,1.23,-60],[13.1,15.3,1,1.03,0],[18.8,22.4,1,1.02,0],[25,28.42,1.04,1.07,-330],[28.42,30.4,1.2,1.23,-350],[30.7,34.1,1.04,1.08,-340],[37.3,40.1,1.0,1.04,90],[40.1,43.7,1,1.02,0]].find(s=>between(t,s[0],s[1]));
 const greenish=between(t,37.3,40.1);show(greenBg,greenish);show(bg,!greenish);
 if(!isFull&&sh){const k=mix(sh[2],sh[3],(t-sh[0])/(sh[1]-sh[0]));const m=`translateY(${sh[4]}px) scale(${k})`;bg.style.transform=fg.style.transform=m;
  const A=window.ASSETS;bg.src=`${A}/bg/${id}.jpg`;fg.src=`${A}/fg/${id}.webp`;}
 // hook
 show(hey,t<2.1);show(drv,t<2.1);
 {const x=P(t,1.72,.28,IN),a=P(t,.42,.45),b=P(t,.6,.5,BACK);tr(hey,`translate(${mix(-260,0,a)}px,${-x*520}px)`,Math.min(1,a*2));tr(drv,`translateY(${mix(200,0,b)-x*760}px) scale(${mix(.86,1,b)})`,Math.min(1,b*3))}
 hang(sLogo,t,1.88,2.84);hang(sHire,t,3.06,4.12);hang(sCo,t,4.34,6.9);hang(sOw,t,5.86,6.9);hang(sPow,t,13.12,15.4);
 [18.82,19.8,20.86].forEach((a,i)=>{hang(brk[i],t,a,30);show(brk[i],between(t,a,22.4));q(brk[i],'.ar').style.transform=`translateX(${-60*(1-P(t,a+.3,.4,BACK))}px)`;q(brk[i],'.ar').style.opacity=P(t,a+.3,.2)});
 hang(sRight,t,41.3,44);
 show(bars,greenish);if(greenish){const b=bars.querySelectorAll('span');tr(bars.firstChild,'none');b.forEach((s,i)=>{s.style.display='inline-block';const p=P(t,i?38.4:37.6,.45);tr(s,`translateY(${mix(70,0,p)}px)`,p)});
  bars.querySelectorAll('.bar').forEach((g,i)=>{const top=[452,436,444,428,438,420][i],p=P(t,37.32+i*.085,.75,BACK);tr(g,`translateY(${mix(1150,top,p)+Math.sin(t*2.2+i)*4}px)`)})}
 // roadside panel
 const isOffer=between(t,25,34.2);show(offer,isOffer);show(side,!isOffer);
 h1.style.transform=`translateX(${-(T*46%1080)}px)`;h2.style.transform=`translateX(${-(T*150%1080)}px)`;
 const place=(g,x,y,s,roll)=>{g.style.transform=`translate(${x}px,${y}px) scale(${s})`;spin(g,roll)};
 const gy=418,s=.92,bob=Math.sin(T*17)*1.6,roll=T*900;let speed=1;
 T1.querySelector('.legs').style.display='none';const tc=T1.querySelector('.tc');tc.style.transform='translate(600px,0)';show(T2,false);show(T1,true);
 if(t<6.8){place(T1,mix(-1000,60,P(t,.55,1.5))+Math.sin(T*1.3)*12+P(t,5.2,.9,IO)*330+(P(t,5.2,.9,IO)*150),gy+bob,s,roll);
  if(t>5.5){show(T2,true);place(T2,mix(-1500,-470,P(t,5.7,.8)),gy-bob,s,roll)}}
 else if(between(t,11,15.4)){ // hitch: trailer parked, tractor backs in, both leave
  const back=P(t,11.5,2.2,IO),go=P(t,14.25,1.1,IN),jolt=settle(t,13.7,7,5,9),x0=-20+go*1150;
  place(T1,x0-jolt,gy,s,0);tc.style.transform=`translate(${mix(1250,600,back)}px,0)`;T1.querySelectorAll('.tc .sp').forEach(n=>n.style.transform=`rotate(${(mix(650,0,back)+go*1150)/40*57.3}deg)`);T1.querySelectorAll('.tl .sp').forEach(n=>n.style.transform=`rotate(${go*1150/40*57.3}deg)`);
  const L=T1.querySelector('.legs');L.style.display='';L.style.transform=`translateY(${-60*P(t,13.8,.35)}px) scaleY(1)`;L.style.opacity=1-P(t,13.8,.35);
  h1.style.transform=h2.style.transform='translateX(-300px)';speed=0;}
 else if(between(t,18.7,22.5))place(T1,mix(-900,70,P(t,18.8,1.2))+Math.sin(T*1.3)*14,gy+bob,s,roll);
 else if(between(t,37.2,40.2)){place(T1,70+Math.sin(T*1.3)*14,gy+bob,s,roll)}
 else if(t>40){place(T1,mix(70,70,1)+Math.sin(T*1.3)*14,gy+bob,s,roll)}
 // offer rows
 if(isOffer){offer.style.transform=`translateY(${mix(420,0,P(t,25.02,.5))}px)`;rows.forEach((r,i)=>{const p=P(t,OT[i]-.06,.45,BACK),act=i==3||t<OT[i+1]-.06;show(r,t>OT[i]-.08);tr(r,`translateX(${mix(-340,0,p)}px) scale(${mix(.94,1,p)})`,Math.min(1,p*2.5));r.style.background=act?'#FFC72C':'#fff';r.style.color=act?'#15181A':'#006747';
   const ic=r.querySelector('svg'),z=t-OT[i];if(i==0)ic.style.transform=`translateY(${settle(t,OT[0]+.15,-14,1.6,2.6)}px)`;if(i==1)ic.style.transform=`rotate(${settle(t,OT[1]+.15,13,3,2.6)}deg)`;if(i==2)r.querySelector('.ck').style.strokeDashoffset=1-P(t,OT[2]+.25,.4,IO);if(i==3)r.querySelector('.cy').style.transform=`rotate(${mix(-360,0,P(t,OT[3],1.2,IO))}deg)`})}
 // road dashes
 dash.style.transform=`translateX(${-(speed?T*700%240:120)}px)`;
 // merge scene
 if(sMg){const sc=T*620;[...q(mg,'#ld').children].forEach((n,i)=>n.style.transform=`translateY(${sc%200}px)`);q(mg,'#bush').style.transform=`translateY(${sc%400-400}px)`;
  tks.forEach((g,i)=>{const[x,y,a]=TK[i],w=Math.sin(T*1.7+i*1.3)*9;let X=x,Y=y+w,r=0;
   if(i==1){const p=P(t,6.95,1.05,IO);X=mix(1010,x,p);Y=mix(1520,y,p)+w;r=-24*Math.sin(Math.PI*Math.min(1,p*1.02))}
   else if(a){Y=mix(y<900?-500:2000,y,P(t,a-.12,.95))+w}
   g.style.transform=`translate(${X}px,${Y}px) rotate(${r}deg)`});
  const p=P(t,7.0,.5);tr(mgSign,`translateY(${mix(-460,0,p)}px) rotate(${settle(t,7.1,1.4,1.5,3.4)}deg)`)}
 // map
 if(sMp){st.forEach(([p,x])=>{const k=P(t,15.12+x/975*.45,.45);p.style.opacity=k;p.style.transform=`translateY(${mix(46,0,k)}px)`});
  let p=P(t,16.55,.45);tr(q(mp,'#m1'),`translateY(${mix(90,0,p)}px)`,p);p=P(t,17.3,.45);tr(q(mp,'#m2'),`translateY(${mix(90,0,p)}px)`,p);
  cts.forEach((c,i)=>{const k=P(t,15.55+i*.05,.35,BACK);c.style.transform=`translate(${c.dataset.x}px,${c.dataset.y}px) scale(${k})`});
  rts.forEach(([r,L],i)=>{const a=15.8+i*.12,k=P(t,a,.7,IO);r.style.strokeDasharray=L;r.style.strokeDashoffset=L*(1-k);r.style.opacity=k>0?1:0;const m=((t-a-.6)/1.5+10)%1,pt=r.getPointAtLength(L*IO(m));mvs[i].style.opacity=t>a+.6?1:0;mvs[i].setAttribute('cx',pt.x);mvs[i].setAttribute('cy',pt.y)})}
 // load board
 if(sLb){lb.style.transform=`translateY(${mix(1480,0,P(t,22.0,.45))}px)`;let p=P(t,23.6,.45);tr(q(lb,'#l1'),`translateY(${mix(110,0,p)}px)`,p);p=P(t,24.22,.4);tr(q(lb,'#l2'),`translateY(${mix(70,0,p)}px)`,p);
  const up=P(t,23.1,1.5,IO)*0;lrs.forEach((r,i)=>{const p=P(t,22.18+i*.07,.5);tr(r,`translateY(${mix(260,0,p)-up}px)`,p);const k=P(t,23.0+i*.27,.3,BACK);r.querySelector('.bk').style.transform=`scale(${k})`})}
 // odometer
 if(sOd){let p=P(t,35.72,.45);tr(q(od,'#o1'),`translateY(${mix(90,0,p)}px)`,p);p=P(t,36.38,.45,BACK);tr(q(od,'#o2'),`translateY(${mix(110,0,p)}px) scale(${mix(.85,1,p)})`,Math.min(1,p*2));
  const k=P(t,34.7,1.7,IO);q(od,'#nd').style.transform=`rotate(${mix(-90,48,k)+(k>.98?Math.sin(t*15)*1.1:0)}deg)`;q(od,'#arc').style.strokeDashoffset=1-k*.766;
  const v=84200+P(t,34.6,3.2,bez(.3,.1,.4,1))*3150;dg.forEach((r,i)=>{const u=10**(5-i),raw=v/u;let d=Math.floor(raw)%10,fr=i==5?raw%1:Math.max(0,((v%u)/u-1+1/(u/1))*u);if(i<5)fr=Math.min(1,Math.max(0,fr));r.style.transform=`translateY(${-(d+fr)*168}px)`})}
 // end card
 if(sEc){let p=P(t,43.0,.6,BACK);tr(q(ec,'#el'),`rotate(${mix(-120,0,P(t,42.95,.9))}deg) scale(${mix(.5,1,p)})`);p=P(t,43.15,.45);tr(q(ec,'#e1'),`translateY(${mix(70,0,p)}px)`,p);p=P(t,43.3,.45);tr(q(ec,'#e2'),`translateY(${mix(50,0,p)}px)`,p);p=P(t,43.42,.45,BACK);tr(q(ec,'#e3'),`translateY(${mix(120,0,p)}px) scale(${mix(.8,1,p)*(1+.018*Math.sin(Math.max(0,t-43.9)*7))})`,Math.min(1,p*2))}
 // wipe truck
 {const w=WIPES.find(w=>Math.abs(T-w[0])<w[1]);show(wipe,w!==undefined);if(w!==undefined){const u=(T-w[0])/w[1]/2+.5;wp.style.transform=`translateX(${mix(400,4100,Math.min(1,Math.max(0,u)))}px)`}}
 // captions
 let gs=[],g;WORDS.forEach(w=>{if(w.nl||!g)gs.push(g=[]);g.push(w)});
 let gi=-1;gs.forEach((g,i)=>{if(t>=g[0].s-.04)gi=i});const G=gs[gi];const end=G&&(gs[gi+1]?Math.min(gs[gi+1][0].s-.04,G[G.length-1].s+1.2):42.98);
 show(cap,!!G&&t<Math.min(end,sEc?0:99)&&!(t>10.0&&t<11));
 if(G){const key=gi;if(cap.dataset.k!=key){cap.dataset.k=key;cap.innerHTML=G.map(w=>`<span style="color:${w.k?'var(--y)':'#fff'}">${w.w}</span>`).join('');cap.style.fontSize='92px';show(cap,true);let W=[...cap.children].reduce((a,c)=>a+c.offsetWidth+22,-22);if(W>930)cap.style.fontSize=92*930/W+'px'}
  [...cap.children].forEach((c,i)=>{const p=P(t,G[i].s-.05,.22,BACK);tr(c,`translateY(${mix(34,0,p)}px) scale(${mix(.8,1,p)})`,Math.min(1,p*2))})}
 if(!isFull)await Promise.all([bg,fg].map(i=>i.decode().catch(e=>{throw Error('img '+i.src)})));
};
