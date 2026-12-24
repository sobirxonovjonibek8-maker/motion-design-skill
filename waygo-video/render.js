// node render.js <assetsDir> <outDir> [comma-separated output times for stills]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const [A,O,ST]=process.argv.slice(2);fs.mkdirSync(O,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});
const open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));
 await p.goto('file://'+path.resolve(__dirname,'index.html'));await p.evaluate(a=>{window.ASSETS='file://'+a;return Promise.all(['900 20px OP','700 20px OP','20px AF','700 20px MT'].map(f=>document.fonts.load(f)))},A);return p};
const p0=await open(),D=await p0.evaluate(()=>DUR),N=Math.round(D*30);
const fr=ST?ST.split(',').map(x=>Math.round(x*30)):[...Array(N).keys()];let i=0;console.log('dur',D,'frames',fr.length);
await Promise.all([0,1,2,3].map(async k=>{const p=k?await open():p0;while(i<fr.length){const f=fr[i++];await p.evaluate(t=>seek(t),f/30);await p.screenshot({path:`${O}/${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:94})}}));
await b.close()})();
