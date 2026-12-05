// Visite filmée du vrai site (mobile + ordinateur). Usage : node outils/presentation.cjs (serveur sur :8765)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = path.resolve(__dirname, '../presentation');
const BASE = 'http://127.0.0.1:8765/site/';
const pause = (p, ms) => p.waitForTimeout(ms);

// Pastille qui montre chaque « toucher » / clic
const TOUCHE = `(() => { const s = document.createElement('style'); s.textContent = '.tap{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(18,114,198,.35);border:3px solid #1272C6;pointer-events:none;z-index:99999;animation:tap .7s ease-out forwards}@keyframes tap{from{transform:scale(.4);opacity:1}to{transform:scale(1.4);opacity:0}}';
  document.documentElement.appendChild(s);
  document.addEventListener('pointerdown', e => { const d = document.createElement('div'); d.className = 'tap'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 800); }, true); })()`;

async function defiler(p, cible, duree = 2200) {
  await p.evaluate(async ([cible, duree]) => {
    const y0 = scrollY, y1 = typeof cible === 'number' ? cible : document.querySelector(cible).getBoundingClientRect().top + scrollY - 90;
    const t0 = performance.now();
    await new Promise(r => { const f = t => { const k = Math.min(1, (t - t0) / duree); const e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, y0 + (y1 - y0) * e); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
  }, [cible, duree]);
}
async function toucher(p, sel) { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await pause(p, 400); await l.click(); }

async function visite(nom, viewport, mobile) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, locale: 'fr-FR',
    recordVideo: { dir: OUT, size: mobile ? { width: 780, height: 1688 } : { width: 1440, height: 900 } } });
  await ctx.addInitScript(TOUCHE);
  // Pas de vrai appel / itinéraire pendant le film
  await ctx.route(/^tel:/, r => r.abort());
  const p = await ctx.newPage();
  await p.goto(BASE + 'index.html'); await pause(p, 3200);                     // accueil, bulles
  await defiler(p, '#formations'); await pause(p, 2600);                     // voiture / moto
  if (mobile) { await defiler(p, '.bandeau-code', 1800); await pause(p, 1800); }
  await defiler(p, '#forfaits'); await pause(p, 2600);                       // forfaits à compléter
  await defiler(p, '#pourquoi'); await pause(p, 2600);                       // pourquoi + note Google
  await defiler(p, '#acces'); await pause(p, 2000);                          // accès
  await toucher(p, '.carte-btn'); await p.frameLocator('.carte iframe').locator('body').waitFor({ timeout: 15000 }).catch(() => {}); await pause(p, 5500);                      // carte chargée au clic
  await defiler(p, '.horaires', 1800); await pause(p, 2400);                 // horaires à confirmer
  await defiler(p, '#contact'); await pause(p, 1800);                        // contact + formulaire
  await defiler(p, '.formulaire', 1400);
  await toucher(p, '#f-nom'); await p.keyboard.type('Léa Martin', { delay: 70 });
  await toucher(p, '#f-tel'); await p.keyboard.type('06 12 34 56 78', { delay: 60 });
  await toucher(p, '#f-form'); await p.selectOption('#f-form', 'moto'); await pause(p, 600);
  await toucher(p, '#f-msg'); await p.keyboard.type('Bonjour, je voudrais passer le permis A2.', { delay: 45 });
  await toucher(p, '.formulaire button[type=submit]'); await pause(p, 2800);   // message de démo
  await defiler(p, 0, 1800); await pause(p, 800);
  if (mobile) { await toucher(p, '.menu-btn'); await pause(p, 1400); await toucher(p, '#menu a[href="permis-moto.html"]'); }
  else { await toucher(p, '.menu a[href="permis-moto.html"]'); }
  await pause(p, 2600); await defiler(p, '.section', 2000); await pause(p, 3000);   // page moto
  if (mobile) { await toucher(p, '.menu-btn'); await pause(p, 1200); await toucher(p, '#menu a[href="code.html"]'); }
  else { await toucher(p, '.menu a[href="code.html"]'); }
  await pause(p, 2400); await defiler(p, '.section', 1800); await pause(p, 2600);   // page code
  if (mobile) { await toucher(p, '.menu-btn'); await pause(p, 1200); }
  await toucher(p, '.langues a'); await pause(p, 3500);                             // version anglaise
  await toucher(p, '.logo'); await pause(p, 2500);
  const v = p.video(); await ctx.close(); await b.close();
  fs.renameSync(await v.path(), path.join(OUT, nom + '.webm'));
}

(async () => {
  await visite('visite-telephone', { width: 390, height: 844 }, true);
  await visite('visite-ordinateur', { width: 1440, height: 900 }, false);
  console.log('ok');
})();
