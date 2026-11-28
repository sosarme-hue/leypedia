// Escribe dentro de la página el texto de los 5 contratos con plantilla propia en app.js
// (alquiler, habitación, garaje, coche y préstamo), para que Google lo lea sin JavaScript.
// Uso (lo llama build.py): node _fuente/prerender.js <carpeta_salida>
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = path.resolve(process.argv[2]);

(async () => {
  const files = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else if (e.name === 'index.html') {
      const h = fs.readFileSync(p, 'utf8');
      if (/<article class="doc" id="doc" aria-live="polite" data-tipo="(?!gen)[a-z]+"><\/article>/.test(h)) files.push(p);
    }
  });
  walk(OUT);
  const b = await chromium.launch();
  const pg = await b.newPage();
  await pg.addInitScript(() => {
    Date.prototype.toLocaleDateString = function () { return '____ de ______________ de ______'; };
  });
  for (const f of files) {
    await pg.goto('file://' + f);
    const inner = await pg.evaluate(() => {
      const bl = document.getElementById('bl'); bl.checked = true;
      document.getElementById('f').dispatchEvent(new Event('input'));
      return document.getElementById('doc').innerHTML;
    });
    let h = fs.readFileSync(f, 'utf8');
    h = h.replace(/(<article class="doc" id="doc" aria-live="polite" data-tipo="[a-z]+">)(<\/article>)/, (m, a, z) => a + inner + z);
    fs.writeFileSync(f, h);
  }
  await b.close();
  console.log('prerender:', files.length, 'contratos con plantilla propia');
})().catch(e => { console.error('prerender falló:', e.message); process.exit(1); });
