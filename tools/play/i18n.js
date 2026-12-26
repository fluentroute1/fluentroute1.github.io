// node tools/play/i18n.js : translates the text of the games in play/ into the other 15 languages (play/i18n/<lang>.json, keyed by the English text). Only new text is sent. on/in go out as on top of/inside: many languages have one word for both.
const fs=require('fs'),R=__dirname+'/../../',K=new Set();
for(const g of ['bobo','liar']){const h=fs.readFileSync(R+`play/${g}/index.html`,'utf8');
  for(const m of h.slice(h.lastIndexOf('<script>')).matchAll(/'([^'\n]*[\u0600-\u06ff][^'\n]*)'\)?,(?:'([^'\n]+)'|"([^"\n]+)")/g))K.add(m[2]||m[3]);
  if(g==='bobo')for(const v of Object.values(JSON.parse(h.match(/<script>const A=(.*?);<\/script>/s)[1])))K.add(v.t)}
K.add('Listen well. Does the story fit the clue?');
async function gt(q,tl){for(let a=0;a<4;a++){try{const r=await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&dt=t&tl=${tl}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'q='+encodeURIComponent(q)});if(!r.ok)throw r.status;return (await r.json())[0].map(x=>x[0]).join('')}catch(e){await new Promise(z=>setTimeout(z,1200*(a+1)))}}throw Error('fail '+tl)}
Promise.all(['es','fr','pt','de','it','tr','ru','hi','id','zh-CN','ja','ko','ur','fa','vi'].map(async tl=>{const f=R+`play/i18n/${tl}.json`,old=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{},d={},miss=[];for(const k of K)old[k]?d[k]=old[k]:miss.push(k);let bad=[];
  for(let i=0;i<miss.length;i+=50){const b=miss.slice(i,i+50),out=(await gt(b.map(k=>k.replace(/ is on (the|my) /,' is on top of $1 ').replace(/ is in (the|my) /,' is inside $1 ')).join('\n'),tl)).split('\n');if(out.length!==b.length)throw Error(tl+' lines '+out.length);
    b.forEach((k,j)=>{const t=out[j].trim();(k.match(/\{\d\}/g)||[]).every(s=>t.includes(s))&&t?d[k]=t:bad.push(k)})}
  fs.writeFileSync(f,JSON.stringify(d));return tl+(bad.length?' BAD '+bad:'')})).then(r=>console.log(K.size,r.join(', ')));
