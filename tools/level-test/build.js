// builds /level-test/ in all 17 site languages + their sitemap lines. Run from the site folder: node tools/level-test/build.js
const fs=require('fs');
const LV=['A1','A2','B1','B2','C1','C2'];
const NAMES={en:'English',ar:'العربية',es:'Español',fr:'Français',pt:'Português',de:'Deutsch',it:'Italiano',tr:'Türkçe',ru:'Русский',hi:'हिन्दी',id:'Bahasa Indonesia','zh-CN':'简体中文',ja:'日本語',ko:'한국어',ur:'اردو',fa:'فارسی',vi:'Tiếng Việt'};
// intro of the three practice questions
const PICK={en:'Tap an answer and Bobo tells you why. These three are for practice and do not appear in the test.',ar:'اختر إجابة وسيخبرك Bobo بالسبب. هذه الأسئلة للتدريب ولا تظهر في الاختبار.',es:'Toca una respuesta y Bobo te explica por qué. Estas tres son para practicar y no aparecen en el test.',fr:'Touchez une réponse et Bobo vous explique pourquoi. Ces trois questions servent d\'entraînement et ne sont pas dans le test.',pt:'Toque em uma resposta e o Bobo explica o motivo. Estas três são para praticar e não aparecem no teste.',de:'Tippe auf eine Antwort und Bobo erklärt sie dir. Diese drei sind zum Üben und kommen im Test nicht vor.',it:'Tocca una risposta e Bobo ti spiega perché. Queste tre servono per esercitarsi e non compaiono nel test.',tr:'Bir yanıta dokunun, Bobo nedenini açıklasın. Bu üç soru alıştırma içindir ve testte çıkmaz.',ru:'Нажмите на ответ, и Bobo объяснит почему. Эти вопросы для тренировки, в тесте их нет.',hi:'जवाब पर टैप करें, Bobo वजह बताएगा। ये तीनों अभ्यास के लिए हैं और टेस्ट में नहीं आते।',id:'Ketuk satu jawaban dan Bobo menjelaskan alasannya. Ketiga soal ini untuk latihan dan tidak muncul di tes.','zh-CN':'点一个答案，Bobo 会告诉你原因。这三题仅供练习，不会出现在测试中。',ja:'答えをタップすると、Bobo が理由を説明します。この3問は練習用で、テストには出ません。',ko:'답을 누르면 Bobo가 이유를 알려 줍니다. 이 세 문제는 연습용이며 테스트에는 나오지 않습니다.',ur:'جواب پر ٹیپ کریں، Bobo وجہ بتائے گا۔ یہ تینوں مشق کے لیے ہیں اور ٹیسٹ میں نہیں آتے۔',fa:'روی یک پاسخ بزنید تا Bobo دلیلش را بگوید. این سه پرسش برای تمرین‌اند و در آزمون نمی‌آیند.',vi:'Chạm vào một đáp án, Bobo sẽ giải thích lý do. Ba câu này để luyện tập và không có trong bài kiểm tra.'};
const EXAMPLE={"en":"Example result","ar":"مثال على النتيجة","es":"Ejemplo de resultado","fr":"Exemple de résultat","pt":"Exemplo de resultado","de":"Beispielergebnis","it":"Esempio di risultato","tr":"Örnek sonuç","ru":"Пример результата","hi":"नतीजे का उदाहरण","id":"Contoh hasil","zh-CN":"结果示例","ja":"結果の例","ko":"결과 예시","ur":"نتیجے کی مثال","fa":"نمونه نتیجه","vi":"Kết quả mẫu"};
const P={...require('./lang0.js')};
for(const [l,t] of Object.entries({...require('./lang1.js'),...require('./lang2.js')}))
  P[l]={...t,dir:['ur','fa'].includes(l)?'rtl':'ltr',path:l+'/',app:'/?lang='+l+'#test',q:P.en.q.map((q,i)=>[...q.slice(0,4),t.why[i]])};
const url=l=>'https://fluent-route.com/level-test/'+P[l].path;
const alts=(tag,end)=>Object.keys(NAMES).map(l=>`<${tag} rel="alternate" hreflang="${l}" href="${url(l)}"${end}`).concat(`<${tag} rel="alternate" hreflang="x-default" href="${url('en')}"${end}`);
const sm=fs.readFileSync('sitemap.xml','utf8').split('\n').filter(x=>!x.includes('<loc>https://fluent-route.com/level-test/')),at=sm.findIndex(x=>x.includes('/privacy/</loc>'));
sm.splice(at,0,...Object.keys(NAMES).map(l=>`  <url><loc>${url(l)}</loc><lastmod>2026-12-23</lastmod>${alts('xhtml:link','/>').join('')}</url>`));fs.writeFileSync('sitemap.xml',sm.join('\n'));

const BOBO=fs.readFileSync('tools/level-test/bobo.svg','utf8');
// hero route: six stops, one curve between each pair (Bobo walks them one by one)
const S=[[84,478],[292,452],[474,372],[300,292],[112,214],[336,116]];
const seg=i=>{const p=j=>S[Math.max(0,Math.min(5,j))],[a,b,c,d]=[p(i-1),p(i),p(i+1),p(i+2)],k=.24,f=n=>n.toFixed(1);
  return `M${b} C${f(b[0]+(c[0]-a[0])*k)},${f(b[1]+(c[1]-a[1])*k)} ${f(c[0]-(d[0]-b[0])*k)},${f(c[1]-(d[1]-b[1])*k)} ${c}`};
const route=`<svg class="map" viewBox="0 0 560 530" aria-hidden="true">
    ${[0,1,2,3,4].map(i=>`<path class="bed" d="${seg(i)}"/>`).join('')}${[0,1,2,3,4].map(i=>`<path class="seg" pathLength="1" d="${seg(i)}"/>`).join('')}
    ${S.map(([x,y],i)=>`<g class="stop" transform="translate(${x} ${y})"><g><circle r="31"/><text y="7">${LV[i]}</text></g></g>`).join('')}
    <g id="walker" transform="translate(${S[0][0]} ${S[0][1]-24})"><g class="hopper"><svg class="bobo" x="-78" y="-161" width="156" height="169" viewBox="0 0 120 130">${BOBO.replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg></g></g>
  </svg>`;
const wave=n=>`<span class="wave">${Array.from({length:n},(_,i)=>`<i style="--i:${i};--h:${30+Math.round(65*Math.abs(Math.sin(i*1.9)))}%"></i>`).join('')}</span>`;
const words=t=>t.split(' ').map((w,i)=>`<span style="--i:${i}">${w}</span>`).join(' ');
// small moving pieces of the real test, one per part (own sentences, none from the test bank)
const DEMO=[
  `<div class="d-word"><b>curious</b></div><div class="d-yn"><i class="n"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></i><i class="y"><svg viewBox="0 0 24 24"><path d="M5 13l5 5L19 7"/></svg></i></div>`,
  `<p class="d-line">We took the <span class="nb">tr<u class="blank" data-type="ain"></u></span> to the <span class="nb">ci<u class="blank" data-type="ty"></u>.</span></p>`,
  `<p class="d-line">She has lived here <u class="gap" data-fill="since"></u> 2019.</p><div class="d-opts"><i>for</i><i class="r">since</i><i>from</i></div>`,
  `<div class="d-talk"><span>E</span>${wave(16)}</div><div class="d-talk b"><span>J</span>${wave(16)}</div>`,
  `<div class="d-ear">${wave(26)}</div><p class="d-line"><u data-type="Could you open the window?"></u></p>`,
  `<div class="d-mic"><svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></div><p class="d-line say">${words('The train leaves at nine.')}</p>`];
const SCORE=[78,62,70,54,58,46]; // example bars in the result panel
for(const l in P){const p=P[l],hl=l==='en'?'/':'/?lang='+l,q=l==='ar'?'?lang=ar':'';
const li=a=>a.map(x=>`<li data-r>${x}</li>`).join('\n      '),cta=`<a class="go" href="${p.app}"><span>${p.go}</span></a>`;
const html=`<!doctype html>
<html lang="${l}" dir="${p.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
<link rel="canonical" href="${url(l)}">
${alts('link','>').join('\n')}
<meta property="og:site_name" content="Fluent Route">
<meta property="og:type" content="website">
<meta property="og:url" content="${url(l)}">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.desc}">
<meta property="og:image" content="https://fluent-route.com/og.png?v=2">
<meta name="theme-color" content="#0F1430">
<link rel="icon" href="/logo.svg" type="image/svg+xml">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5864830488091070" crossorigin="anonymous"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@800&family=Readex+Pro:wght@400;600;700&display=swap">
<link rel="stylesheet" href="/level-test.css">
<script defer src="/level-test.js"></script>
</head>
<body>
<header class="top wrap">
  <a class="brand" href="${hl}" dir="ltr"><img src="/logo.svg" alt=""><b>Fluent <span>Route</span></b></a>
  <details class="pick"><summary>${NAMES[l]}</summary><nav>${Object.keys(NAMES).map(x=>`<a href="/level-test/${P[x].path}" lang="${x}"${x===l?' aria-current="page"':''}>${NAMES[x]}</a>`).join('')}</nav></details>
</header>
<main>
<section class="hero wrap">
  <div>
    <h1>${p.h}</h1>
    <p class="lead">${p.lead}</p>
    ${cta}
    <p class="note">${p.note}</p>
  </div>
  ${route}
</section>
<section class="parts wrap">
  <div class="head"><h2 data-r>${p.six}</h2><p data-r>${p.sixP}</p></div>
  <div class="trail">
    <svg class="line" aria-hidden="true"><path class="bed"/><path class="ink"/></svg><div class="rider" data-bobo aria-hidden="true"></div>
    ${p.parts.map(([a,b],i)=>`<article><div class="txt" data-r><h3>${a}</h3><p>${b}</p></div><div class="demo" data-r data-demo dir="ltr" lang="en" aria-hidden="true" data-ui>${DEMO[i]}</div></article>`).join('\n    ')}
  </div>
</section>
<section class="levels"><div class="wrap">
  <div class="head"><h2 data-r>${p.lv}</h2><p data-r>${p.lvP}</p></div>
  <dl>
    ${p.can.map((c,i)=>`<div style="--i:${i}" data-r><dt dir="ltr">${LV[i]}</dt><dd>${c}</dd></div>`).join('\n    ')}
  </dl>
</div></section>
<section class="quiz wrap">
  <div class="head"><h2 data-r>${p.smp}</h2><p data-r>${PICK[l]}</p><div class="judge" data-bobo aria-hidden="true"></div></div>
  <div class="qs">
    ${p.q.map(([v,s,o,a,w])=>`<div class="q" data-r><p dir="ltr" lang="en" class="ask"><b>${v}</b><span>${s.replace('___','<u class="gap"></u>')}</span></p><div class="opts" dir="ltr" lang="en">${o.split(' / ').map(x=>`<button type="button"${x===a?' data-ok':''}>${x}</button>`).join('')}</div><p class="why" role="status">${p.ans}: <b dir="ltr" lang="en">${a}</b>. ${w}</p></div>`).join('\n    ')}
  </div>
</section>
<section class="result wrap">
  <div class="sheet" data-r data-ui ><p class="eg">${EXAMPLE[l]}</p><strong dir="ltr">B2</strong><ul>${p.parts.map(([a],i)=>`<li><span>${a}</span><i style="--w:${SCORE[i]}%;--i:${i}"></i></li>`).join('')}</ul></div>
  <div>
    <h2 data-r>${p.res}</h2>
    <ul class="gets">
      ${li(p.resL)}
    </ul>
    <h2 data-r class="tip">${p.tip}</h2>
    <ul class="gets">
      ${li(p.tipL)}
    </ul>
  </div>
</section>
<section class="faq wrap">
  <h2 data-r>${p.faq}</h2>
  <div>
    ${p.f.map(([a,b],i)=>`<details data-r${i?'':' open'}><summary>${a}</summary><p>${b}</p></details>`).join('\n    ')}
  </div>
</section>
<section class="end"><div class="wrap"><div class="cheer" data-bobo aria-hidden="true"></div><h2 data-r>${p.end}</h2>${cta}</div></section>
</main>
<footer class="wrap"><span>© 2026 Fluent Route</span><a href="${hl}">${p.foot[0]}</a><a href="/privacy/${q}">${p.foot[2]}</a><a href="/contact/${q}">${p.foot[3]}</a></footer>
</body>
</html>
`;fs.mkdirSync('level-test/'+p.path,{recursive:true});fs.writeFileSync(`level-test/${p.path}index.html`,html)}
