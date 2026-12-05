(function(){
var d=document;
var v=d.getElementById('visor');
if(v){var im=v.querySelector('img'),cr=v.querySelector('.vcred');
function abre(gr,cred){im.classList.remove('zoom');im.style.transformOrigin='center';im.src=gr;cr.innerHTML=cred||'';v.hidden=false;d.body.style.overflow='hidden'}
function cierra(){v.hidden=true;im.src='';d.body.style.overflow=''}
d.querySelectorAll('[data-gr]').forEach(function(x){x.addEventListener('click',function(){abre(x.dataset.gr,x.dataset.cred)})});
im.addEventListener('click',function(ev){var r=im.getBoundingClientRect();im.style.transformOrigin=((ev.clientX-r.left)/r.width*100)+'% '+((ev.clientY-r.top)/r.height*100)+'%';im.classList.toggle('zoom')});
v.querySelector('.cerrar').onclick=cierra;v.addEventListener('click',function(ev){if(ev.target===v||ev.target.classList.contains('lienzo'))cierra()});
d.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&!v.hidden)cierra()});}
var F=d.querySelectorAll('.filtros button');F.forEach(function(b){b.onclick=function(){F.forEach(function(x){x.classList.toggle('on',x===b)});d.querySelectorAll('.listado .tarjeta').forEach(function(t){t.style.display=(!b.dataset.f||t.dataset.tam===b.dataset.f)?'':'none'})}});
var idx=null;function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
d.querySelectorAll('.buscador input').forEach(function(inp){var res=inp.parentNode.querySelector('.resultados'),sel=-1;
function carga(cb){if(idx)return cb();fetch(inp.dataset.idx).then(function(r){return r.json()}).then(function(j){idx=j.map(function(x){return x.concat([norm(x[0])])});cb()}).catch(function(){})}
function pinta(){var q=norm(inp.value.trim());if(q.length<2){res.classList.remove('on');return}
var a=idx.filter(function(x){return x[4].indexOf(q)>=0}).sort(function(x,y){return (x[4].indexOf(q)===0?0:1)-(y[4].indexOf(q)===0?0:1)}).slice(0,12);
res.innerHTML=a.map(function(x){return '<a href="'+x[1]+'">'+(x[3]?'<img src="'+x[3]+'" alt="" loading="lazy">':'')+'<span>'+x[0].replace(/</g,'&lt;')+'</span><i class="'+x[2]+'">'+({p:'🐕',g:'🐈',s:'§'}[x[2]])+'</i></a>'}).join('')||'<a>—</a>';res.classList.add('on');sel=-1}
inp.addEventListener('input',function(){carga(pinta)});inp.addEventListener('focus',function(){carga(function(){})});
inp.addEventListener('keydown',function(ev){var as=res.querySelectorAll('a[href]');if(ev.key==='ArrowDown'){sel=Math.min(sel+1,as.length-1)}else if(ev.key==='ArrowUp'){sel=Math.max(sel-1,0)}else if(ev.key==='Enter'){var t=as[sel>=0?sel:0];if(t)location.href=t.href;return}else return;ev.preventDefault();as.forEach(function(x,i){x.classList.toggle('sel',i===sel)})});
d.addEventListener('click',function(ev){if(!inp.parentNode.contains(ev.target))res.classList.remove('on')})});
})();

/* familia de webs: todas las webs pedia en el pie de todas las páginas (2026-11-01; v4 2026-11-07: 11 webs, + ludicopedia) */
(function () {
  function poner() {
    try {
      var f = document.querySelector('footer.pie');
      if (!f) { var fs = document.querySelectorAll('body > footer'); f = fs[fs.length - 1]; }
      if (!f) return;
      var webs = ['classicapedia.com', 'pinacopedia.com', 'filopedia.com', 'cinematopedia.com', 'medicapedia.org', 'tenispedia.com', 'newtonpedia.com', 'culinapedia.com', 'mythicapedia.com', 'zodiacopedia.com', 'ludicopedia.com', 'catdogpedia.com'];
      /* webs que tienen versión en inglés en /en/ */
      var conEn = ['classicapedia.com', 'pinacopedia.com', 'filopedia.com', 'cinematopedia.com', 'medicapedia.org', 'tenispedia.com', 'newtonpedia.com', 'culinapedia.com', 'mythicapedia.com', 'zodiacopedia.com', 'catdogpedia.com'];
      /* parejas que no se enlazan entre sí (vacío: todas enlazan con todas) */
      var aparte = {};
      var host = location.hostname.replace(/^www\./, '');
      function separadas(a, b) { return (aparte[a] || []).indexOf(b) >= 0 || (aparte[b] || []).indexOf(a) >= 0; }
      webs = webs.filter(function (d) { return d === host || !separadas(host, d); });
      var l = (document.documentElement.lang || 'es').slice(0, 2).toLowerCase();
      var tit = {es: 'Webs hermanas', en: 'Sister sites', ca: 'Webs germanes', fr: 'Sites frères', it: 'Siti fratelli'}[l] || 'Webs hermanas';
      /* quita las menciones parciales que ya hubiera en el pie */
      Array.prototype.forEach.call(f.querySelectorAll('p:not(.familia):not(.webs-hermanas) a[href]'), function (a) {
        var d = (a.hostname || '').replace(/^www\./, '');
        if (webs.indexOf(d) < 0 || d === host) return;
        var p = a.previousSibling;
        if (p && p.nodeType === 3) p.nodeValue = p.nodeValue.replace(/\s*·\s*$/, ' ').replace(/(Webs hermanas|Sister sites|Webs germanes|Webs germans):\s*$/, '');
        a.parentNode.removeChild(a);
      });
      Array.prototype.forEach.call(f.querySelectorAll('p:not(.familia):not(.webs-hermanas)'), function (p) {
        if (!/hermanas|Sister sites|germanes|germans|·\s*·|·\s*$/.test(p.innerHTML)) return;
        p.innerHTML = p.innerHTML.replace(/(Webs hermanas|Sister sites|Webs germanes|Webs germans):\s*(·\s*)?/, '').replace(/(\s*·\s*)+$/, '').replace(/·(\s*·)+/g, '·');
      });
      var html = webs.map(function (d) {
        if (d === host) return '<strong>' + d + '</strong>';
        var s = l === 'en' && conEn.indexOf(d) >= 0 ? 'en/' : (l === 'ca' && d === 'medicapedia.org' ? 'ca/' : '');
        return '<a href="https://' + d + '/' + s + '">' + d + '</a>';
      }).join(' · ');
      /* si la página ya trae la línea (newtonpedia la lleva fija en el HTML), se actualiza */
      /* clase propia «webs-hermanas»: «familia» choca con otros estilos (familias de instrumentos en classicapedia) */
      var p = f.querySelector('.webs-hermanas, p.familia');
      if (p) p.className = 'webs-hermanas';
      else {
        p = document.createElement('p'); p.className = 'webs-hermanas';
        var dentro = f.querySelector('.contenedor') || f;
        if (!dentro.querySelector('p')) p.style.margin = '.8em 0 0';
        dentro.appendChild(p);
      }
      p.innerHTML = tit + ': ' + html;
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', poner); else poner();
})();

/* Google Analytics (G-1RPX8XGNLB) con modo de consentimiento: todo denegado por defecto; gtag.js solo se carga si se aceptan «Estadísticas» (2026-11-08) */
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
(function(){
  var ID='G-1RPX8XGNLB';
  function cargar(){if(window.gaCargado)return;window.gaCargado=true;gtag('consent','update',{analytics_storage:'granted'});
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s);gtag('js',new Date());gtag('config',ID);}
  function borrar(){document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(/^_ga/.test(n))['','.catdogpedia.com','catdogpedia.com'].forEach(function(d){document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+(d?';domain='+d:'');});});}
  try{var v=JSON.parse(localStorage.getItem('aviso-cookies'));if(v&&v.v===2&&v.estadisticas&&Date.now()-v.d<365*864e5)cargar();}catch(e){}
  document.addEventListener('avisocookies',function(e){if(e.detail&&e.detail.estadisticas)cargar();else{if(window.gaCargado)gtag('consent','update',{analytics_storage:'denied'});borrar();}});
})();
/* Aviso de cookies: versión 2 (desde que se usa Google Analytics, se vuelve a preguntar a todos) */
window.AVISO_COOKIES={politica:{es:"/cookies.html",en:"/en/cookies.html"},color:"#087E83",version:2,textos:{
  es:{p:'Usamos lo necesario para que la web funcione y, si lo aceptas, Google Analytics para saber qué páginas se visitan y mejorar la web. No usamos cookies de publicidad. Puedes cambiar de opinión cuando quieras en «Configurar cookies», al pie de la página.',estD:'Google Analytics: qué páginas se visitan y desde dónde llegan las visitas, de forma agregada. Solo si lo aceptas.'},
  en:{p:'We use what is needed for the site to work and, if you accept, Google Analytics to see which pages are visited and improve the site. We do not use advertising cookies. You can change your mind at any time in “Cookie settings” at the bottom of the page.',estD:'Google Analytics: which pages are visited and where visits come from, in aggregate. Only if you accept.'}}};
/* Aviso de cookies (RGPD / LSSI) · común a celebraciones.org, catdogpedia.com y worldwinepedia.com · 2026-11-08
   Configuración: window.AVISO_COOKIES = {politica: {es: '/cookies.html', en: ...}, color: '#123', texto: '#fff'} antes de este bloque.
   Categorías: necesarias (siempre), estadisticas, publicidad. Se guarda en localStorage 'aviso-cookies' 12 meses.
   Para activar un script solo con permiso: <script type="text/plain" data-cookies="estadisticas" src="..."></script>
   API: window.avisoCookies.abrir(), .permiso('estadisticas'), evento 'avisocookies' en document. */
(function () {
  var C = window.AVISO_COOKIES || {}, d = document, CLAVE = 'aviso-cookies', VERSION = C.version || 1, DOCE_MESES = 365 * 864e5;
  var L = (d.documentElement.lang || 'es').slice(0, 2);
  var TX = {
    es: { t: 'Cookies', p: 'Usamos solo lo necesario para que la web funcione. Con tu permiso podríamos usar también cookies de estadísticas y de publicidad. Puedes cambiar de opinión cuando quieras en «Configurar cookies», al pie de la página.', mas: 'Política de cookies', ok: 'Aceptar', no: 'Rechazar', conf: 'Configurar', guardar: 'Guardar mi elección', todo: 'Aceptar todas', nec: 'Necesarias', necD: 'Hacen que la web funcione y recuerdan tus preferencias (idioma, esta elección). Siempre activas.', est: 'Estadísticas', estD: 'Nos dirían qué páginas se visitan, de forma agregada. Ahora no se usan.', pub: 'Publicidad', pubD: 'Anuncios y medición de anuncios. Ahora no se usan.', siempre: 'Siempre activas', pie: 'Configurar cookies', cerrar: 'Cerrar' },
    ca: { t: 'Galetes', p: 'Fem servir només el necessari perquè el web funcioni. Amb el teu permís també podríem fer servir galetes d\'estadístiques i de publicitat. Pots canviar d\'opinió quan vulguis a «Configurar galetes», al peu de la pàgina.', mas: 'Política de galetes', ok: 'Acceptar', no: 'Rebutjar', conf: 'Configurar', guardar: 'Desar la meva elecció', todo: 'Acceptar-les totes', nec: 'Necessàries', necD: 'Fan que el web funcioni i recorden les teves preferències (idioma, aquesta elecció). Sempre actives.', est: 'Estadístiques', estD: 'Ens dirien quines pàgines es visiten, de manera agregada. Ara no es fan servir.', pub: 'Publicitat', pubD: 'Anuncis i mesura d\'anuncis. Ara no es fan servir.', siempre: 'Sempre actives', pie: 'Configurar galetes', cerrar: 'Tancar' },
    en: { t: 'Cookies', p: 'We only use what is needed for the site to work. With your permission we could also use statistics and advertising cookies. You can change your mind at any time in “Cookie settings” at the bottom of the page.', mas: 'Cookie policy', ok: 'Accept', no: 'Reject', conf: 'Settings', guardar: 'Save my choice', todo: 'Accept all', nec: 'Necessary', necD: 'They make the site work and remember your preferences (language, this choice). Always on.', est: 'Statistics', estD: 'They would tell us which pages are visited, in aggregate. Not used at the moment.', pub: 'Advertising', pubD: 'Ads and ad measurement. Not used at the moment.', siempre: 'Always on', pie: 'Cookie settings', cerrar: 'Close' },
    fr: { t: 'Cookies', p: 'Nous n\'utilisons que le nécessaire au fonctionnement du site. Avec votre accord, nous pourrions aussi utiliser des cookies de statistiques et de publicité. Vous pouvez changer d\'avis à tout moment via « Paramètres des cookies », en bas de page.', mas: 'Politique de cookies', ok: 'Accepter', no: 'Refuser', conf: 'Paramétrer', guardar: 'Enregistrer mon choix', todo: 'Tout accepter', nec: 'Nécessaires', necD: 'Elles font fonctionner le site et retiennent vos préférences (langue, ce choix). Toujours actives.', est: 'Statistiques', estD: 'Elles nous indiqueraient les pages visitées, de façon agrégée. Non utilisées actuellement.', pub: 'Publicité', pubD: 'Annonces et mesure des annonces. Non utilisées actuellement.', siempre: 'Toujours actives', pie: 'Paramètres des cookies', cerrar: 'Fermer' },
    it: { t: 'Cookie', p: 'Usiamo solo il necessario per far funzionare il sito. Con il tuo consenso potremmo usare anche cookie statistici e pubblicitari. Puoi cambiare idea quando vuoi da «Impostazioni cookie», in fondo alla pagina.', mas: 'Cookie policy', ok: 'Accetta', no: 'Rifiuta', conf: 'Personalizza', guardar: 'Salva la mia scelta', todo: 'Accetta tutti', nec: 'Necessari', necD: 'Fanno funzionare il sito e ricordano le tue preferenze (lingua, questa scelta). Sempre attivi.', est: 'Statistiche', estD: 'Ci direbbero quali pagine vengono visitate, in forma aggregata. Al momento non usati.', pub: 'Pubblicità', pubD: 'Annunci e misurazione degli annunci. Al momento non usati.', siempre: 'Sempre attivi', pie: 'Impostazioni cookie', cerrar: 'Chiudi' }
  };
  var t = TX[L] || TX.en; if (C.textos && C.textos[L]) for (var k in C.textos[L]) t[k] = C.textos[L][k];
  var POL = (C.politica || {})[L] || (C.politica || {}).en || '#';

  function leer() { try { var v = JSON.parse(localStorage.getItem(CLAVE)); if (v && v.v === VERSION && Date.now() - v.d < DOCE_MESES) return v; } catch (e) {} return null; }
  function guardar(est, pub) {
    var v = { v: VERSION, d: Date.now(), estadisticas: !!est, publicidad: !!pub };
    try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) {}
    activar(v); cerrar();
    try { d.dispatchEvent(new CustomEvent('avisocookies', { detail: v })); } catch (e) {}
  }
  function activar(v) {
    d.querySelectorAll('script[type="text/plain"][data-cookies]').forEach(function (s) {
      if (!v[s.dataset.cookies] || s.dataset.hecho) return; s.dataset.hecho = 1;
      var n = d.createElement('script'); if (s.src) n.src = s.src; else n.text = s.text; d.head.appendChild(n);
    });
  }

  var css = '#avc{position:fixed;left:16px;right:16px;bottom:16px;z-index:900;max-width:560px;margin:0 auto 0 0;background:#fff;color:#1d2327;border:1px solid rgba(0,0,0,.12);border-radius:14px;box-shadow:0 10px 36px rgba(0,0,0,.18);padding:18px 18px 16px;font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '#avc[hidden]{display:none}#avc h2{font-size:16px;margin:0 0 6px;font-weight:700;color:inherit;font-family:inherit}#avc p{margin:0 0 12px}#avc a{color:' + (C.color || '#155e63') + ';text-decoration:underline}' +
    '#avc .avb{display:flex;flex-wrap:wrap;gap:8px}#avc button{flex:1 1 auto;min-width:110px;font-family:inherit;font-weight:600;font-size:14px;line-height:1.15;padding:11px 14px;border-radius:9px;cursor:pointer;border:1.5px solid ' + (C.color || '#155e63') + ';background:' + (C.color || '#155e63') + ';color:' + (C.texto || '#fff') + '}' +
    '#avc button.sec{background:transparent;color:' + (C.color || '#155e63') + '}#avc button:focus-visible{outline:3px solid #f0b400;outline-offset:2px}' +
    '#avc .avcat{border-top:1px solid #e6e8ea;padding:10px 0;display:flex;gap:12px;align-items:flex-start;justify-content:space-between}#avc .avcat b{display:block}#avc .avcat small{color:#5b6670;display:block;font-size:12.5px}' +
    '#avc input{width:20px;height:20px;margin-top:2px;accent-color:' + (C.color || '#155e63') + ';flex:none}#avc .fijo{font-size:12px;color:#5b6670;white-space:nowrap}' +
    '@media(max-width:600px){#avc{left:8px;right:8px;bottom:8px;padding:14px;font-size:13.5px}#avc button{min-width:0;padding:11px 10px}}' +
    '.avc-pie{background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer;opacity:.9}';
  var caja;
  function montar() {
    if (caja) return caja;
    var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);
    caja = d.createElement('div'); caja.id = 'avc'; caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-labelledby', 'avc-t'); caja.hidden = true;
    d.body.appendChild(caja); return caja;
  }
  function vistaInicial() {
    montar().innerHTML = '<h2 id="avc-t">🍪 ' + t.t + '</h2><p>' + t.p + ' <a href="' + POL + '">' + t.mas + '</a></p>' +
      '<div class="avb"><button type="button" data-a="no">' + t.no + '</button><button type="button" class="sec" data-a="conf">' + t.conf + '</button><button type="button" data-a="ok">' + t.ok + '</button></div>';
    eventos();
  }
  function vistaConfig() {
    var v = leer() || {};
    var fila = function (k, nom, des) { return '<label class="avcat"><span><b>' + nom + '</b><small>' + des + '</small></span><input type="checkbox" data-k="' + k + '"' + (v[k] ? ' checked' : '') + '></label>'; };
    montar().innerHTML = '<h2 id="avc-t">🍪 ' + t.t + '</h2><p><a href="' + POL + '">' + t.mas + '</a></p>' +
      '<div class="avcat"><span><b>' + t.nec + '</b><small>' + t.necD + '</small></span><span class="fijo">' + t.siempre + '</span></div>' +
      fila('estadisticas', t.est, t.estD) + fila('publicidad', t.pub, t.pubD) +
      '<div class="avb" style="margin-top:6px"><button type="button" data-a="no">' + t.no + '</button><button type="button" class="sec" data-a="guardar">' + t.guardar + '</button><button type="button" data-a="ok">' + t.todo + '</button></div>';
    eventos();
  }
  function eventos() {
    caja.querySelectorAll('button[data-a]').forEach(function (b) {
      b.onclick = function () {
        var a = b.dataset.a;
        if (a === 'ok') guardar(1, 1);
        else if (a === 'no') guardar(0, 0);
        else if (a === 'conf') { vistaConfig(); var i = caja.querySelector('input'); if (i) i.focus(); }
        else if (a === 'guardar') guardar(caja.querySelector('[data-k=estadisticas]').checked, caja.querySelector('[data-k=publicidad]').checked);
      };
    });
  }
  function abrir(config) { if (config) vistaConfig(); else vistaInicial(); caja.hidden = false; }
  function cerrar() { if (caja) caja.hidden = true; }
  function enlacePie() {
    var f = d.querySelector('footer'); if (!f || f.querySelector('.avc-pie')) return;
    var b = d.createElement('button'); b.type = 'button'; b.className = 'avc-pie'; b.textContent = t.pie; b.onclick = function () { abrir(true); var i = caja.querySelector('input'); if (i) i.focus(); };
    var ref = null; f.querySelectorAll('a').forEach(function (a) { if (!ref && POL !== '#' && (a.getAttribute('href') === POL || a.pathname === POL)) ref = a; });
    if (ref) {
      var li = ref.closest('li');
      if (li) { var nli = d.createElement('li'); nli.appendChild(b); li.parentNode.insertBefore(nli, li.nextSibling); }
      else { var cs = getComputedStyle(ref); b.style.fontSize = cs.fontSize; b.style.color = cs.color; ref.parentNode.insertBefore(b, ref.nextSibling); if (cs.display === 'block') { b.style.display = 'block'; b.style.margin = cs.marginTop + ' 0 ' + cs.marginBottom; b.style.textAlign = 'left'; } else ref.parentNode.insertBefore(d.createTextNode(' · '), b); }
    } else {
      var p = d.createElement('p'); p.style.cssText = 'text-align:center;font-size:13px;margin:10px 0 0'; p.appendChild(b); f.appendChild(p);
    }
  }
  function inicio() {
    var v = leer();
    enlacePie();
    if (v) activar(v); else abrir(false);
  }
  window.avisoCookies = { abrir: function () { abrir(true); }, permiso: function (k) { var v = leer(); return !!(v && v[k]); } };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', inicio); else inicio();
})();

/* zooplus (Awin 11122) en fichas de razas, blog y tiendas a domicilio. Solo en español. 03-12-2026 */
(function () {
  var d = document, P = location.pathname;
  var AW = 'https://www.awin1.com/cread.php?awinmid=11122&awinaffid=3158336&clickref=';
  function url(ruta, ref) { return AW + encodeURIComponent(ref) + '&ued=' + encodeURIComponent('https://www.zooplus.es' + ruta); }
  var PERRO = [['Pienso para perros', 'Grandes marcas y formatos de ahorro para cada tamaño y edad.', '/shop/tienda_perros/pienso_perros'],
    ['Comida húmeda para perros', 'Latas y tarrinas para alternar o mezclar con el pienso.', '/shop/tienda_perros/comida_humeda'],
    ['Pienso para cachorros', 'Alimento de crecimiento hasta los 12 meses (o más en razas grandes).', '/shop/tienda_perros/pienso_perros/pienso_cachorros'],
    ['Snacks y premios', 'Para el adiestramiento, sin pasar del 10 % de lo que come al día.', '/shop/promociones_especiales/snacks_premios']];
  var GATO = [['Pienso para gatos', 'Alimento completo para gatitos, adultos y gatos esterilizados.', '/shop/tienda_gatos/pienso_gatos'],
    ['Todo para tu gato', 'Comida húmeda, arena, rascadores y areneros en un mismo pedido.', '/shop/tienda_gatos'],
    ['Snacks y premios', 'Premios para gatos, siempre como algo ocasional.', '/shop/promociones_especiales/snacks_premios'],
    ['Ofertas de zooplus', 'Packs de ahorro y envío gratis a partir de cierto importe.', '/']];
  var AVISO = 'Los enlaces a zooplus son de afiliado: si compras a través de ellos, CatDogPedia puede recibir una comisión, sin coste extra para ti.';
  function caja(tit, items, ref) {
    var s = d.createElement('section'); s.className = 'caja-amz caja-zp';
    s.innerHTML = '<h2>' + tit + '</h2><div class="amz">' + items.map(function (x) {
      return '<a class="amz-c" href="' + url(x[2], ref) + '" rel="sponsored nofollow noopener" target="_blank"><b>' + x[0] + '</b><span>' + x[1] + '</span><em>Ver en zooplus →</em></a>';
    }).join('') + '</div><p class="aviso-amz">' + AVISO + '</p>';
    return s;
  }
  function ini() {
    if (d.querySelector('.caja-zp')) return;
    var m = P.match(/^\/(perros|gatos)\/([^\/]+)\.html$/), a, h1 = d.querySelector('h1');
    if (m && (a = d.querySelector('.caja-amz'))) {
      var n = h1 ? h1.textContent.trim() : '';
      a.parentNode.insertBefore(caja('🐾 Comprar para tu ' + n.replace(/[<>&]/g, '') + ' en zooplus', m[1] === 'perros' ? PERRO : GATO, 'ficha-' + m[2]), a.nextSibling);
      return;
    }
    m = P.match(/^\/blog\/([^\/]+)\.html$/);
    if (m && (a = d.querySelector('article.texto'))) {
      var hs = a.querySelectorAll('h2'), ref = null;
      for (var i = 0; i < hs.length; i++) if (/Te puede interesar|Más del blog/.test(hs[i].textContent)) { ref = hs[i]; break; }
      var c = caja('🐾 Comida y accesorios en zooplus', [PERRO[0], GATO[0], PERRO[3]], 'blog-' + m[1]);
      if (ref) a.insertBefore(c, ref); else a.appendChild(c);
      return;
    }
    if (P === '/comprar/tiendas-comida-a-domicilio.html') {
      d.querySelectorAll('.tienda').forEach(function (t) {
        var h = t.querySelector('h3'), b = t.querySelector('a.boton');
        if (!h || !b || !/zooplus/i.test(h.textContent)) return;
        b.href = url('/', 'tiendas-domicilio'); b.rel = 'sponsored nofollow noopener';
        var tp = t.querySelector('.tipo'); if (tp && !/afiliado/.test(tp.textContent)) tp.textContent += ' · Enlace de afiliado';
      });
      var av = d.querySelector('.aviso-amz'); if (av) av.textContent = av.textContent.replace('(Amazon y Dogfy Diet)', '(Amazon, zooplus y Dogfy Diet)');
      var rv = d.querySelector('p.rev'); if (rv) rv.textContent = rv.textContent;
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ini); else ini();
})();

/* Animigo ES (Awin 72695): suplementos en páginas de salud y blog donde encajan. Solo en español. 05-12-2026 */
(function () {
  var d = document, P = location.pathname;
  var T = {
    '/salud/displasia-de-cadera.html': ['articulaciones', 'Suplementos para las articulaciones', 'Condroprotectores (glucosamina, condroitina) y omega 3 para perros con displasia o artrosis, siempre como apoyo al tratamiento del veterinario.'],
    '/salud/sintomas/cojera.html': ['articulaciones', 'Suplementos para las articulaciones', 'Si el veterinario confirma un problema articular, los condroprotectores pueden ayudar como complemento.'],
    '/salud/envejecimiento.html': ['senior', 'Suplementos para perros y gatos mayores', 'Articulaciones, digestión y vitalidad en la edad senior, como apoyo a las revisiones veterinarias.'],
    '/salud/sintomas/picor-y-rascado.html': ['piel', 'Suplementos para la piel y el pelo', 'Omega 3 y biotina para la piel seca y el pelo apagado, una vez descartados parásitos y alergias con el veterinario.'],
    '/salud/bolas-de-pelo.html': ['gatos', 'Suplementos para gatos', 'Productos para el pelo y la digestión que ayudan a expulsar las bolas de pelo.'],
    '/blog/petardos-perro-gato-miedo.html': ['calma', 'Suplementos calmantes', 'Productos naturales para ayudar a perros y gatos en noches de petardos o viajes. No sustituyen al tratamiento que pueda pautar el veterinario.'],
    '/blog/perros-gatos-mayores-invierno.html': ['senior', 'Suplementos para perros y gatos mayores', 'Apoyo para articulaciones y vitalidad cuando llega el frío.']
  };
  var x = T[P]; if (!x || d.querySelector('.caja-ani')) return;
  var ref = P.replace(/^\/|\.html$/g, '').replace(/\//g, '-');
  var url = 'https://www.awin1.com/cread.php?awinmid=72695&awinaffid=3158336&clickref=' + encodeURIComponent(ref) + '&ued=' + encodeURIComponent('https://animigo.es/');
  function ini() {
    var a = d.querySelector('article.texto') || d.querySelector('main'); if (!a) return;
    var s = d.createElement('section'); s.className = 'caja-amz caja-ani';
    s.innerHTML = '<h2>🌿 ' + x[1] + ' en Animigo</h2><div class="amz" style="display:block"><a class="amz-c" style="display:block" href="' + url + '" rel="sponsored nofollow noopener" target="_blank"><b>' + x[1] + '</b><span>' + x[2] + '</span><em>Ver en Animigo →</em></a></div>'
      + '<p class="aviso-amz">Consulta con tu veterinario antes de dar un suplemento, sobre todo si tu animal toma medicación. El enlace a Animigo es de afiliado: si compras a través de él, CatDogPedia puede recibir una comisión, sin coste extra para ti.</p>';
    var vet = a.querySelector('.vet'), hs = a.querySelectorAll('h2'), antes = null;
    for (var i = 0; i < hs.length; i++) if (/Te puede interesar|Más del blog|Artículos relacionados/.test(hs[i].textContent)) { antes = hs[i]; break; }
    if (vet && vet.parentNode === a) a.insertBefore(s, vet.nextSibling); else if (antes) a.insertBefore(s, antes); else a.appendChild(s);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', ini); else ini();
})();
