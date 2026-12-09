// machine-translates strings.json into each language; tags and {n} slots are protected and checked
const fs=require('fs');const {exact,pat}=require('./strings.json');
const LANGS=process.argv.slice(3),OUT=process.argv[2],all=[...exact,...pat];
const prot=s=>{const keep=[];const t=s.replace(/\n/g,' ').replace(/<[^>]+>|&[a-z#0-9]+;|\{\d+\}/g,m=>{keep.push(m);return '⟦'+(keep.length-1)+'⟧'});return {t,keep}};
const unprot=(t,keep)=>{let ok=true;const r=t.replace(/[⟦\[]\s*(\d+)\s*[⟧\]]/g,(m,i)=>keep[+i]!==undefined?keep[+i]:(ok=false,m));
  return ok&&keep.every(k=>r.includes(k))?r:null};
async function gt(text,tl){for(let a=0;a<4;a++){try{
  const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&dt=t&tl='+tl,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'q='+encodeURIComponent(text)});
  if(!r.ok)throw r.status;const j=await r.json();return j[0].map(x=>x[0]).join('')}catch(e){await new Promise(z=>setTimeout(z,1500*(a+1)))}}throw 'fail '+tl}
(async()=>{for(const tl of LANGS){const file=OUT+'/'+tl+'.json';if(fs.existsSync(file)){console.log(tl,'exists');continue}
  const P=all.map(prot),res={};let batch=[],len=0,bad=0;
  const flush=async()=>{if(!batch.length)return;const out=(await gt(batch.map(i=>P[i].t).join('\n'),tl)).split('\n');
    if(out.length!==batch.length){for(const i of batch){const u=unprot((await gt(P[i].t,tl)).trim(),P[i].keep);if(u)res[all[i]]=u;else bad++}}
    else batch.forEach((i,k)=>{const u=unprot(out[k].trim(),P[i].keep);if(u)res[all[i]]=u;else bad++});batch=[];len=0};
  for(let i=0;i<all.length;i++){if(len+P[i].t.length>3500)await flush();batch.push(i);len+=P[i].t.length+1}await flush();
  fs.writeFileSync(file,JSON.stringify(res));console.log(tl,Object.keys(res).length+'/'+all.length,'bad',bad)}})();
