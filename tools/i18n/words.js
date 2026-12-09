// word meanings: Arabic meaning + English word as context -> target language, stored as "w|word"
const fs=require('fs'),D=require('./deck.json');
async function gt(text,tl){for(let a=0;a<4;a++){try{const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&dt=t&tl='+tl,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'q='+encodeURIComponent(text)});if(!r.ok)throw r.status;const j=await r.json();return j[0].map(x=>x[0]).join('')}catch(e){await new Promise(z=>setTimeout(z,1500*(a+1)))}}throw 'fail'}
(async()=>{for(const tl of process.argv.slice(2)){const f='out/'+tl+'.json',d=JSON.parse(fs.readFileSync(f,'utf8'));if(d['w|be']){console.log(tl,'done');continue}let n=0;
  for(let i=0;i<D.length;i+=150){const b=D.slice(i,i+150),out=(await gt(b.map(x=>x[1].replace(/\n/g,' ')).join('\n'),tl)).split('\n');
    if(out.length===b.length)b.forEach((x,k)=>{if(out[k].trim()){d['w|'+x[0]]=out[k].trim();n++}})}
  fs.writeFileSync(f,JSON.stringify(d));console.log(tl,n+'/'+D.length)}})();
