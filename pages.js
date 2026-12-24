// privacy + contact pages: Arabic or English (from ?lang=, /ar/ links or the app's saved language), and the contact form
(()=>{
  const saved=(()=>{try{return JSON.parse(localStorage.getItem('fr-lang'))}catch(e){return null}})();
  const q=new URLSearchParams(location.search).get('lang');
  const show=l=>{document.querySelectorAll('[data-lang]').forEach(e=>e.hidden=e.dataset.lang!==l);
    document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';
    const F={'/':['Home','الرئيسية'],'/level-test/':['Level test','اختبار المستوى'],'/privacy/':['Privacy','الخصوصية'],'/contact/':['Contact','تواصل معنا']};
    document.querySelectorAll('footer a').forEach(a=>{const f=F[a.getAttribute('href')];if(f)a.textContent=f[l==='ar'?1:0]});
    document.querySelectorAll('[data-l]').forEach(a=>a.toggleAttribute('aria-current',a.dataset.l===l))};
  show(q==='ar'||q==='en'?q:saved==='ar'?'ar':'en');
  document.addEventListener('click',e=>{const a=e.target.closest('[data-l]');if(a){e.preventDefault();show(a.dataset.l)}});

  // contact: each message becomes a doc in Firestore "messages" (rules allow create only, with size limits; nobody can read them from the site)
  for(const f of document.querySelectorAll('form[data-contact]')){
    f.addEventListener('submit',async e=>{
      e.preventDefault();const out=f.querySelector('.msg'),b=f.querySelector('button'),v=n=>f.elements[n].value.trim(),t=k=>f.dataset[k];
      if(v('website')){out.className='msg ok';out.textContent=t('ok');f.reset();return} // honeypot: bots fill the hidden field
      if(!v('msg')||!/^\S+@\S+\.\S+$/.test(v('email'))){out.className='msg err';out.textContent=t('bad');return}
      b.disabled=true;out.textContent='';
      try{
        const r=await fetch('https://firestore.googleapis.com/v1/projects/fluent-route-ed587/databases/(default)/documents/messages?key=AIzaSyBd_zM8rg6D9x0gtQHk44AQc5uW1kxlBR4',{method:'POST',headers:{'content-type':'application/json'},
          body:JSON.stringify({fields:{name:{stringValue:v('name').slice(0,100)},email:{stringValue:v('email').slice(0,200)},msg:{stringValue:v('msg').slice(0,2000)},lang:{stringValue:document.documentElement.lang}}})});
        if(!r.ok)throw new Error(r.status);
        out.className='msg ok';out.textContent=t('ok');f.reset();
      }catch(err){out.className='msg err';out.textContent=t('fail')}
      b.disabled=false;
    });
  }
})();
