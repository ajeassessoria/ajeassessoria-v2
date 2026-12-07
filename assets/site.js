// Comportamentos comuns: menu no celular, ponto de partida dos filmes e contagem para a CBS.
(function () {
  var T = window.ajeT || function (x) { return x; };
  if (window.ajeTraduzir) window.ajeTraduzir();
  // Tema pela hora de quem visita, com um seletor discreto para ver as tres versoes.
  var raiz = document.documentElement;
  function temaDaHora() { var h = new Date().getHours(); return h >= 5 && h < 12 ? 'manha' : (h < 18 && h >= 12 ? 'tarde' : 'noite'); }
  function escolhaGuardada() { try { return localStorage.getItem('aje-tema') || 'auto'; } catch (e) { return 'auto'; } }
  function aplicarTema(escolha) {
    var t = escolha === 'auto' ? temaDaHora() : escolha;
    raiz.setAttribute('data-tema', t);
    var logo = t === 'noite' ? 'assets/logo-aje-branca.png' : 'assets/logo-aje.png';
    Array.prototype.forEach.call(document.querySelectorAll('.s-marca img, .s-rodape-grade img, .pre img'), function (i) { if (i.getAttribute('src') !== logo) i.setAttribute('src', logo); });
    try { window.dispatchEvent(new CustomEvent('aje-tema', { detail: t })); } catch (e) {}
  }
  var escolhaTema = escolhaGuardada();
  aplicarTema(escolhaTema);
  setInterval(function () { if (escolhaTema === 'auto') aplicarTema('auto'); }, 60000);
  var caixaTema = document.createElement('div'); caixaTema.className = 's-tema'; caixaTema.setAttribute('role', 'group'); caixaTema.setAttribute('aria-label', 'Tema do site');
  [['auto', 'Auto'], ['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite']].forEach(function (o) {
    var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = T(o[1]); bt.setAttribute('aria-pressed', escolhaTema === o[0] ? 'true' : 'false');
    bt.addEventListener('click', function () {
      escolhaTema = o[0]; try { localStorage.setItem('aje-tema', o[0]); } catch (e) {}
      Array.prototype.forEach.call(caixaTema.children, function (x) { x.setAttribute('aria-pressed', x === bt ? 'true' : 'false'); });
      aplicarTema(escolhaTema);
    });
    caixaTema.appendChild(bt);
  });
  document.body.appendChild(caixaTema);
  var menu = document.querySelector('.s-menu');
  if (menu) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 's-hamb'; b.textContent = T('Menu');
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function () {
      var aberto = menu.classList.toggle('s-aberto');
      b.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      b.textContent = T(aberto ? 'Fechar' : 'Menu');
    });
    menu.parentNode.insertBefore(b, menu);
    // idiomas no canto superior: portugues, ingles e espanhol
    var idi = document.createElement('div'); idi.className = 's-idioma'; idi.setAttribute('role', 'group'); idi.setAttribute('aria-label', 'Idioma');
    [['pt', 'PT', 'Português'], ['en', 'EN', 'English'], ['es', 'ES', 'Español']].forEach(function (o) {
      var bi = document.createElement('button'); bi.type = 'button'; bi.textContent = o[1]; bi.title = o[2]; bi.setAttribute('aria-label', o[2]);
      bi.setAttribute('aria-pressed', (window.ajeIdioma || 'pt') === o[0] ? 'true' : 'false');
      bi.addEventListener('click', function () { if (window.ajeTrocarIdioma && (window.ajeIdioma || 'pt') !== o[0]) window.ajeTrocarIdioma(o[0]); });
      idi.appendChild(bi);
    });
    menu.parentNode.insertBefore(idi, b);
  }
  Array.prototype.forEach.call(document.querySelectorAll('video[data-inicio]'), function (v) {
    var t = Number(v.getAttribute('data-inicio')) || 0;
    v.addEventListener('loadedmetadata', function () { try { v.currentTime = t; } catch (e) {} });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });
  // Palavra que alterna no titulo (ex.: logistica, transporte, armazem, terminal, holding).
  Array.prototype.forEach.call(document.querySelectorAll('[data-gira]'), function (el) {
    var palavras = el.getAttribute('data-gira').split('|'), alvoTxt = el.querySelector('span'), i = 0;
    if (palavras.length < 2 || !alvoTxt) return;
    setInterval(function () {
      el.classList.add('s-sai');
      setTimeout(function () { i = (i + 1) % palavras.length; alvoTxt.textContent = palavras[i]; el.classList.remove('s-sai'); }, 380);
    }, 2200);
  });
  // Blocos que surgem ao rolar. A classe so entra por script: sem script, tudo aparece normalmente.
  var blocos = document.querySelectorAll('.s-claro > .s-faixa, .s-escuro-sec > .s-faixa, .s-chamada > .s-faixa, [data-surge]');
  if ('IntersectionObserver' in window && blocos.length) {
    var olho = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('s-visivel'); olho.unobserve(e.target); } });
    }, { threshold: 0.08 });
    Array.prototype.forEach.call(blocos, function (b) { b.classList.add('s-surge'); olho.observe(b); });
  }
  // Ponto que acompanha o mouse e cresce sobre o que e clicavel (so em tela com mouse).
  if (window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var c = document.createElement('div'); c.className = 's-cursor'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    var cx = 0, cy = 0, tx = 0, ty = 0, rodando = false;
    function passo() { cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22; c.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3) requestAnimationFrame(passo); else rodando = false; }
    document.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY; c.classList.add('s-ativo');
      c.classList.toggle('s-cresce', !!(e.target.closest && e.target.closest('a,button,[data-cursor]')));
      if (!rodando) { rodando = true; requestAnimationFrame(passo); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { c.classList.remove('s-ativo'); });
  }
  var alvo = new Date(2027, 0, 1).getTime();
  function conta() {
    var falta = alvo - Date.now();
    var dias = Math.max(0, Math.floor(falta / 86400000));
    var h = Math.max(0, Math.floor(falta / 3600000) % 24), m = Math.max(0, Math.floor(falta / 60000) % 60);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cbs]'), function (el) {
      var d = el.querySelector('[data-cbs-dias]'), t = el.querySelector('[data-cbs-texto]'), r = el.querySelector('[data-cbs-resto]');
      if (falta > 0) { d.textContent = dias; t.textContent = T(dias === 1 ? 'dia para a CBS' : 'dias para a CBS'); r.textContent = h + ' h ' + m + ' min'; }
      else { d.textContent = '0'; t.textContent = T('A CBS já está valendo'); r.textContent = T('desde 1º de janeiro de 2027'); }
    });
  }
  if (document.querySelector('[data-cbs]')) { conta(); setInterval(conta, 30000); }
})();
