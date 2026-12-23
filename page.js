(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var once = function (el, f) { var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); f(); } }, { threshold: .45 }); o.observe(el); };

  new IntersectionObserver(function (e) { document.body.classList.toggle('scrolled', !e[0].isIntersecting); }).observe($('#top'));

  // Trip: a row and its leg on the map light up together
  var trip = $('#trip'), legs = $$('.leg', trip), rows = $$('.day li[data-i]', trip), marks = $$('.stop', trip), timer;
  function light(i) {
    trip.classList.toggle('lit', i !== null);
    legs.concat(rows, marks).forEach(function (n) { n.classList.toggle('on', i !== null && n.dataset.i.split(' ').indexOf(String(i)) >= 0); });
  }
  function endTour() { clearTimeout(timer); trip.classList.remove('tour'); legs.forEach(function (n) { n.classList.remove('seen'); }); }
  rows.forEach(function (r) {
    ['mouseenter', 'focus', 'click'].forEach(function (t) { r.addEventListener(t, function () { endTour(); light(r.dataset.i); }); });
    ['mouseleave', 'blur'].forEach(function (t) { r.addEventListener(t, function () { light(null); }); });
  });
  marks.forEach(function (m) {
    m.addEventListener('mouseenter', function () { if (m.dataset.i) { endTour(); light(m.dataset.i.split(' ')[0]); } });
    m.addEventListener('mouseleave', function () { light(null); });
  });
  if (!calm) once($('.mapbox', trip), function () {
    var i = 0, last = Math.max.apply(null, rows.map(function (r) { return +r.dataset.i; }));
    trip.classList.add('tour');
    (function next() {
      if (i > last) { light(null); endTour(); return; }
      legs.forEach(function (n) { if (+n.dataset.i === i) n.classList.add('seen'); });
      light(i++); timer = setTimeout(next, 750);
    })();
  });

  // Repair: one button per committed edit
  var rep = $('#repair'), btn = $$('.steps button', rep), run;
  function show(k) {
    $$('.state', rep).forEach(function (g, i) { g.classList.toggle('on', i === k); });
    $$('.pt', rep).forEach(function (g, i) { g.classList.toggle('on', i === k); });
    btn.forEach(function (b, i) { b.setAttribute('aria-pressed', i === k); });
    $$('.live li', rep).forEach(function (l) { l.classList.toggle('fail', l.dataset.ok[k] === '0'); });
    $('.cap', rep).textContent = btn[k].dataset.cap;
  }
  btn.forEach(function (b, i) { b.addEventListener('click', function () { clearTimeout(run); show(i); }); });
  if (!calm) once($('.routes', rep), function () { var k = 0; (function next() { show(k++); if (k < btn.length) run = setTimeout(next, 2200); })(); });

  // Curves: a line follows the pointer and lists every value there
  var tip = $('.tip'), key = {};
  $$('.legend').forEach(function (l) { $$('span', l).forEach(function (s) { key[s.textContent] = $('path', s); }); });
  var NAME = { vp: 'ViewPack', rw: 'ViewPack on Rewrites', sb: 'SyntaxBound', cp: 'CP-SAT', ix: 'Without Index', mv: 'Without Compound Moves' };
  $$('.plot').forEach(function (p) {
    var T = JSON.parse(p.dataset.tip), y = p.dataset.y.split(','), W = p.viewBox.baseVal.width, at = T.length - 1;
    var hair = document.createElementNS('http://www.w3.org/2000/svg', 'path'); hair.setAttribute('class', 'hair'); p.appendChild(hair);
    function draw(i) {
      at = i; var t = T[i], box = p.getBoundingClientRect();
      hair.setAttribute('d', 'M' + t[0] + ' ' + y[0] + 'V' + y[1]); hair.style.display = 'block';
      tip.textContent = ''; var h = document.createElement('p'); h.textContent = t[1]; tip.appendChild(h);
      t[2].forEach(function (v) {
        var r = document.createElement('div'), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), b = document.createElement('b'), n = document.createElement('span');
        s.setAttribute('viewBox', '0 0 18 8'); var l = key[NAME[v[0]]].cloneNode(); l.setAttribute('d', 'M0 4H18'); s.appendChild(l);
        b.textContent = v[1]; n.textContent = NAME[v[0]]; r.appendChild(s); r.appendChild(b); r.appendChild(n); tip.appendChild(r);
      });
      tip.hidden = false;
      var x = box.left + t[0] / W * box.width, w = tip.offsetWidth, left = x + 14 + w > innerWidth - 8 ? x - 14 - w : x + 14;
      tip.style.left = Math.max(8, left) + scrollX + 'px'; tip.style.top = box.top + scrollY + 8 + 'px';
    }
    function hide() { hair.style.display = 'none'; tip.hidden = true; }
    function near(e) { var b = p.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, k = 0; T.forEach(function (t, i) { if (Math.abs(t[0] - x) < Math.abs(T[k][0] - x)) k = i; }); draw(k); }
    p.addEventListener('pointermove', near); p.addEventListener('pointerdown', near); p.addEventListener('pointerleave', hide); p.addEventListener('blur', hide);
    p.addEventListener('keydown', function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); draw(Math.min(T.length - 1, Math.max(0, at + d))); } else if (e.key === 'Escape') hide(); });
  });
})();
