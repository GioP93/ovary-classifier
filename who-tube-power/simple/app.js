/* Page behaviour for the WHO Tube Assay power calculator (simple version). */
(function () {
  'use strict';
  var GRID = window.WHO_POWER_GRID, DIFFS = window.WHO_POWER_DIFFS, TABLE = window.WHO_DESIGN_TABLE;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function val(name) { var el = $('input[name="' + name + '"]:checked'); return el ? el.value : null; }

  // ---- menu ----
  function show(i) {
    $$('.nav-link').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-tab') === String(i)); });
    $$('.tab-pane').forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + i); });
  }
  $$('.nav-link').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      show(a.getAttribute('data-tab'));
      try { history.replaceState(null, '', '#tab-' + a.getAttribute('data-tab')); } catch (err) { /* ignore */ }
    });
  });
  var m = /^#tab-(\d)$/.exec(location.hash); if (m) show(m[1]);

  // ---- plot (layout follows Frank's 1000 x 800 ggplot) ----
  var NS = 'http://www.w3.org/2000/svg';
  var COLS = ['#790033', '#dc002e', '#d08a1e', '#2a7f62', '#3b6ea8']; // VBM maroon and red, then ochre, green, blue
  var W = 1000, H = 800, L = 77, R = 993, T = 17, B = 750;
  var X0 = -2.25, X1 = 47.25, Y0 = -5, Y1 = 105;
  function sx(x) { return L + (x - X0) / (X1 - X0) * (R - L); }
  function sy(y) { return B - (y - Y0) / (Y1 - Y0) * (B - T); }
  function el(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function drawPlot() {
    var tv = val('TubeVar'), dv = val('DayVar'), nt = $('#Ntube').value;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H });
    svg.appendChild(el('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }));
    [0, 20, 40, 60, 80, 100].forEach(function (y) { svg.appendChild(el('line', { x1: L, x2: R, y1: sy(y), y2: sy(y), stroke: '#efeadf', 'stroke-width': 1 })); });
    [15, 20, 25, 30].forEach(function (x) {
      svg.appendChild(el('line', { x1: sx(x), x2: sx(x), y1: T, y2: B, stroke: '#8a7f73', 'stroke-width': 1.2, 'stroke-dasharray': '6 6' }));
    });
    svg.appendChild(el('line', { x1: L, x2: R, y1: sy(80), y2: sy(80), stroke: '#dc002e', 'stroke-width': 1.5, 'stroke-dasharray': '6 6' }));
    for (var d = 1; d <= 5; d++) {
      var ys = GRID[tv + '|' + dv + '|' + nt + '|' + d];
      if (!ys) continue;
      var pts = ys.map(function (y, i) { return sx(DIFFS[i]).toFixed(1) + ',' + sy(y).toFixed(1); }).join(' ');
      var line = el('polyline', { points: pts, fill: 'none', stroke: COLS[d - 1], 'stroke-width': 3, 'stroke-linejoin': 'round' });
      line.appendChild(el('title', {}, d + (d === 1 ? ' day' : ' days') + ': ' +
        ys.map(function (y, i) { return DIFFS[i] + '% difference, ' + y + '% power'; }).join('; ')));
      svg.appendChild(line);
    }
    svg.appendChild(el('line', { x1: L, x2: L, y1: T, y2: B, stroke: '#5a5048', 'stroke-width': 1.3 }));
    svg.appendChild(el('line', { x1: L, x2: R, y1: B, y2: B, stroke: '#5a5048', 'stroke-width': 1.3 }));
    [0, 20, 40, 60, 80, 100].forEach(function (y) {
      svg.appendChild(el('line', { x1: L - 6, x2: L, y1: sy(y), y2: sy(y), stroke: '#333', 'stroke-width': 1.2 }));
      svg.appendChild(el('text', { x: L - 9, y: sy(y) + 6, 'text-anchor': 'end', 'font-size': 17, fill: '#5a5048' }, y));
    });
    [0, 10, 20, 30, 40].forEach(function (x) {
      svg.appendChild(el('line', { x1: sx(x), x2: sx(x), y1: B, y2: B + 6, stroke: '#333', 'stroke-width': 1.2 }));
      svg.appendChild(el('text', { x: sx(x), y: B + 25, 'text-anchor': 'middle', 'font-size': 17, fill: '#5a5048' }, x));
    });
    svg.appendChild(el('text', { x: (L + R) / 2, y: B + 46, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 600, fill: '#790033' }, 'Mortality Difference (%)'));
    svg.appendChild(el('text', { x: 0, y: 0, transform: 'translate(22,' + (T + B) / 2 + ') rotate(-90)', 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 600, fill: '#790033' }, 'Power (%)'));
    var lx = 715, ly = 533;
    svg.appendChild(el('rect', { x: lx, y: ly, width: 250, height: 142, fill: '#fff', stroke: '#d9d2c7', 'stroke-width': 1.5, rx: 8 }));
    svg.appendChild(el('text', { x: lx + 6, y: ly + 24, 'font-size': 18, 'font-weight': 600, fill: '#790033' }, 'Number of testing days'));
    for (var i = 0; i < 5; i++) {
      var yy = ly + 46 + i * 20;
      svg.appendChild(el('line', { x1: lx + 8, x2: lx + 24, y1: yy, y2: yy, stroke: COLS[i], 'stroke-width': 3 }));
      svg.appendChild(el('text', { x: lx + 32, y: yy + 6, 'font-size': 17 }, i + 1));
    }
    var box = $('#line'); box.innerHTML = ''; box.appendChild(svg);
  }

  // ---- slider ----
  var slider = $('#Ntube'), out = $('#NtubeOut');
  function moveOut() {
    var f = (slider.value - slider.min) / (slider.max - slider.min);
    out.textContent = slider.value;
    out.style.left = 'calc(' + (f * 100) + '% + ' + (8 - f * 16) + 'px)';
  }
  slider.addEventListener('input', function () { moveOut(); drawPlot(); });

  // ---- sample size table (Frank's results) ----
  function drawTable() {
    var key = val('CalcTubeVar') + '|' + val('CalcDayVar') + '|' + val('CalcTrueDiff');
    var s = TABLE[key], box = $('#AnswerTable');
    if (!s) { box.innerHTML = '<div class="msg">No viable experimental designs with these inputs</div>'; return; }
    var rows = s.split(',').map(function (c) {
      return '<tr><td>' + c.slice(0, -1) + '</td><td>' + c.slice(-1) + '</td></tr>';
    }).join('');
    box.innerHTML = '<table><thead><tr><th>NumberOfTubes</th><th>NumberOfDays</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  $$('input[name="TubeVar"], input[name="DayVar"]').forEach(function (r) { r.addEventListener('change', drawPlot); });
  $$('input[name="CalcTubeVar"], input[name="CalcDayVar"], input[name="CalcTrueDiff"]').forEach(function (r) { r.addEventListener('change', drawTable); });
  moveOut(); drawPlot(); drawTable();
})();
