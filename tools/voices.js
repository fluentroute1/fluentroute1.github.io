// reads the dialogue arrays from index.html, makes one mp3 per unique [speaker,line] with ElevenLabs
const fs=require('fs'),path=require('path'),[,,html,keyFile,outDir]=process.argv;
const BS=String.fromCharCode(92);const h=fs.readFileSync(html,'utf8'),key=fs.existsSync(keyFile)?fs.readFileSync(keyFile,'utf8').trim():'';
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
// free fallback with no monthly limit: Microsoft neural voices through edge-tts
const EDGE=uk?{Emma:'en-GB-LibbyNeural',Sara:'en-GB-SoniaNeural',Jack:'en-GB-RyanNeural',Leo:'en-GB-ThomasNeural',Bobo:'en-GB-RyanNeural'}:{Emma:'en-US-EmmaNeural',Sara:'en-US-AvaNeural',Jack:'en-US-BrianNeural',Leo:'en-US-AndrewNeural',Bobo:'en-US-AndrewNeural'};
const edge=(who,text,f)=>require('child_process').execFileSync('python',['-m','edge_tts','--voice',EDGE[who],'--text',text,'--write-media',f],{stdio:'ignore'});
let useEdge=uk;
const VOICE={Emma:'cgSgspJ2msm6clMCkdW9',Sara:'EXAVITQu4vr4xnSDxMaL',Jack:'bIHbv24MWmeRgasZH58o',Leo:'iP95p4xoKVk53GoZ742B',Bobo:'TX3LPaxmHKxFdv7VOQHJ'};
const uniq=[...new Map(all.map(l=>[pre+hash(l[0]+'|'+l[1]),l])).entries()];
console.log(uniq.length,'lines',uniq.reduce((a,[,l])=>a+l[1].length,0),'chars');
if(process.argv[5]==='dry')process.exit();let nE=0,nX=0;
fs.mkdirSync(outDir,{recursive:true});
(async()=>{for(const [k,[who,text]] of uniq){const f=path.join(outDir,k+'.mp3');if(fs.existsSync(f))continue;
  if(who==='Bobo'&&!uk){console.log('Bobo speaks with his own voice: record it with ../voice-lab/bobo_site.py ('+k+')');continue}
  if(!useEdge){const r=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+VOICE[who]+'?output_format=mp3_44100_64',{method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},
    body:JSON.stringify({text,model_id:'eleven_multilingual_v2',voice_settings:{stability:.45,similarity_boost:.8,style:who==='Bobo'?.45:.2}})});
   if(r.ok){fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));nX++;process.stdout.write('x');continue}
   console.log('ElevenLabs stopped ('+r.status+' '+(await r.text()).slice(0,120)+'), switching to edge-tts');useEdge=true}
  edge(who,text,f);nE++;process.stdout.write('e')}
 console.log(' elevenlabs',nX,'edge',nE)})();
