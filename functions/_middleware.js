// Writes the per-language canonical, <html lang/dir>, title and description into the raw HTML,
// so Google sees /?lang=xx as its own page before any JavaScript runs.
// Also sends every other address of the site (old pages.dev, www) to fluent-route.com.
// Only runs on the routes in _routes.json (/ and the /xx language paths).
const SITE = 'https://fluent-route.com';
const RTL = new Set(['ar', 'ur', 'fa']);
const T = {
  ar: ['تعلم اللغة الإنجليزية من الصفر إلى الطلاقة مجانًا', 'تعلم اللغة الإنجليزية من الصفر إلى الطلاقة مجانًا: اختبار تحديد مستوى، تدريب على التحدث بالميكروفون، إملاء، تدريب السمع، خطة يومية وخطة طلاقة 12 أسبوعًا.'],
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
  ["h1", "تحدّث الإنجليزية <em>من دون ترجمة</em>", "Speak English <em>without translating</em>"],
  ["p", "فلونت روت مسار مجاني من A1 إلى الطلاقة: اختبار دقيق يحدد مستواك، ثم تتدرب كل يوم على التحدث بالميكروفون والإملاء والسمع مع شخصيات ناطقة.", "A free route from A1 to fluent: an accurate test finds your level, then every day you practice speaking with the mic, dictation and listening with talking characters."],
  ["h2", "كل ما تحتاج إليه لتتحدث", "Everything you need to speak"],
  ["p", "ليست مجرد دروس. يعتمد كل جزء على طريقة أثبتت الأبحاث فعاليتها.", "More than lessons. Every part uses a method backed by research."],
  ["h3", "اختبار مستوى دقيق", "An accurate level test"],
  ["p", "ستة أجزاء تتكيّف مع إجاباتك، وتعطيك درجة لكل مهارة.", "Six adaptive parts with a score for every skill."],
  ["h3", "تحدّث بالميكروفون", "Speak with the mic"],
  ["p", "انطق الجملة واعرف أي الكلمات كانت مفهومة.", "Say a sentence and see which words were understood."],
  ["h3", "إملاء", "Dictation"],
  ["p", "استمع واكتب. درّب أذنك على التقاط كل كلمة.", "Hear it, type it, catch every word."],
  ["h3", "درّب أذنك", "Train your ear"],
  ["p", "ship أم sheep؟ أصوات يسهل الخلط بينها.", "ship or sheep? Sounds that are easy to mix up."],
  ["h2", "سبع محطات من الصفر إلى الطلاقة", "Seven stops from zero to fluent"],
  ["p", "لكل محطة هدف وقائمة مهام، مع بودكاست ومسلسلات وكتب تناسب مستواك.", "Each stop has a goal, a checklist and podcasts, series and books at your level."],
  ["li", "تفهم وتقول جملًا بسيطة عن نفسك وعمّا حولك.", "Understand and say simple sentences about yourself and what is around you.", "A1"],
  ["li", "تتحدث عن يومك وعمّا حدث أمس وعن خططك.", "Talk about your day, what happened yesterday and your plans.", "A2"],
  ["li", "تجري محادثة عادية وتتابع مسلسلًا بترجمة إنجليزية.", "Hold a normal conversation and follow a series with English subtitles.", "B1"],
  ["li", "تتحدث براحة في المواضيع اليومية، وتبدأ التفكير بالإنجليزية.", "Speak comfortably about everyday topics and start thinking in English.", "B2"],
  ["li", "تفهم أي فيلم أو بودكاست أصلي، وتعبّر عن آراء معقدة.", "Understand any native film or podcast and express complex opinions.", "C1"],
  ["li", "دقة وأسلوب: تختار الكلمة المناسبة وتفهم المزاح والتلميح.", "Precision and style: the right word, the joke and the hint.", "C2"],
  ["li", "النطق والإيقاع والكلام المتصل والعامية، حتى تأتيك الإنجليزية تلقائيًا.", "Sound, rhythm, connected speech and slang, until English just comes out.", "Native"],
  ["h2", "كيف يعمل", "How it works"],
  ["p", "ثلاث خطوات، ثم نحو ساعة كل يوم.", "Three steps, then about an hour a day."],
  ["strong", "أجرِ الاختبار", "Take the test"],
  ["span", "نحو ٣٠ دقيقة لتعرف مستواك الحقيقي.", "About 30 minutes to find your real level."],
  ["strong", "اتبع الروتين اليومي", "Follow the daily routine"],
  ["span", "مهام صغيرة: كلمات واستماع وتحدث وفيديو وقراءة.", "Small tasks: words, listening, speaking, video and reading."],
  ["strong", "انتقل إلى المحطة التالية", "Move to the next stop"],
  ["span", "أكمل قائمة مهام المرحلة لتنتقل إلى ما بعدها.", "Complete a stage checklist to move on."],
  ["h2", "ابدأ من مستواك الحقيقي", "Start at your real level"],
  ["p", "سجّل الدخول بحساب Google لتحفظ تقدمك على الهاتف والكمبيوتر.", "Sign in with Google to keep your progress on phone and laptop."],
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
