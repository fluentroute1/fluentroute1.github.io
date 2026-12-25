// node tools/voices.js index.html none audio/v [dry|-] [uk] : one mp3 per unique [speaker,line]; British = edge-tts, American = each friend's own mix in ../voice-lab
const fs=require('fs'),path=require('path'),[,,html,,outDir]=process.argv;
const BS=String.fromCharCode(92);const h=fs.readFileSync(html,'utf8');
const grab=n=>{const i=h.indexOf('const '+n+'=');if(i<0)throw n;let j=h.indexOf(n==='IE_LISTEN'?'{':'[',i),d=0,q=null;
  for(let k=j;;k++){const c=h[k];if(q){if(c===BS)k++;else if(c===q)q=null;continue}if(c==='"'||c==="'"||c==='`')q=c;else if('[{'.includes(c))d++;else if(']}'.includes(c)&&!--d)return eval('('+h.slice(j,k+1)+')')}};
const all=[];const walk=x=>{if(Array.isArray(x)){if(x.length===2&&/^(Emma|Jack|Sara|Leo|Bobo)$/.test(x[0])&&typeof x[1]==='string')all.push(x);else x.forEach(walk)}else if(x&&typeof x==='object')Object.values(x).forEach(walk)};
['DIALOGS','IE_LISTEN'].forEach(n=>walk(grab(n)));
// the placement test speaks LISTEN with Emma/Jack/Sara/Leo in turn (same as mono in index.html)
grab('LISTEN').forEach((x,j)=>all.push([['Emma','Jack','Sara','Leo'][j%4],x[1]]));
// Practice > Repeat: Bobo says every sentence
grab('SENTS').flat().forEach(t=>all.push(['Bobo',t]));
// same hash as elKey() in index.html
const hash=s=>{let x=2166136261;for(const c of s){x^=c.charCodeAt(0);x=Math.imul(x,16777619)>>>0}return x.toString(36)};
const uk=process.argv[6]==='uk',pre=uk?'uk':'';
// British clips: Microsoft neural voices through edge-tts (free)
const EDGE={Emma:'en-GB-LibbyNeural',Sara:'en-GB-SoniaNeural',Jack:'en-GB-RyanNeural',Leo:'en-GB-ThomasNeural',Bobo:'en-GB-RyanNeural'};
const edge=(who,text,f)=>require('child_process').execFileSync('python',['-m','edge_tts','--voice',EDGE[who],'--text',text,'--write-media',f],{stdio:'ignore'});
const uniq=[...new Map(all.map(l=>[pre+hash(l[0]+'|'+l[1]),l])).entries()];
console.log(uniq.length,'lines',uniq.reduce((a,[,l])=>a+l[1].length,0),'chars');
if(process.argv[5]==='dry')process.exit();let nE=0;
fs.mkdirSync(outDir,{recursive:true});
(async()=>{for(const [k,[who,text]] of uniq){const f=path.join(outDir,k+'.mp3');if(fs.existsSync(f))continue;
  if(!uk){console.log(who+' has a voice of their own: record it with ../voice-lab ('+k+')');continue}
  edge(who,text,f);nE++;process.stdout.write('e')}
 console.log(' edge',nE)})();
