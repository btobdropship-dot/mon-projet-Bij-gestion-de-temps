// Vérification automatique de la maquette N'RGY (Playwright). Usage : node outils/verifier.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const pages = ['index.html', 'permis-voiture.html', 'permis-moto.html', 'code.html', 'inscription.html', 'mentions-legales.html'];
const cibles = [...pages.map(p => 'site/' + p), ...pages.map(p => 'site/en/' + p), 'apercu-anonyme/index.html'];
const res = [];
const ok = (cond, msg) => { res.push((cond ? 'OK   ' : 'ÉCHEC') + ' ' + msg); };

(async () => {
  const b = await chromium.launch();
  fs.mkdirSync(path.join(ROOT, 'captures-apres'), { recursive: true });
  for (const rel of cibles) {
    const anon = rel.startsWith('apercu');
    const url = (process.env.BASE || 'http://127.0.0.1:8765/') + rel;
    for (const w of [390, 1440]) {
      const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 } });
      const p = await ctx.newPage();
      const reqs = [];
      p.on('request', r => { if (!/^(file:|data:|http:\/\/127\.0\.0\.1:8765)/.test(r.url())) reqs.push(r.url()); });
      const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto(url); await p.waitForTimeout(400);
      const tag = `${rel} @${w}`;
      ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= w, `${tag} pas de défilement horizontal`);
      ok(errs.length === 0, `${tag} aucune erreur JS ${errs.join(' | ')}`);
      const bar = await p.locator('.barre-mobile').isVisible();
      ok(w === 390 ? bar : !bar, `${tag} barre collante ${w === 390 ? 'visible' : 'masquée'}`);
      if (w === 390) {
        // menu mobile au clavier
        await p.locator('.menu-btn').focus(); await p.keyboard.press('Enter');
        const ouvert = await p.locator('#menu').isVisible();
        await p.keyboard.press('Escape');
        const ferme = !(await p.locator('#menu').isVisible());
        ok(ouvert && ferme, `${tag} menu mobile s'ouvre (Entrée) et se ferme (Échap)`);
      }
      if (w === 1440) {
        const info = await p.evaluate(() => {
          const a = [...document.querySelectorAll('a[href]')].map(x => x.getAttribute('href'));
          return {
            a, tels: a.filter(h => h.startsWith('tel:')),
            h1: document.querySelectorAll('h1').length,
            robots: (document.querySelector('meta[name=robots]') || {}).content,
            pied: document.body.innerText.includes('Maquette de démonstration – non officielle') || document.body.innerText.includes('Demo mock-up – not official'),
            jsonld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent),
            ids: [...document.querySelectorAll('[id]')].map(e => e.id),
            todos: [...document.querySelectorAll('[data-todo]')].map(e => e.dataset.todo + '|' + e.textContent),
            social: [...document.querySelectorAll('a[href*="facebook"],a[href*="instagram"],a[href*="tiktok"],a[href*="linkedin"]')].length,
            imgs: [...document.querySelectorAll('img')].map(i => i.src),
            title: document.title, desc: (document.querySelector('meta[name=description]') || {}).content,
          };
        });
        if (anon) ok(info.tels.length === 0, `${tag} aucun lien tel: dans l'aperçu`);
        else ok(info.tels.length > 0 && info.tels.every(h => h === 'tel:+33450402984'), `${tag} ${info.tels.length} liens tel:, tous = tel:+33450402984`);
        ok(anon || info.h1 === 1, `${tag} un seul h1 (${info.h1})`);
        ok(info.robots === 'noindex, nofollow', `${tag} noindex`);
        ok(info.pied, `${tag} mention « Maquette de démonstration – non officielle »`);
        ok(info.social === 0, `${tag} aucune icône / lien de réseau social`);
        ok(info.imgs.length === 0, `${tag} aucune image <img> (donc aucune photo Google ni Unsplash)`);
        ok(!!info.title && !!info.desc, `${tag} title + meta description`);
        for (const j of info.jsonld) { try { const d = JSON.parse(j); ok(d['@type'] === 'DrivingSchool' && !d.aggregateRating && !d.openingHours, `${tag} JSON-LD DrivingSchool valide (sans note ni horaires)`); } catch (e) { ok(false, `${tag} JSON-LD invalide`); } }
        // liens
        for (const h of new Set(info.a)) {
          if (h === '#demo') { ok(anon, `${tag} lien #demo seulement dans l'aperçu`); continue; }
          if (h.startsWith('#')) { ok(info.ids.includes(h.slice(1)), `${tag} ancre ${h} existe`); continue; }
          if (/^(https?:|tel:)/.test(h)) continue;
          const [f, anc] = h.split('#');
          const cible = path.join(path.dirname(path.join(ROOT, rel)), f);
          const existe = fs.existsSync(cible);
          let ancOk = true;
          if (existe && anc) ancOk = fs.readFileSync(cible, 'utf8').includes(`id="${anc}"`);
          ok(existe && ancOk, `${tag} lien interne ${h}`);
        }
        fs.writeFileSync(path.join(ROOT, 'outils', 'liens-' + rel.replace(/\//g, '_') + '.json'), JSON.stringify({ externes: info.a.filter(h => /^https?:/.test(h)), todos: info.todos }, null, 1));
        // formulaire (sur la page qui l'a)
        if (await p.locator('form[data-demo]').count()) {
          await p.locator('form[data-demo] button[type=submit]').click();
          const nbErr = await p.locator('.erreur').count();
          const retourVide = (await p.locator('.form-retour').textContent()) === '';
          ok(nbErr >= 4 && retourVide, `${tag} formulaire vide : ${nbErr} messages d'erreur, rien envoyé`);
          await p.fill('#f-nom', 'Test Démo'); await p.fill('#f-tel', '06 12 34 56 78'); await p.fill('#f-mail', 'pas-un-mail');
          await p.selectOption('#f-form', 'moto'); await p.fill('#f-msg', 'Bonjour');
          await p.locator('form[data-demo] button[type=submit]').click();
          ok((await p.locator('#f-mail-err').count()) === 1, `${tag} e-mail invalide refusé`);
          await p.fill('#f-mail', 'test@exemple.fr');
          await p.locator('form[data-demo] button[type=submit]').click(); await p.waitForTimeout(300);
          const txt = await p.locator('.form-retour').textContent();
          ok(/non envoyé|not sent/.test(txt) && p.url().split('#')[0] === url, `${tag} formulaire valide : « ${txt} », pas de navigation`);
        }
      }
      ok(reqs.length === 0, `${tag} aucune requête réseau externe au chargement ni au formulaire ${reqs.slice(0, 3).join(' ')}`);
      if (['site/index.html', 'site/permis-moto.html', 'site/en/index.html', 'apercu-anonyme/index.html'].includes(rel)) {
        await p.evaluate(() => window.scrollTo(0, 0));
        await p.screenshot({ path: path.join(ROOT, 'captures-apres', rel.replace(/\//g, '_').replace('.html', '') + `-${w}.png`), fullPage: true });
      }
      await ctx.close();
    }
  }
  await b.close();
  const echecs = res.filter(r => r.startsWith('ÉCHEC'));
  fs.writeFileSync(path.join(ROOT, 'outils', 'verification-brute.txt'), res.join('\n'));
  console.log(`${res.length} contrôles, ${echecs.length} échecs`); console.log(echecs.join('\n'));
})();
