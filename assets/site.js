// Comportamentos comuns: menu no celular, ponto de partida dos filmes e contagem para a CBS.
(function () {
  var menu = document.querySelector('.s-menu');
  if (menu) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 's-hamb'; b.textContent = 'Menu';
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function () {
      var aberto = menu.classList.toggle('s-aberto');
      b.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      b.textContent = aberto ? 'Fechar' : 'Menu';
    });
    menu.parentNode.insertBefore(b, menu);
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
  var alvo = new Date(2027, 0, 1).getTime();
  function conta() {
    var falta = alvo - Date.now();
    var dias = Math.max(0, Math.floor(falta / 86400000));
    var h = Math.max(0, Math.floor(falta / 3600000) % 24), m = Math.max(0, Math.floor(falta / 60000) % 60);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cbs]'), function (el) {
      var d = el.querySelector('[data-cbs-dias]'), t = el.querySelector('[data-cbs-texto]'), r = el.querySelector('[data-cbs-resto]');
      if (falta > 0) { d.textContent = dias; t.textContent = dias === 1 ? 'dia para a CBS' : 'dias para a CBS'; r.textContent = h + ' h ' + m + ' min'; }
      else { d.textContent = '0'; t.textContent = 'A CBS já está valendo'; r.textContent = 'desde 1º de janeiro de 2027'; }
    });
  }
  if (document.querySelector('[data-cbs]')) { conta(); setInterval(conta, 30000); }
})();
