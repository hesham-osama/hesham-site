const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', headless:'new',
    args:['--no-sandbox','--disable-dev-shm-usage','--font-render-hinting=none','--hide-scrollbars']});
  const p = await b.newPage();
  await p.setViewport({width:1240,height:1000,deviceScaleFactor:2});
  const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('http://localhost:8099/index.html',{waitUntil:'networkidle0'});
  await p.evaluate(()=>document.fonts.ready);
  await new Promise(r=>setTimeout(r,800));
  const info = await p.evaluate(()=>({
    h: document.body.scrollHeight,
    name: document.querySelector('h1.name').textContent,
    cards: document.querySelectorAll('#services .card').length,
    works: document.querySelectorAll('#portfolio .work').length,
    wa: document.querySelector('[data-cms="wa-link"]').href,
    mail: document.querySelector('[data-cms="mail-link"]').href,
    price5: document.querySelector('#services .card:nth-child(5) .price').textContent,
    title: document.title
  }));
  console.log(JSON.stringify(info), 'errors:', errs.join(' | '));
  await p.screenshot({path:'/downloads/hesham-cms/check.png', fullPage:true});
  await b.close();
})();
