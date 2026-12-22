/* Figura interativa do Piscina Clara — estilo Kit Claro 2.0.0. */
(function () {
  'use strict';
  var fig = function (inner, box) {
    var el = document.getElementById('fig');
    if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 140') + '">' + inner + '</svg>';
  };
  var R = function (x, y, w, h, c, r) {
    var rw = Math.max(0, w);
    var rad = r == null ? 8 : Math.min(r, rw / 2, h / 2);
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + rad.toFixed(1) + '" class="' + c + '"/>';
  };
  var X = function (x, y, s, c, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>';
  };
  var num = function (n, d) { return n.toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };

  function drawVolume(r) {
    var s = R(80, 14, 320, 90, 'fs', 18) + R(92, 26, 296, 66, 'f1', 12);
    if (!r || !r.litros) {
      s += X(240, 128, 'Volume em litros, m³ e dosagem base de cloro', '', 'middle');
      return fig(s, '480 140');
    }
    var rad = r.formato === 'redonda' ? 45 : (r.formato === 'oval' ? 38 : 14);
    var bw = r.formato === 'redonda' ? 110 : 320;
    var bx = (480 - bw) / 2;
    s = R(bx, 12, bw, 90, 'fs', rad) + R(bx + 10, 22, bw - 20, 70, 'f1', Math.max(8, rad - 6));
    s += X(240, 128, num(r.litros, 0) + ' L (' + num(r.m3, 1) + ' m³) · Cloro diário ' + num(r.cloroDia, 0) + ' g', '', 'middle');
    fig(s, '480 140');
  }

  function drawCloro(r) {
    var s = R(0, 16, 480, 44, 'fs', 12) + R(0, 78, 480, 44, 'fs', 12);
    if (!r || !r.litros) {
      s += R(6, 22, 320, 32, 'f1', 8) + R(6, 84, 180, 32, 'f2', 8);
      s += X(10, 12, 'Cloro granulado (g)', '', 'start') + X(10, 74, 'Algicida + Clarificante (ml)', '', 'start');
      return fig(s, '480 140');
    }
    var W = 468;
    var w1 = Math.max(16, Math.min(W, (r.cloroG / Math.max(r.cloroG, 400)) * W));
    var w2 = Math.max(16, Math.min(W, (r.algMl / Math.max(r.algMl, 200)) * W));
    s += R(6, 22, w1, 32, 'f1', 8);
    s += X(10, 12, 'Cloro granulado: ' + num(r.cloroG, 0) + ' g (' + r.tipoLabel + ')', 'd', 'start');
    s += R(6, 84, w2, 32, 'f2', 8);
    s += X(10, 74, 'Algicida: ' + num(r.algMl, 0) + ' ml · Clarificante: ' + num(r.clarMl, 0) + ' ml', '', 'start');
    fig(s, '480 140');
  }

  Kit.onCalc(function (d) {
    if (!d) return;
    if (d.mode === 'cloro') drawCloro(d.r);
    else drawVolume(d.r);
  });
})();
