// Writes the per-language canonical, <html lang/dir>, title and description into the raw HTML,
// so Google sees /?lang=xx as its own page before any JavaScript runs.
// Also sends every other address of the site (old pages.dev, www) to fluent-route.com.
// Only runs on the routes in _routes.json (/ and the /xx language paths).
const SITE = 'https://fluent-route.com';
const RTL = new Set(['ar', 'ur', 'fa']);
const T = {
  ar: ['تعلم الإنجليزية مجانًا من الصفر حتى الطلاقة', 'تعلّم الإنجليزية مجانًا من المستوى A1 حتى الطلاقة: اختبار تحديد مستوى، تدريب على التحدث بالميكروفون، إملاء، تدريب السمع، خطة يومية وخطة طلاقة 12 أسبوعًا.'],
  en: ['Learn English from zero to fluent', 'Learn English free from A1 to fluent speaking: a placement test, speaking practice with your mic, dictation, ear training, a daily plan and a 12-week fluency plan.'],
  es: ['Aprende inglés desde cero hasta avanzado', 'Aprende inglés gratis desde A1 hasta hablar con fluidez: prueba de nivel, práctica oral con el micrófono, dictado, entrenamiento auditivo, plan diario y plan de fluidez de 12 semanas.'],
  fr: ["Apprendre l'anglais de zéro à courant", "Apprenez l'anglais gratuitement du niveau A1 jusqu'à l'aisance à l'oral : test de niveau, pratique orale au micro, dictée, entraînement de l'oreille, plan quotidien et plan de 12 semaines."],
  pt: ['Aprenda inglês do zero ao avançado', 'Aprenda inglês grátis do A1 até a fluência: teste de nível, prática de fala com o microfone, ditado, treino auditivo, plano diário e plano de fluência de 12 semanas.'],
  de: ['Englisch lernen von Null bis fließend', 'Lerne kostenlos Englisch von A1 bis zum fließenden Sprechen: Einstufungstest, Sprechübungen mit dem Mikrofon, Diktat, Hörtraining, Tagesplan und 12-Wochen-Plan.'],
  it: ["Impara l'inglese da zero a fluente", "Impara l'inglese gratis dal livello A1 fino a parlare fluentemente: test di livello, pratica orale con il microfono, dettato, allenamento dell'ascolto, piano giornaliero e piano di 12 settimane."],
  tr: ['Sıfırdan akıcı İngilizce öğren', "A1'den akıcı konuşmaya kadar ücretsiz İngilizce öğrenin: seviye testi, mikrofonla konuşma pratiği, dikte, dinleme eğitimi, günlük plan ve 12 haftalık akıcılık planı."],
  ru: ['Выучите английский с нуля до беглой речи', 'Учите английский бесплатно от A1 до беглой речи: тест на уровень, разговорная практика с микрофоном, диктант, тренировка слуха, план на день и план на 12 недель.'],
  hi: ['शून्य से धाराप्रवाह तक अंग्रेजी सीखें', 'A1 से धाराप्रवाह बोलने तक मुफ़्त में अंग्रेज़ी सीखें: लेवल टेस्ट, माइक से बोलने का अभ्यास, डिक्टेशन, सुनने का अभ्यास, रोज़ की योजना और 12 हफ़्ते की योजना।'],
  id: ['Belajar Bahasa Inggris dari nol sampai fasih', 'Belajar bahasa Inggris gratis dari A1 sampai lancar berbicara: tes penempatan, latihan bicara dengan mikrofon, dikte, latihan mendengar, rencana harian, dan rencana 12 minggu.'],
  'zh-CN': ['从零到流利的英语学习', '免费学英语，从 A1 到流利口语：分级测试、麦克风口语练习、听写、听力训练、每日计划和 12 周流利计划。'],
  ja: ['ゼロから流暢まで英語を学ぶ', 'A1 から流暢に話せるまで無料で英語を学習：レベルテスト、マイクを使ったスピーキング練習、ディクテーション、リスニング練習、毎日のプラン、12 週間プラン。'],
  ko: ['영어로 배우기: 기초부터 유창까지', 'A1부터 유창한 말하기까지 무료로 영어 배우기: 레벨 테스트, 마이크 말하기 연습, 받아쓰기, 듣기 훈련, 하루 계획과 12주 유창성 계획.'],
  ur: ['زیرو سے فلوئنٹ تک انگلش سیکھیں', 'A1 سے روانی سے بولنے تک مفت انگریزی سیکھیں: لیول ٹیسٹ، مائیک کے ساتھ بولنے کی مشق، ڈکٹیشن، سننے کی تربیت، روزانہ کا منصوبہ اور 12 ہفتوں کا منصوبہ۔'],
  fa: ['آموزش رایگان زبان انگلیسی از صفر تا مکالمه روان', 'انگلیسی را رایگان از سطح A1 تا صحبت روان یاد بگیرید: آزمون تعیین سطح، تمرین صحبت با میکروفون، دیکته، تمرین شنیداری، برنامه روزانه و برنامه ۱۲ هفته‌ای.'],
  vi: ['Học tiếng Anh từ con số 0 đến thành thạo', 'Học tiếng Anh miễn phí từ A1 đến nói lưu loát: bài kiểm tra trình độ, luyện nói bằng micro, chính tả, luyện nghe, kế hoạch hằng ngày và kế hoạch 12 tuần.'],
};

// the site name in the letters people search with; same list as LOCAL_NAME in index.html
const LOCAL_NAME = {ar:'فلونت روت', ur:'فلوئنٹ روٹ', fa:'فلوئنت روت', ru:'Флюент Роут', hi:'फ्लूएंट रूट', 'zh-CN':'流利之路', ja:'フルーエントルート', ko:'플루언트 루트'};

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
  if (!T[lang] || (seg && !T[seg]) || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  const local = LOCAL_NAME[lang];
  const title = T[lang][0];
  const desc = (local ? `${local} (Fluent Route): ` : '') + T[lang][1];
  const self = `${SITE}/?lang=${lang}`;
  const name = 'Fluent Route' + (local ? ' ' + local : '');
  return new HTMLRewriter()
    .on('html', { element: e => { e.setAttribute('lang', lang); e.setAttribute('dir', RTL.has(lang) ? 'rtl' : 'ltr'); } })
    .on('title', { element: e => e.setInnerContent(`${title} | ${name}`) })
    .on('link[rel="canonical"]', set('href', self))
    .on('meta[name="description"]', set('content', desc))
    .on('meta[property="og:url"]', set('content', self))
    .on('meta[property="og:title"]', set('content', `${title} | ${name}`))
    .on('meta[property="og:description"]', set('content', desc))
    .transform(res);
}
