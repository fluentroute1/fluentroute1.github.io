// adds single strings to every i18n/<lang>.json: node tools/i18n/add.js items.json  -> [[key, text to translate, sl?], ...]
const fs=require('fs'),D=__dirname+'/../../i18n/',items=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
async function gt(q,sl,tl){for(let a=0;a<4;a++){try{const r=await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&dt=t&tl=${tl}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'q='+encodeURIComponent(q)});if(!r.ok)throw r.status;return (await r.json())[0].map(x=>x[0]).join('')}catch(e){await new Promise(z=>setTimeout(z,1200*(a+1)))}}throw Error('fail '+tl)}
Promise.all(fs.readdirSync(D).filter(f=>f.endsWith('.json')).map(async f=>{const tl=f.slice(0,-5),d=JSON.parse(fs.readFileSync(D+f,'utf8'));let bad=0;
  for(let i=0;i<items.length;i+=60){const b=items.slice(i,i+60),out=(await gt(b.map(x=>x[1]).join('\n'),'en',tl)).split('\n');if(out.length!==b.length)throw Error(tl+' lines '+out.length);
    b.forEach(([k,src],j)=>{const t=out[j].trim();if((src.match(/\{\d\}/g)||[]).every(s=>t.includes(s))&&t)d[k]=t;else bad++})}
  fs.writeFileSync(D+f,JSON.stringify(d));return tl+' bad '+bad})).then(r=>console.log(r.join(', ')));
