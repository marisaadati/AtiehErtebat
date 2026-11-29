/* /services/ hub — ecosystem map + steps. No dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVG = 'http://www.w3.org/2000/svg';

  /* ---------- ecosystem ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-sv-eco]'), function (root) {
    var map = root.querySelector('.sv-map');
    var svg = map.querySelector('.sv-map__svg');
    var rels = Array.prototype.slice.call(root.querySelectorAll('.sv-rel'));
    var node = function (id) { return map.querySelector('[data-node="' + id + '"]'); };
    var paths = [], packet = null, current = 0, timer = 0, paused = false, visible = true;

    function center(el, edge) { // edge: 'top' | 'bottom' | 'center'
      var m = map.getBoundingClientRect(), r = (el.querySelector('.sv-map__ico') || el).getBoundingClientRect();
      var x = r.left + r.width / 2 - m.left, y = r.top + r.height / 2 - m.top;
      if (edge === 'bottom') y = r.bottom - m.top + 2;
      if (edge === 'top') y = r.top - m.top - 2;
      return { x: x, y: y };
    }
    function draw() {
      var w = map.clientWidth, h = map.clientHeight;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.innerHTML = '';
      paths = rels.map(function (b) {
        var from = node(b.dataset.from), to = node(b.dataset.to);
        var a = center(from, 'bottom'), z;
        if (b.dataset.to === 'mobin') { // straight down onto the shared base
          var base = to.getBoundingClientRect(), m = map.getBoundingClientRect();
          z = { x: a.x, y: base.top - m.top };
        } else z = center(to, 'top');
        var my = (a.y + z.y) / 2;
        var p = document.createElementNS(SVG, 'path');
        p.setAttribute('d', 'M' + a.x + ' ' + a.y + ' C' + a.x + ' ' + my + ' ' + z.x + ' ' + my + ' ' + z.x + ' ' + z.y);
        p.setAttribute('class', 'sv-edge');
        svg.appendChild(p);
        return p;
      });
      packet = document.createElementNS(SVG, 'circle');
      packet.setAttribute('r', '4.5'); packet.setAttribute('class', 'sv-packet');
      svg.appendChild(packet);
      select(current, false);
    }
    var t0 = 0;
    function animatePacket(now) {
      var p = paths[current];
      if (p && packet) {
        var L = p.getTotalLength(), k = reduce ? 1 : ((now - t0) % 1800) / 1800;
        var pt = p.getPointAtLength(L * k);
        packet.setAttribute('cx', pt.x); packet.setAttribute('cy', pt.y);
        packet.style.opacity = reduce ? 0 : Math.min(1, Math.sin(Math.PI * k) * 2);
      }
      requestAnimationFrame(animatePacket);
    }
    function select(i, user) {
      current = (i + rels.length) % rels.length;
      map.classList.add('has-on');
      Array.prototype.forEach.call(map.querySelectorAll('[data-node]'), function (n) { n.classList.remove('is-on'); });
      rels.forEach(function (b, k) {
        var on = k === current;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (paths[k]) paths[k].classList.toggle('is-on', on);
        if (on) { node(b.dataset.from).classList.add('is-on'); node(b.dataset.to).classList.add('is-on'); }
      });
      t0 = performance.now();
      if (user) restart(12000);
    }
    function restart(delay) {
      clearTimeout(timer);
      if (reduce) return;
      timer = setTimeout(function step() {
        if (!paused && visible) select(current + 1, false);
        timer = setTimeout(step, 4500);
      }, delay || 4500);
    }
    rels.forEach(function (b, k) {
      b.addEventListener('click', function () { select(k, true); });
      b.addEventListener('mouseenter', function () { select(k, false); });
    });
    root.addEventListener('mouseenter', function () { paused = true; });
    root.addEventListener('mouseleave', function () { paused = false; });
    root.addEventListener('focusin', function () { paused = true; });
    root.addEventListener('focusout', function () { paused = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: .2 }).observe(root);
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(draw, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    draw(); restart(); requestAnimationFrame(animatePacket);
  });

  /* ---------- steps: progress walks through the four steps ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-sv-flow]'), function (root) {
    var steps = Array.prototype.slice.call(root.querySelectorAll('[data-sv-step]'));
    var track = root.querySelector('.sv-flow__track');
    var i = 0, visible = false;
    function set(k) {
      i = k;
      steps.forEach(function (s, j) { s.classList.toggle('is-on', j === k); s.classList.toggle('is-done', j < k); });
      track.style.setProperty('--p', (k / (steps.length - 1)).toFixed(3));
    }
    set(reduce ? steps.length - 1 : 0);
    if (reduce) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: .35 }).observe(root);
    else visible = true;
    setInterval(function () { if (visible) set((i + 1) % steps.length); }, 2800);
    steps.forEach(function (s, j) { s.addEventListener('mouseenter', function () { set(j); }); });
  });
})();
