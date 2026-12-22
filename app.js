/* Piscina Clara 2.0.0 — Calculadora de volume de piscina (litros/m³) e dosagem de cloro. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var parse = function (el) {
    if (!el) return NaN;
    var v = String(el.value || '').trim().replace(/\./g, '').replace(',', '.');
    var n = parseFloat(v);
    return isFinite(n) ? n : NaN;
  };
  var fmt = function (n, d) {
    return n.toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  };
  var tiles = function (arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  };

  var modoEl = $('modo');
  var pVol = $('panel-volume');
  var pClo = $('panel-cloro');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var curMode = 'volume';

  function setMode(m) {
    curMode = m === 'cloro' ? 'cloro' : 'volume';
    pVol.hidden = curMode !== 'volume';
    pClo.hidden = curMode !== 'cloro';
    calc();
  }

  function toggleLargura() {
    var formato = $('p-formato').value || 'retangular';
    var largEl = $('p-larg');
    if (largEl) {
      largEl.disabled = formato === 'redonda';
      if (formato === 'redonda') largEl.label = 'Largura (não usada)';
      else largEl.label = 'Largura (m)';
    }
    var compEl = $('p-comp');
    if (compEl) compEl.label = formato === 'redonda' ? 'Diâmetro (m)' : 'Comprimento (m)';
  }

  function calcVolume() {
    toggleLargura();
    var formato = $('p-formato').value || 'retangular';
    var comp = parse($('p-comp'));
    var larg = parse($('p-larg'));
    var prof = parse($('p-prof'));

    if (!(comp > 0) || !(prof > 0) || (formato !== 'redonda' && !(larg > 0))) {
      resMain.textContent = '—';
      resSub.textContent = 'Informe as medidas da piscina em metros para calcular o volume.';
      resGrid.innerHTML = '';
      Kit.show({ mode: 'volume', r: null });
      return;
    }

    var m3 = 0;
    if (formato === 'redonda') m3 = Math.PI * Math.pow(comp / 2, 2) * prof;
    else if (formato === 'oval') m3 = comp * larg * prof * 0.785;
    else m3 = comp * larg * prof;

    var litros = Math.round(m3 * 1000);
    var cloroDia = Math.round((litros / 1000) * 4);
    var horasEncher = litros / (15 * 60); // mangueira doméstica ~15 L/min

    resMain.textContent = fmt(litros, 0) + ' litros';
    resSub.textContent = fmt(m3, 2) + ' m³ de água · manutenção diária sugerida de ' + fmt(cloroDia, 0) + ' g de cloro granulado.';
    resGrid.innerHTML = tiles([
      ['Volume em m³', fmt(m3, 2) + ' m³'],
      ['Cloro manutenção (4 g/mil L)', fmt(cloroDia, 0) + ' g/dia'],
      ['Supercloração (14 g/mil L)', fmt(Math.round((litros / 1000) * 14), 0) + ' g'],
      ['Tempo p/ encher (~15 L/min)', fmt(horasEncher, 1) + ' horas']
    ]);
    Kit.show({
      mode: 'volume',
      peek: fmt(litros, 0) + ' L',
      r: { formato: formato, litros: litros, m3: m3, cloroDia: cloroDia }
    });
  }

  function calcCloro() {
    var litros = parse($('c-litros'));
    var tipo = $('c-tipo').value || 'manutencao';

    if (!(litros > 0)) {
      resMain.textContent = '—';
      resSub.textContent = 'Informe o volume da piscina em litros para ver a dosagem dos produtos.';
      resGrid.innerHTML = '';
      Kit.show({ mode: 'cloro', r: null });
      return;
    }

    var mil = litros / 1000;
    var gPorMil = tipo === 'verde' ? 20 : (tipo === 'choque' ? 14 : 4);
    var algPorMil = tipo === 'manutencao' ? 5 : 7;
    var clarPorMil = tipo === 'manutencao' ? 1.5 : 4;
    var tipoLabel = tipo === 'verde' ? 'água verde' : (tipo === 'choque' ? 'supercloração' : 'manutenção');

    var cloroG = Math.round(mil * gPorMil);
    var algMl = Math.round(mil * algPorMil);
    var clarMl = Math.round(mil * clarPorMil);
    var colheres = Math.round((cloroG / 15) * 10) / 10;

    resMain.textContent = fmt(cloroG, 0) + ' g de cloro';
    resSub.textContent = 'Dosagem para ' + fmt(litros, 0) + ' L (' + tipoLabel + ' · cerca de ' + fmt(colheres, 1) + ' colheres de sopa).';
    resGrid.innerHTML = tiles([
      ['Cloro granulado', fmt(cloroG, 0) + ' g (' + gPorMil + ' g/mil L)'],
      ['Algicida', fmt(algMl, 0) + ' ml (' + algPorMil + ' ml/mil L)'],
      ['Clarificante', fmt(clarMl, 0) + ' ml'],
      ['Faixa ideal de pH', '7,2 a 7,6 antes de clorar']
    ]);
    Kit.show({
      mode: 'cloro',
      peek: fmt(cloroG, 0) + ' g cloro',
      r: { litros: litros, cloroG: cloroG, algMl: algMl, clarMl: clarMl, tipoLabel: tipoLabel }
    });
  }

  function calc() {
    if (curMode === 'cloro') calcCloro();
    else calcVolume();
  }

  function loadExample() {
    if (curMode === 'volume') {
      $('p-formato').value = 'retangular';
      $('p-comp').value = '6';
      $('p-larg').value = '3';
      $('p-prof').value = '1,4';
    } else {
      $('c-litros').value = '25200';
      $('c-tipo').value = 'manutencao';
    }
    calc();
  }

  function clearFields() {
    if (curMode === 'volume') {
      $('p-comp').value = '';
      $('p-larg').value = '';
      $('p-prof').value = '';
    } else {
      $('c-litros').value = '';
    }
    calc();
  }

  if (modoEl) {
    modoEl.addEventListener('change', function (e) { setMode(e.target.value); });
    modoEl.addEventListener('ct-change', function (e) { setMode((e.detail && e.detail.value) || modoEl.value); });
  }
  ['p-formato', 'p-comp', 'p-larg', 'p-prof', 'c-litros', 'c-tipo'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
    el.addEventListener('ct-change', calc);
  });
  $('btn-ex').addEventListener('click', loadExample);
  $('btn-limpar').addEventListener('click', clearFields);

  setTimeout(loadExample, 0);
})();
