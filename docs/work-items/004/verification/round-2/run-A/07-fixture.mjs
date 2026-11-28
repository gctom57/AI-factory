// Step 7: view fixture files through CDP; record article HTML, img/script elements, dialogs, console, exceptions, links.
// usage: node 07-fixture.mjs <base> <path>...
import { writeFileSync } from 'node:fs';
import { launch } from './cdplib.mjs';
const [, , base, ...paths] = process.argv;
const b = await launch();
try {
  for (const p of paths) {
    b.events.length = 0;
    await b.load(base + p);
    await new Promise((r) => setTimeout(r, 1500)); // extra time for any onerror / script to fire
    const x = await b.evaluate(`(() => { const a = document.querySelector('article.markdown-body');
      return { url: location.pathname, articleFound: !!a, articleHTML: a ? a.innerHTML : null, articleText: a ? a.innerText : null,
        articleImg: a ? a.querySelectorAll('img').length : null, articleScript: a ? a.querySelectorAll('script').length : null,
        pageImg: document.querySelectorAll('img').length, pageScript: [...document.querySelectorAll('script')].map((s) => s.src || ('inline:' + s.textContent.slice(0, 60))),
        links: a ? [...a.querySelectorAll('a')].map((l) => ({ text: l.textContent, href: l.getAttribute('href'), target: l.getAttribute('target'), rel: l.getAttribute('rel') })) : [],
        listItems: a ? [...a.querySelectorAll('li')].map((li) => ({ text: li.textContent, hasLink: !!li.querySelector('a'), html: li.innerHTML })) : [] }; })()`);
    const name = '07-dom-' + p.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-') + '.html';
    writeFileSync(name, await b.evaluate('document.documentElement.outerHTML'));
    console.log(`\n== ${base}${p} (DOM saved: ${name})`);
    console.log(JSON.stringify(x, null, 2));
    console.log('events (dialogs, console, exceptions, log entries, requests):');
    for (const e of b.events) console.log('  ' + e);
    if (!b.events.some((e) => /^(DIALOG|CONSOLE|EXCEPTION|LOG)/.test(e))) console.log('  (no DIALOG, CONSOLE, EXCEPTION or LOG event)');
  }
} finally { await b.close(); }
