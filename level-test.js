// level test page: Bobo walks the route in the hero and rides the line beside the six parts; small demos run only while on screen
(()=>{
  const D=document,$=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)],root=D.documentElement;
  root.classList.add('js');
  // one drawing of Bobo in the page, copied where he appears again
  $$('[data-bobo]').forEach(h=>{const b=$('.bobo').cloneNode(true);['x','y','width','height'].forEach(a=>b.removeAttribute(a));b.style.cssText='width:100%;height:100%;display:block';h.append(b)});

  const h1=$('h1');h1.innerHTML=h1.textContent.split(' ').map((w,i)=>`<span class="w" style="--i:${i}">${w}</span>`).join(' ');
  const io=new IntersectionObserver(es=>{let n=0;es.forEach(e=>{if(!e.isIntersecting)return;e.target.style.setProperty('--d',(n++*.08)+'s');e.target.classList.add('in');io.unobserve(e.target)})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  // the stairs slide in from outside their own box, so watch the list, not the steps
  $$('[data-r]').forEach(e=>e.closest('.levels dl')||io.observe(e));
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){$$('div',e.target).forEach((d,i)=>setTimeout(()=>d.classList.add('in'),innerWidth>860?0:i*110));o.disconnect()}}),{threshold:.08}).observe($('.levels dl'));

  function confetti(el,n=46){const r=el.getBoundingClientRect(),c=['#FFD84A','#4F6CFF','#2FBF85','#fff','#FF8FA3'];
    for(let i=0;i<n;i++){const b=D.createElement('i');b.className='bit';b.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/3}px;background:${c[i%5]}`;D.body.append(b);
      const x=(Math.random()-.5)*420,y=-120-Math.random()*200;
      b.animate([{transform:'none'},{transform:`translate(${x*.7}px,${y}px) rotate(${x}deg)`,offset:.35,easing:'ease-in'},{transform:`translate(${x}px,${y+520}px) rotate(${x*4}deg)`,opacity:0}],{duration:1500+Math.random()*700,easing:'ease-out'}).onfinish=()=>b.remove()}}

  // hero walk
  const map=$('.map'),walker=$('#walker'),hop=$('.hopper'),segs=$$('.map .seg'),stops=$$('.stop'),wb=$('.bobo',map);
  stops.forEach((s,i)=>s.style.setProperty('--n',i));
  const wait=ms=>new Promise(r=>setTimeout(r,ms));let seen=true;
  new IntersectionObserver(([e])=>{seen=e.isIntersecting}).observe(map);
  const put=(s,t,lift=0)=>{const p=s.getPointAtLength(s.getTotalLength()*t);walker.setAttribute('transform',`translate(${p.x} ${p.y-24-lift})`)};
  const run=(ms,f)=>new Promise(r=>{let t0;const k=t=>{t0??=t;const x=Math.min(1,(t-t0)/ms);f(x<.5?2*x*x:1-2*(1-x)**2);x<1?requestAnimationFrame(k):r()};requestAnimationFrame(k)});
  const land=()=>{hop.classList.remove('land');void hop.getBoundingClientRect();hop.classList.add('land')};
  (async()=>{
    await wait(1100);
    for(;;){
      stops[0].classList.add('on');land();await wait(700);
      for(let i=0;i<5;i++){
        while(!seen)await wait(300);
        segs[i].style.opacity=1;
        await run(850,t=>{segs[i].style.strokeDashoffset=1-t;put(segs[i],t,Math.abs(Math.sin(t*Math.PI*2))*34)});
        stops[i+1].classList.add('on');land();await wait(i===4?100:480);
      }
      wb.classList.add('happy');if(seen)confetti(stops[5]);await wait(3400);wb.classList.remove('happy');
      for(let i=4;i>=0;i--){stops[i+1].classList.remove('on');await run(260,t=>{segs[i].style.strokeDashoffset=t;put(segs[i],1-t)});segs[i].style.opacity=0}
      stops[0].classList.remove('on');await wait(300);
    }
  })();
  // Bobo looks at the pointer
  addEventListener('pointermove',e=>$$('.bobo').forEach(b=>{const r=b.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height*.38,d=Math.hypot(x,y)||1,k=Math.min(4,d/40);b.style.setProperty('--lx',x/d*k+'px');b.style.setProperty('--ly',y/d*k+'px')}),{passive:true});

  // the route beside the six parts, drawn as the page scrolls
  const trail=$('.trail'),line=$('.line'),bed=$('.bed',line),ink=$('.ink',line),rider=$('.rider');let len=0,box;
  function lay(){
    box=trail.getBoundingClientRect();const w=box.width,phone=innerWidth<=860,rtl=root.dir==='rtl',cx=phone?(rtl?w-16:16):w/2,a=phone?9:58;
    const ys=[0,...$$('article',trail).map(x=>x.offsetTop+x.offsetHeight/2),box.height];
    const mh=Math.max(...ys.map((y,i)=>i?y-ys[i-1]:0));let d=`M${cx} 0`;for(let i=1;i<ys.length;i++){const s=i%2?1:-1,y0=ys[i-1],h=ys[i]-y0,b=cx+a*s*1.35*h/mh;d+=` C${b} ${y0+h*.33} ${b} ${y0+h*.67} ${cx} ${ys[i]}`}
    bed.setAttribute('d',d);ink.setAttribute('d',d);len=ink.getTotalLength();ink.style.strokeDasharray=len;ride();
  }
  let last=0;
  function ride(){
    const r=trail.getBoundingClientRect(),t=Math.max(0,Math.min(1,(innerHeight*.58-r.top)/r.height)),p=ink.getPointAtLength(len*t);
    ink.style.strokeDashoffset=len*(1-t);const v=Math.max(-14,Math.min(14,(scrollY-last)*.5));last=scrollY;
    rider.style.transform=`translate(${p.x}px,${p.y}px) rotate(${v}deg)`;
  }
  let tick=0;addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;ride()})},{passive:true});
  new ResizeObserver(lay).observe(trail);

  // demos
  const WORDS=[['curious',1],['plosk',0],['bridge',1],['drimble',0]];
  const PLAY=[
    async(d,on)=>{for(let i=0;on();i=(i+1)%4){const c=$('.d-word',d);$('b',c).textContent=WORDS[i][0];c.classList.remove('swap');void c.offsetWidth;c.classList.add('swap');await wait(1100);const b=$(WORDS[i][1]?'.y':'.n',d);b.classList.add('hit');await wait(700);b.classList.remove('hit');await wait(200)}},
    type,
    async(d,on)=>{const g=$('.gap',d),o=$$('.d-opts i',d);while(on()){g.textContent='';g.classList.remove('full');await wait(1300);o[1].classList.add('hit');await wait(350);g.textContent=g.dataset.fill;g.classList.add('full');await wait(2300);o[1].classList.remove('hit')}},
    null,type,null];
  async function type(d,on){const us=$$('u',d);while(on()){us.forEach(u=>u.textContent='');for(const u of us){u.classList.add('typing');await wait(500);for(const c of u.dataset.type){u.textContent+=c;await wait(75+Math.random()*60)}await wait(250);u.classList.remove('typing')}await wait(2200)}}
  $$('[data-demo]').forEach((d,i)=>{let on=false,busy=false;
    new IntersectionObserver(async([e])=>{on=e.isIntersecting;d.classList.toggle('run',on);if(on&&!busy&&PLAY[i]){busy=true;await PLAY[i](d,()=>on);busy=false}},{threshold:.2}).observe(d)});

  // practice questions
  const judge=$('.judge .bobo');let tm;
  $$('.q').forEach(q=>$('.opts',q).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    const ok='ok' in b.dataset;$$('button',q).forEach(x=>{x.disabled=true;if('ok' in x.dataset)x.classList.add('right')});if(!ok)b.classList.add('wrong');
    const g=$('.gap',q);g.textContent=$('[data-ok]',q).textContent;g.classList.add('full');q.classList.add('done');
    judge.classList.remove('happy','sad');void judge.getBoundingClientRect();judge.classList.add(ok?'happy':'sad');clearTimeout(tm);tm=setTimeout(()=>judge.classList.remove('happy','sad'),2200);if(ok)confetti(b,26)}));

  new IntersectionObserver(([e],o)=>{if(e.isIntersecting){$('.cheer .bobo').classList.add('happy');confetti($('.cheer'));o.disconnect()}},{threshold:.5}).observe($('.end'));
  D.addEventListener('click',e=>{const p=$('.pick');if(!p.contains(e.target))p.open=false});
})();
