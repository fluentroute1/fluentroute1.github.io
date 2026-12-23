// Writes the per-language canonical, <html lang/dir>, title and description into the raw HTML,
// so Google sees /?lang=xx as its own page before any JavaScript runs.
// Also sends every other address of the site (old pages.dev, www) to fluent-route.com.
// Only runs on the routes in _routes.json (/ and the /xx language paths).
const SITE = 'https://fluent-route.com';
const RTL = new Set(['ar', 'ur', 'fa']);
const T = {
  ar: ['تعلم الإنجليزي من الصفر إلى الطلاقة مجانًا', 'تعلم الإنجليزي من الصفر إلى الطلاقة مجانًا: اختبار تحديد مستوى، تدريب على التحدث بالميكروفون، إملاء، تدريب السمع، خطة يومية وخطة طلاقة 12 أسبوعًا.'],
  en: ['Learn English from zero to fluent', 'Learn English free from A1 to fluent speaking: a placement test, speaking practice with your mic, dictation, ear training, a daily plan and a 12-week fluency plan.'],
  es: ['Aprende inglés desde cero hasta avanzado', 'Aprende inglés gratis desde A1 hasta hablar con fluidez: prueba de nivel, práctica oral con el micrófono, dictado, entrenamiento auditivo, plan diario y plan de fluidez de 12 semanas.'],
  fr: ["Apprendre l'anglais de zéro jusqu'à l'aisance", "Apprenez l'anglais gratuitement du niveau A1 jusqu'à l'aisance à l'oral : test de niveau, pratique orale au micro, dictée, entraînement de l'oreille, plan quotidien et plan de 12 semaines."],
  pt: ['Aprenda inglês do zero ao avançado', 'Aprenda inglês grátis do A1 até a fluência: teste de nível, prática de fala com o microfone, ditado, treino auditivo, plano diário e plano de fluência de 12 semanas.'],
  de: ['Englisch lernen von Null bis fließend', 'Lerne kostenlos Englisch von A1 bis zum fließenden Sprechen: Einstufungstest, Sprechübungen mit dem Mikrofon, Diktat, Hörtraining, Tagesplan und 12-Wochen-Plan.'],
  it: ["Impara l'inglese da zero a fluente", "Impara l'inglese gratis dal livello A1 fino a parlare fluentemente: test di livello, pratica orale con il microfono, dettato, allenamento dell'ascolto, piano giornaliero e piano di 12 settimane."],
  tr: ['Sıfırdan akıcı İngilizce öğren', "A1'den akıcı konuşmaya kadar ücretsiz İngilizce öğrenin: seviye testi, mikrofonla konuşma pratiği, dikte, dinleme eğitimi, günlük plan ve 12 haftalık akıcılık planı."],
  ru: ['Выучите английский с нуля до беглой речи', 'Учите английский бесплатно от A1 до беглой речи: тест на уровень, разговорная практика с микрофоном, диктант, тренировка слуха, план на день и план на 12 недель.'],
  hi: ['शून्य से धाराप्रवाह तक अंग्रेजी सीखें', 'A1 से धाराप्रवाह बोलने तक मुफ़्त में अंग्रेज़ी सीखें: लेवल टेस्ट, माइक से बोलने का अभ्यास, डिक्टेशन, सुनने का अभ्यास, रोज़ की योजना और 12 हफ़्ते की योजना।'],
  id: ['Belajar Bahasa Inggris dari nol sampai fasih', 'Belajar bahasa Inggris gratis dari A1 sampai lancar berbicara: tes penempatan, latihan bicara dengan mikrofon, dikte, latihan mendengar, rencana harian, dan rencana 12 minggu.'],
  'zh-CN': ['零基础学英语，从入门到流利', '免费学英语，从 A1 到流利口语：分级测试、麦克风口语练习、听写、听力训练、每日计划和 12 周流利计划。'],
  ja: ['英語をゼロから流暢に話せるまで学ぶ', 'A1 から流暢に話せるまで無料で英語を学習：レベルテスト、マイクを使ったスピーキング練習、ディクテーション、リスニング練習、毎日のプラン、12 週間プラン。'],
  ko: ['영어 배우기: 왕초보부터 유창하게', 'A1부터 유창한 말하기까지 무료로 영어 배우기: 레벨 테스트, 마이크 말하기 연습, 받아쓰기, 듣기 훈련, 하루 계획과 12주 유창성 계획.'],
  ur: ['زیرو سے فلوئنٹ تک انگلش سیکھیں', 'A1 سے روانی سے بولنے تک مفت انگریزی سیکھیں: لیول ٹیسٹ، مائیک کے ساتھ بولنے کی مشق، ڈکٹیشن، سننے کی تربیت، روزانہ کا منصوبہ اور 12 ہفتوں کا منصوبہ۔'],
  fa: ['آموزش رایگان زبان انگلیسی از صفر تا مکالمه روان', 'انگلیسی را رایگان از سطح A1 تا صحبت روان یاد بگیرید: آزمون تعیین سطح، تمرین صحبت با میکروفون، دیکته، تمرین شنیداری، برنامه روزانه و برنامه ۱۲ هفته‌ای.'],
  vi: ['Học tiếng Anh từ con số 0 đến thành thạo', 'Học tiếng Anh miễn phí từ A1 đến nói lưu loát: bài kiểm tra trình độ, luyện nói bằng micro, chính tả, luyện nghe, kế hoạch hằng ngày và kế hoạch 12 tuần.'],
};

// the site name in the letters people search with; same list as LOCAL_NAME in index.html
const LOCAL_NAME = {ar:'فلونت روت', ur:'فلوئنٹ روٹ', fa:'فلوئنت روت', ru:'Флюэнт Роут', hi:'फ्लूएंट रूट', 'zh-CN':'流利之路', ja:'フルーエントルート', ko:'플루언트 루트'};

// The landing text of renderHome() in index.html: [tag, Arabic, English, level]. The other languages come from i18n/<lang>.json by the English text
const LANDING = [
  ["h1", "اتكلم إنجليزي <em>من غير ما تترجم</em>", "Speak English <em>without translating</em>"],
  ["p", "فلونت روت مسار مجاني من A1 للطلاقة: اختبار دقيق يحدد مستواك، وبعدين كل يوم كلام بالمايك وإملاء وتدريب ودن مع شخصيات بتتكلم.", "A free route from A1 to fluent: a precise test finds your level, then every day you speak with the mic, take dictation and train your ear with talking characters."],
  ["h2", "كل اللي محتاجه عشان تتكلم", "Everything you need to speak"],
  ["p", "مش دروس وخلاص. كل جزء متصمم على طريقة البحث العلمي أثبتت إنها بتفرق.", "Not just lessons. Each part follows a method research shows works."],
  ["h3", "اختبار مستوى دقيق", "A precise level test"],
  ["p", "٦ أجزاء بتتكيّف على إجاباتك، وتطلعلك مستواك في كل مهارة.", "Six adaptive parts with a score for every skill."],
  ["h3", "اتكلم بالمايك", "Speak with the mic"],
  ["p", "قول الجملة وشوف كل كلمة اتفهمت ولا لأ.", "Say it and see which words came through."],
  ["h3", "إملاء", "Dictation"],
  ["p", "اسمع واكتب. بيدرّب ودنك تمسك كل كلمة.", "Hear it, type it, catch every word."],
  ["h3", "درّب ودنك", "Train your ear"],
  ["p", "ship ولا sheep؟ الأصوات اللي سهل تتلخبط.", "ship or sheep? Sounds that are easy to mix up."],
  ["h2", "سبع محطات من الصفر للطلاقة", "Seven stops from zero to fluent"],
  ["p", "كل محطة ليها هدف وحاجات تعلّم عليها، ومعاها بودكاست ومسلسلات وكتب على قد مستواك.", "Each stop has a goal, a checklist and podcasts, series and books at your level."],
  ["li", "تفهم وتقول جمل بسيطة عن نفسك وعن الحاجات اللي حواليك.", "Understand and say simple sentences about yourself and what is around you.", "A1"],
  ["li", "تتكلم عن يومك وعن اللي حصل امبارح وعن خططك.", "Talk about your day, what happened yesterday and your plans.", "A2"],
  ["li", "تمسك محادثة عادية وتفهم مسلسل بترجمة إنجليزي. من هنا ممنوع الترجمة العربي.", "Hold a normal conversation and follow a series with English subtitles.", "B1"],
  ["li", "تتكلم براحة في أي موضوع يومي، وتبدأ تفكر بالإنجليزي.", "Speak comfortably about everyday topics and start thinking in English.", "B2"],
  ["li", "تفهم أي فيلم أو بودكاست أصلي، وتعبّر عن آراء معقدة.", "Understand any native film or podcast and express complex opinions.", "C1"],
  ["li", "دقة وأسلوب: تختار الكلمة الصح وتفهم الهزار والتلميح.", "Precision and style: the right word, the joke and the hint.", "C2"],
  ["li", "النطق والإيقاع والكلام المتوصل والعامية، لحد ما الإنجليزي يطلع لوحده.", "Sound, rhythm, connected speech and slang, until English just comes out.", "Native"],
  ["h2", "ازاي بتمشي", "How it works"],
  ["p", "٣ خطوات، وبعدها ساعة كل يوم.", "Three steps, then about an hour a day."],
  ["strong", "اعمل الاختبار", "Take the test"],
  ["span", "حوالي ٣٠ دقيقة، وتعرف مستواك الحقيقي.", "About 30 minutes to find your real level."],
  ["strong", "اتبع روتين اليوم", "Follow the daily routine"],
  ["span", "مهام صغيرة: كلمات واستماع وكلام وفيديو وقراية.", "Small tasks: words, listening, speaking, video and reading."],
  ["strong", "اطلع المحطة الجاية", "Move up a stop"],
  ["span", "لما تخلص حاجات المرحلة بتنتقل للي بعدها.", "Finish a stage checklist and you move on."],
  ["h2", "ابدأ من مستواك الحقيقي", "Start at your real level"],
  ["p", "سجّل بجوجل عشان تقدمك يتحفظ على الموبايل واللابتوب.", "Sign in with Google to keep your progress on phone and laptop."],
];
const dicts = {}; // kept between requests
async function landing(lang, env, url) {
  if (lang !== 'ar' && lang !== 'en' && !dicts[lang]) {
    const r = await env.ASSETS.fetch(new URL(`/i18n/${lang}.json`, url));
    if (!r.ok) return null;
    dicts[lang] = await r.json();
  }
  const t = (ar, en) => lang === 'ar' ? ar : lang === 'en' ? en : dicts[lang][en] || en;
  const body = LANDING.map(([tag, ar, en, lv]) => tag === 'li' ? `<p><strong>${lv}</strong> ${t(ar, en)}</p>` : `<${tag === 'strong' ? 'h3' : tag === 'span' ? 'p' : tag}>${t(ar, en)}</${tag === 'strong' ? 'h3' : tag === 'span' ? 'p' : tag}>`).join('\n');
  return `<p>Fluent Route${LOCAL_NAME[lang] ? ' · ' + LOCAL_NAME[lang] : ''}</p>\n${body}\n<p><a href="/level-test/${lang === 'en' ? '' : lang + '/'}">${t('اختبار المستوى', 'Level test')}</a></p>`;
}

const set = (attr, val) => ({ element: e => e.setAttribute(attr, val) });

export async function onRequest({ request, next, env }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();
  const url = new URL(request.url);
  // The Android app (WebView, "; wv)") may only stay on pages.dev, and Google re-checks the old Search Console property there
  const stay = /; wv\)|Google-Site-Verification/i.test(request.headers.get('user-agent') || '');
  if (url.host !== 'fluent-route.com' && !/^(localhost|127\.)/.test(url.host) && !stay)
    return Response.redirect(SITE + url.pathname + url.search, 301);
  const seg = url.pathname.split('/')[1];
  const lang = url.pathname === '/' ? url.searchParams.get('lang') : seg;
  // /ar/, /fr/ ... serve the same app as /
  const res = url.pathname === '/' || !T[seg] ? await next() : await env.ASSETS.fetch(new URL('/', url));
  if (!(res.headers.get('content-type') || '').includes('text/html') || (seg && !T[seg])) return res;
  const text = await landing(T[lang] ? lang : 'en', env, url).catch(() => null); // no dictionary: the page still opens, with its own static text
  const withText = new HTMLRewriter().on('.lp-static', { element: e => { if (text) e.setInnerContent(text, { html: true }); } });
  if (!T[lang]) return withText.transform(res);
  const local = LOCAL_NAME[lang];
  const title = T[lang][0];
  const desc = (local ? `${local} (Fluent Route): ` : '') + T[lang][1];
  const self = `${SITE}/?lang=${lang}`;
  const name = 'Fluent Route' + (local ? ' ' + local : '');
  return withText
    .on('html', { element: e => { e.setAttribute('lang', lang); e.setAttribute('dir', RTL.has(lang) ? 'rtl' : 'ltr'); } })
    .on('title', { element: e => e.setInnerContent(`${title} | ${name}`) })
    .on('link[rel="canonical"]', set('href', self))
    .on('meta[name="description"]', set('content', desc))
    .on('meta[property="og:url"]', set('content', self))
    .on('meta[property="og:title"]', set('content', `${title} | ${name}`))
    .on('meta[property="og:description"]', set('content', desc))
    .transform(res);
}
