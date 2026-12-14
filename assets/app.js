(function () {
  'use strict';

  // ---------- 資料 ----------
  var R = window.REVIEWS.map(function (a) {
    return { id: a[0], p: a[1] ? 'Android' : 'iOS', date: a[2], sd: a[3], y: a[4], s: a[5], t: a[6], c: a[7], type: a[8], func: a[9], nat: a[10] };
  });
  var YEARS = ['近1年', '1–2年前', '2–3年前'];
  var NATS = ['抱怨', '稱讚', '建議', '混合'];
  var NL = { '抱怨': '抱怨', '稱讚': '稱讚', '建議': '建議', '混合': '混合（抱怨＋稱讚）' };
  var NC = { '抱怨': '#D98880', '稱讚': '#97B97C', '建議': '#8C9DD6', '混合': '#D4CBC0' };
  var PC = { iOS: '#6A93CC', Android: '#DB8EA8', all: '#7FA592' };
  var PLATS = [['all', '全部'], ['iOS', 'iOS'], ['Android', 'Android'], ['cmp', '兩平臺比較']];
  var TD = {
    '登入與認證': '註冊、登入與身分驗證，包括密碼、生物辨識，以及門號是否為本人、是否需要讀卡機等認證規定',
    '故障與卡頓': '登入後的程式運作，例如閃退、當機、讀取速度、錯誤訊息，以及安裝與更新',
    '資料內容': '健康紀錄本身，例如紀錄是否完整、正確、即時，以及內容是否容易看懂',
    '介面與操作': '功能是否好找、好用，以及資料的呈現方式',
    '功能限制': 'App 能否做到某件事，包括規定上的限制，以及尚未提供的功能',
    '其他': '不屬於上述類型的具體意見，例如客服、隱私或通知',
    '整體評價': '對 App 整體的籠統評價，沒有提到具體面向'
  };
  var FD = [
    ['健康存摺', '就醫、用藥、檢驗檢查、影像、疫苗等健康紀錄'],
    ['眷屬管理', '查詢家人或子女的資料，以及相關授權'],
    ['虛擬健保卡', '虛擬健保卡的申請與使用'],
    ['健保櫃檯', '繳納保費、投保與退保，以及申辦健保卡（含補發）、投保證明等'],
    ['其他功能', '健康幣、醫療院所查詢、通知訊息等'],
    ['App本身', '影響整個 App，不限於單一功能；登入與認證、整體評價都歸於此'],
    ['未指明', '有提到具體內容，但看不出涉及哪項功能']
  ];
  var FEAT = [
    ['健康存摺', '查詢個人就醫、用藥、檢驗檢查及成人預防保健等紀錄', '<rect x="8" y="5" width="16" height="22" rx="2.5"/><path d="M12 11h8M12 15h8M12 19h5"/>'],
    ['眷屬管理', '代為查詢他人（例如長輩或子女）的健康資料', '<circle cx="12.5" cy="11" r="3.6"/><circle cx="21.5" cy="12.5" r="2.8"/><path d="M6 25c0-3.8 2.9-6.6 6.5-6.6S19 21.2 19 25M19.5 18.6c3.1-.4 6 1.8 6 5.6"/>'],
    ['健保櫃檯', '查詢投保與繳費紀錄、線上繳納保費，以及申辦健保卡、投保證明等', '<path d="M6 12l10-5.5L26 12"/><path d="M8.5 13v10M14 13v10M18 13v10M23.5 13v10M6 25.5h20"/>'],
    ['虛擬健保卡', '手機上的健保卡，就醫時出示 QR code 即可掛號、看診，適用於居家醫療、遠距及視訊診療', '<rect x="9.5" y="4" width="13" height="24" rx="2.5"/><path d="M13 10h2.5v2.5H13zM16.5 13.5H19V16h-2.5zM13 16h2.5M16.5 10H19M14 23h4"/>']
  ];
  function countBy(arr, k) { var o = {}; arr.forEach(function (r) { o[r[k]] = (o[r[k]] || 0) + 1; }); return o; }
  function order(k) { var c = countBy(R, k); return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }); }
  var TYPES = order('type'), FUNCS = order('func');
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- 小工具 ----------
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function pct(x) { return (x * 100).toFixed(1) + '%'; }
  function avg(arr) { return arr.length ? arr.reduce(function (a, r) { return a + r.s; }, 0) / arr.length : 0; }
  function lite(c) { return 'color-mix(in srgb,' + c + ' 48%,#fff)'; }
  var gid = 0;
  function stars(x, size, gap) {
    var o = '';
    for (var k = 0; k < 5; k++) {
      var f = Math.max(0, Math.min(1, x - k)), g = 'sg' + (gid++);
      o += '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" style="margin-right:' + gap + 'px" aria-hidden="true"><defs><linearGradient id="' + g + '"><stop offset="' + f + '" stop-color="#EDB04A"/><stop offset="' + f + '" stop-color="#E1E2DA"/></linearGradient></defs><path fill="url(#' + g + ')" d="M12 2.6l2.85 6.05 6.6.78-4.88 4.53 1.3 6.54L12 17.24 6.13 20.5l1.3-6.54L2.55 9.43l6.6-.78z"/></svg>';
    }
    return '<span class="stars" role="img" aria-label="' + x.toFixed(1) + ' 顆星">' + o + '</span>';
  }
  function setStars(el, x) {
    $$('linearGradient', el).forEach(function (g, k) {
      var f = Math.max(0, Math.min(1, x - k));
      g.children[0].setAttribute('offset', f); g.children[1].setAttribute('offset', f);
    });
  }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  // 數字快速跑動
  function tween(from, to, dur, step) {
    if (REDUCE || from === to) { step(to); return; }
    var t0 = null;
    function f(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      step(from + (to - from) * ease(p));
      if (p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  function natShare(arr) { return { c: countBy(arr, 'nat'), n: arr.length }; }
  // 甜甜圈：用遮罩從 12 點方向順時針畫一圈
  function donut(arr, size, w) {
    var ns = natShare(arr), r = (size - w) / 2, C = 2 * Math.PI * r, off = 0, o = '', m = 'dm' + (gid++), h = size / 2;
    NATS.forEach(function (k) {
      var f = ns.n ? (ns.c[k] || 0) / ns.n : 0;
      if (f <= 0) return;
      o += '<circle cx="' + h + '" cy="' + h + '" r="' + r + '" fill="none" stroke="' + NC[k] + '" stroke-width="' + w + '" stroke-dasharray="' + (f >= 0.9999 ? C : Math.max(f * C - 2, 0.6)) + ' ' + C + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 ' + h + ' ' + h + ')" data-tip="' + NL[k] + '：' + fmt(ns.c[k]) + ' 則"/>';
      off += f * C;
    });
    // 中央顯示占比最高的性質
    var lead = NATS.slice().sort(function (a, b) { return (ns.c[b] || 0) - (ns.c[a] || 0); })[0];
    var top = ns.n ? (ns.c[lead] || 0) / ns.n * 100 : 0;
    var fs = Math.round(size / 5.5), ls = Math.max(11, Math.round(size / 8.5));
    return '<svg class="donut" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + lead + '占 ' + Math.round(top) + '%"><defs><mask id="' + m + '"><circle class="sweep" cx="' + h + '" cy="' + h + '" r="' + r + '" fill="none" stroke="#fff" stroke-width="' + (w + 4) + '" stroke-dasharray="' + C + ' ' + C + '" stroke-dashoffset="' + (REDUCE ? 0 : C) + '" transform="rotate(-90 ' + h + ' ' + h + ')"/></mask></defs><g mask="url(#' + m + ')">' + o + '</g>' +
      '<text class="dn" data-to="' + top + '" x="50%" y="' + (h - ls * 0.45) + '" text-anchor="middle" dominant-baseline="central" font-family="Inter,sans-serif" font-weight="600" font-size="' + fs + '" fill="#24302A">' + (REDUCE ? Math.round(top) : 0) + '%</text>' +
      '<text x="50%" y="' + (h + fs * 0.62) + '" text-anchor="middle" dominant-baseline="central" font-size="' + ls + '" fill="' + NC[lead] + '" font-weight="700">' + lead + '</text></svg>';
  }
  function legend(arr, cols) {
    var ns = natShare(arr);
    return '<div class="lg" style="grid-template-columns:' + Array(cols + 1).join('auto auto ') + '">' + NATS.map(function (k) {
      return '<span data-tip="' + NL[k] + '：' + fmt(ns.c[k] || 0) + ' 則"><i style="background:' + NC[k] + '"></i><em>' + NL[k].replace(/（.*）/, '<wbr><small>$&</small>') + '</em></span><b>' + (ns.n ? pct((ns.c[k] || 0) / ns.n) : '0.0%') + '</b>';
    }).join('') + '</div>';
  }
  // 播放：長條長出來、甜甜圈繞一圈、中央百分比跑動
  function play(root, opts) {
    opts = opts || {};
    var bars = $$('[data-w]', root);
    if (REDUCE) { bars.forEach(function (b) { b.style.width = b.dataset.w; b.style.height && 0; }); }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        bars.forEach(function (b, i) {
          b.style.transitionDelay = (opts.noStagger ? 0 : Math.min(i, 14) * 28) + 'ms';
          if (b.dataset.h) b.style.height = b.dataset.h; else b.style.width = b.dataset.w;
        });
        $$('.sweep', root).forEach(function (c) { c.style.strokeDashoffset = 0; });
      });
    });
    $$('.dn', root).forEach(function (t) {
      var to = +t.dataset.to;
      tween(0, to, 900, function (v) { t.textContent = Math.round(v) + '%'; });
    });
  }
  function icon(path, size, stroke) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" fill="none" stroke="' + stroke + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>'; }
  var PHONE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/></svg>';
  var CHAT = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4E7462" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>';
  var STAR = '<svg width="24" height="24" viewBox="0 0 24 24" fill="#EDB04A" aria-hidden="true"><path d="M12 2.6l2.85 6.05 6.6.78-4.88 4.53 1.3 6.54L12 17.24 6.13 20.5l1.3-6.54L2.55 9.43l6.6-.78z"/></svg>';

  // ---------- 首頁、總覽（固定內容） ----------
  $('#feat').innerHTML = FEAT.map(function (f) {
    return '<div class="glass lift"><div class="ic">' + icon(f[2], 28, '#4E7462') + '</div><b>' + f[0] + '</b><span>' + keep2(f[1]) + '</span></div>';
  }).join('');
  function years(arr, color) {
    var c = [0, 0, 0]; arr.forEach(function (r) { c[r.y]++; });
    var m = Math.max.apply(null, c) || 1;
    return '<div class="yc">' + YEARS.map(function (y, i) {
      return '<div><em class="n">' + fmt(c[i]) + '</em><i style="height:0;background:' + color + '" data-h="' + (c[i] / m * 56) + 'px" data-w="1"></i><span>' + y + '</span></div>';
    }).join('') + '</div>';
  }
  function renderOverview() {
  $('#ov').innerHTML = [['iOS', 'App Store'], ['Android', 'Google Play']].map(function (pp) {
    var s = R.filter(function (r) { return r.p === pp[0]; }), a = avg(s);
    return '<div class="glass lift"><div class="pfh"><span class="pi" style="background:' + PC[pp[0]] + '">' + PHONE + '</span><b>' + pp[0] + '</b><span>' + pp[1] + '</span></div><div class="pfb">' +
      '<div class="pfr"><div><div class="k">評論數</div><div class="big n">' + fmt(s.length) + '</div></div><div><div class="k">平均星等</div><div style="display:flex;align-items:center;gap:12px"><span class="big n">' + a.toFixed(1) + '</span>' + stars(a, 20, 3) + '</div></div></div>' +
      '<div class="hr"></div><div class="k">評論性質</div><div class="don">' + donut(s, 110, 15) + legend(s, 1) + '</div>' +
      '<div class="k" style="margin-top:20px">各年度則數</div>' + years(s, PC[pp[0]]) + '</div></div>';
  }).join('');
  }
  renderOverview();


  // ---------- 狀態 ----------
  var st = { plat: 'all', years: [], nats: [], type: null, seed: 0, sort: 'new', page: 1 };
  var prev = { n: 0, a: 0 };
  function base() {
    return R.filter(function (r) {
      return (st.plat === 'all' || st.plat === 'cmp' || r.p === st.plat) &&
        (!st.years.length || st.years.indexOf(r.y) > -1) &&
        (!st.nats.length || st.nats.indexOf(r.nat) > -1);
    });
  }
  function current() { var b = base(); return st.type ? b.filter(function (r) { return r.type === st.type; }) : b; }

  // ---------- 篩選器 ----------
  var openDD = null;
  function ddHTML(key, label, value, opts, radio) {
    var on = value !== '全部';
    return '<div class="dd' + (on ? ' on' : '') + '" data-dd="' + key + '"><button type="button" aria-haspopup="true" aria-expanded="' + (openDD === key) + '"><span class="l">' + label + '</span><span class="v">' + value + '</span></button>' +
      (openDD === key ? '<div class="menu" role="menu">' + opts.map(function (o) {
        return '<button type="button" class="opt" data-opt="' + key + '" data-val="' + o[0] + '"><span class="cb' + (radio ? ' radio' : '') + (o[2] ? ' on' : '') + '"></span>' + o[1] + '</button>';
      }).join('') + '</div>' : '') + '</div>';
  }
  function summary(list, names) { return !list.length ? '全部' : list.length === 1 ? names(list[0]) : '已選 ' + list.length + ' 項'; }
  function renderFilters() {
    var platV = PLATS.filter(function (p) { return p[0] === st.plat; })[0][1];
    var yV = summary(st.years, function (i) { return YEARS[i]; });
    var nV = summary(st.nats, function (k) { return k; });
    $('#filters').innerHTML =
      ddHTML('plat', '平臺', platV, PLATS.map(function (p) { return [p[0], p[1], st.plat === p[0]]; }), true) +
      ddHTML('years', '年度', yV, [['all', '全部', !st.years.length]].concat(YEARS.map(function (y, i) { return [String(i), y, st.years.indexOf(i) > -1]; }))) +
      ddHTML('nats', '評論性質', nV, [['all', '全部', !st.nats.length]].concat(NATS.map(function (k) { return [k, NL[k], st.nats.indexOf(k) > -1]; }))) +
      '<button type="button" class="reset" data-act="reset">重設</button>';
  }
  function chipsHTML() {
    var c = [];
    if (st.plat !== 'all') c.push(['plat', st.plat, st.plat === 'cmp' ? '兩平臺比較' : st.plat]);
    st.years.slice().sort().forEach(function (i) { c.push(['years', String(i), YEARS[i]]); });
    NATS.forEach(function (k) { if (st.nats.indexOf(k) > -1) c.push(['nats', k, NL[k]]); });
    if (st.type) c.push(['type', st.type, st.type]);
    if (!c.length) return '';
    return '目前檢視' + c.map(function (x) { return '<button type="button" class="chip" data-chip="' + x[0] + '" data-val="' + x[1] + '" aria-label="移除 ' + x[2] + '">' + x[2] + '<i>✕</i></button>'; }).join('');
  }
  function removeChip(k, val) {
    if (k === 'plat') st.plat = 'all';
    if (k === 'years') st.years = st.years.filter(function (i) { return String(i) !== val; });
    if (k === 'nats') st.nats = st.nats.filter(function (x) { return x !== val; });
    if (k === 'type') st.type = null;
  }

  // ---------- 圖表 ----------
  // anim=true：長條從 0 長出來；false：直接顯示（只換選取狀態時用）
  function bw(w, anim) { return anim && !REDUCE ? 'width:0" data-w="' + w + '%' : 'width:' + w + '%'; }
  var LEGS = '<span class="legs"><span><i style="background:var(--ios)"></i>iOS</span><span><i style="background:var(--and)"></i>Android</span></span>';
  function sortKeys(arr, key, keys) { var c = countBy(arr, key); return keys.slice().sort(function (a, b) { return (c[b] || 0) - (c[a] || 0) || keys.indexOf(a) - keys.indexOf(b); }); }
  function dualRows(arr, key, keys, sel, clickable, anim, light) {
    keys = sortKeys(arr, key, keys);
    var by = { iOS: [], Android: [] };
    arr.forEach(function (r) { by[r.p].push(r); });
    var sh = {}, cnt = {}, mx = 0;
    ['iOS', 'Android'].forEach(function (p) {
      cnt[p] = countBy(by[p], key); sh[p] = {};
      keys.forEach(function (k) { sh[p][k] = by[p].length ? (cnt[p][k] || 0) / by[p].length : 0; mx = Math.max(mx, sh[p][k]); });
    });
    mx = mx || 1;
    var c1 = light ? lite(PC.iOS) : PC.iOS, c2 = light ? lite(PC.Android) : PC.Android;
    var h = '<div class="th g4"><span></span><span class="hint">占該平臺評論比例</span><span class="tr">iOS</span><span class="tr">Android</span></div>';
    keys.forEach(function (k) {
      var a = sh.iOS[k], b = sh.Android[k];
      var cls = 'row g4' + (clickable ? ' click' : '') + (sel === k ? ' sel' : (sel ? ' dim' : ''));
      h += '<div class="' + cls + '"' + (clickable ? ' data-type="' + k + '" role="button" tabindex="0" aria-pressed="' + (sel === k) + '"' : '') + '><span class="lab">' + k + '</span><div class="dual">' +
        '<i style="background:' + c1 + ';' + bw(a / mx * 100, anim) + '" data-tip="' + k + '｜iOS ' + fmt(cnt.iOS[k] || 0) + ' 則（' + pct(a) + '）"></i>' +
        '<i style="background:' + c2 + ';' + bw(b / mx * 100, anim) + '" data-tip="' + k + '｜Android ' + fmt(cnt.Android[k] || 0) + ' 則（' + pct(b) + '）"></i></div>' +
        '<span class="tr n">' + pct(a) + '</span><span class="tr n mu">' + pct(b) + '</span></div>';
    });
    return h;
  }
  function singleRows(arr, key, keys, sel, clickable, rating, color, anim) {
    keys = sortKeys(arr, key, keys);
    var cnt = countBy(arr, key), mx = 0, sum = {};
    keys.forEach(function (k) { mx = Math.max(mx, cnt[k] || 0); sum[k] = 0; });
    arr.forEach(function (r) { sum[r[key]] += r.s; });
    mx = mx || 1;
    var G = rating ? 'g4' : 'g3';
    var h = '<div class="th ' + G + '"><span></span><span></span><span class="tr">則數</span>' + (rating ? '<span class="tr">平均星等</span>' : '') + '</div>';
    keys.forEach(function (k) {
      var c = cnt[k] || 0;
      var cls = 'row ' + G + (clickable ? ' click' : '') + (sel === k ? ' sel' : (sel ? ' dim' : ''));
      h += '<div class="' + cls + '"' + (clickable ? ' data-type="' + k + '" role="button" tabindex="0" aria-pressed="' + (sel === k) + '"' : '') + '><span class="lab">' + k + '</span><div class="sb"><i style="background:' + color + ';' + bw(c / mx * 100, anim) + '" data-tip="' + k + '｜' + fmt(c) + ' 則（' + (arr.length ? pct(c / arr.length) : '0.0%') + '）"></i></div>' +
        '<span class="tr n">' + fmt(c) + '</span>' + (rating ? '<span class="sc">' + (c ? '<em>★</em>' + (sum[k] / c).toFixed(1) : '–') + '</span>' : '') + '</div>';
    });
    return h;
  }

  // ---------- 評論卡 ----------
  function pick(arr, n, seed) {
    var a = arr.slice(), s = seed * 9301 + 49297 + arr.length;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a.slice(0, n);
  }
  function natTag(n) { return '<span class="nt" style="color:' + NC[n] + '"><i style="background:' + NC[n] + '"></i>' + n + '</span>'; }
  // 定義文字最後兩個字綁在一起，避免最後一行只剩一個字（不依賴瀏覽器支援）
  function keep2(t) { return t.length > 3 ? t.slice(0, -2) + '<span class="nw2">' + t.slice(-2) + '</span>' : t; }
  function card(r, i) {
    return '<article class="rv lift fade" style="animation-delay:' + (i * 70) + 'ms"><div class="meta">' + stars(r.s, 13, 1) + '<span>' + r.p + '</span><span class="n">' + esc(r.date) + '</span></div>' +
      (r.t ? '<div class="rt">' + esc(r.t) + '</div>' : '') + '<div class="rb">' + esc(r.c) + '</div><button type="button" class="more" hidden>展開全文</button>' +
      '<div class="tags"><span>' + r.type + '</span><span>' + r.func + '</span>' + natTag(r.nat) + '</div></article>';
  }

  // ---------- 評論分析 ----------
  // mode：'all' 全部重畫並播放；'type' 只換選取類型（左邊不重長）；'cards' 只換評論卡
  function renderAnalysis(mode) {
    mode = mode || 'all';
    renderFilters();
    $('#chips').innerHTML = chipsHTML();
    var b = base(), ks = current(), body = $('#an-body');
    if (!ks.length) {
      body.innerHTML = '<div class="glass empty">沒有符合篩選條件的評論。<br><button type="button" class="btn" data-act="reset" style="margin-top:14px">重設篩選</button></div>';
      prev = { n: 0, a: 0 };
      return;
    }
    if (mode === 'cards') { $('#revs').innerHTML = pick(ks, 3, st.seed).map(card).join(''); markMore(body); return; }
    var a = avg(ks);
    var h = '<div class="kpi"><div class="glass lift"><span class="kic">' + CHAT + '</span><div><div class="k">評論數</div><div class="mid n" id="k-n">' + fmt(prev.n) + '</div></div></div>' +
      '<div class="glass lift"><span class="kic">' + STAR + '</span><div><div class="k">平均星等</div><div style="display:flex;align-items:center;gap:10px;flex-wrap:nowrap"><span class="mid n" id="k-a">' + prev.a.toFixed(1) + '</span><span id="k-s">' + stars(prev.a, 16, 2) + '</span></div></div></div>' +
      '<div class="glass lift">' + donut(ks, 88, 12) + '<div><div class="k">評論性質</div>' + legend(ks, 2) + '</div></div></div>';
    var animL = mode === 'all', L, Rr, lg = '', light = !!st.type;
    if (st.plat === 'cmp') {
      L = dualRows(b, 'type', TYPES, st.type, true, animL, false);
      Rr = dualRows(ks, 'func', FUNCS, null, false, true, light);
      lg = LEGS;
    } else {
      var col = PC[st.plat];
      L = singleRows(b, 'type', TYPES, st.type, true, true, col, animL);
      Rr = singleRows(ks, 'func', FUNCS, null, false, false, light ? lite(col) : col, true);
    }
    var def = st.type ? '<div class="defbox"><b>' + st.type + '</b><span>' + keep2(TD[st.type]) + '</span></div>' : '';
    h += '<div class="panel"><div class="glass lift"><div class="ph"><b>問題類型</b><button type="button" class="info" data-act="modal" aria-label="分類說明">i</button>' + lg + '</div>' + L + '</div>' +
      '<div class="glass lift"><div class="ph"><b>涉及功能</b>' + lg + '</div>' + def + Rr + '</div></div>';
    h += '<div class="rvh"><h2>使用者怎麼說</h2>' + '<span class="pop-wrap"><button type="button" class="info" data-act="datenote" aria-label="日期說明" aria-expanded="false">i</button><span class="pop" role="note" hidden>App Store 較早的評論僅顯示<span class=\"nw\">「1年前」</span><span class=\"nw\">「2年前」</span>，<br>未提供確切日期。</span></span>' + '<button type="button" class="btn" data-act="shuffle" style="margin-left:auto"><svg class="ri" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 21v-5h-5"/></svg>換一批</button></div>' +
      '<div class="revs" id="revs">' + pick(ks, 3, st.seed).map(card).join('') + '</div>' +
      '<div class="cta"><a class="btn p" href="#reviews">查看全部評論（' + fmt(ks.length) + ' 則）</a></div>';
    body.innerHTML = h;
    play(body);
    var from = prev;
    tween(from.n, ks.length, 650, function (v) { $('#k-n').textContent = fmt(v); });
    tween(from.a, a, 650, function (v) { $('#k-a').textContent = v.toFixed(1); setStars($('#k-s'), v); });
    prev = { n: ks.length, a: a };
    markMore(body);
    if (typeof watchKpi === 'function') watchKpi();
  }
  function markMore(root) {
    requestAnimationFrame(function () {
      $$('.rv', root).forEach(function (el) {
        var b = $('.rb', el);
        if (b.scrollHeight > b.clientHeight + 2) $('.more', el).hidden = false;
      });
    });
  }

  // ---------- 全部評論頁 ----------
  var PER = 20;
  function renderList() {
    var ks = current().slice();
    var cmp = {
      'new': function (x, y) { return y.sd.localeCompare(x.sd) || x.id.localeCompare(y.id); },
      'old': function (x, y) { return x.sd.localeCompare(y.sd) || x.id.localeCompare(y.id); },
      'low': function (x, y) { return x.s - y.s || y.sd.localeCompare(x.sd); },
      'high': function (x, y) { return y.s - x.s || y.sd.localeCompare(x.sd); }
    }[st.sort];
    ks.sort(cmp);
    var pages = Math.max(1, Math.ceil(ks.length / PER));
    st.page = Math.min(st.page, pages);
    $('#list-count').textContent = '共 ' + fmt(ks.length) + ' 則';
    $('#list-count').classList.add('n');
    $('#list-chips').innerHTML = chipsHTML();
    $('#sort').value = st.sort;
    var rows = ks.slice((st.page - 1) * PER, st.page * PER);
    $('#tbl').innerHTML = '<thead><tr><th style="width:110px">日期</th><th style="width:70px">平臺</th><th style="width:96px">星等</th><th style="width:110px">問題類型</th><th style="width:106px">涉及功能</th><th style="width:78px">性質</th><th>評論</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (r) {
        return '<tr><td class="nw n">' + esc(r.date) + '</td><td class="nw">' + r.p + '</td><td class="nw">' + stars(r.s, 12, 1) + '</td><td class="nw">' + r.type + '</td><td class="nw">' + r.func + '</td><td class="nw">' + natTag(r.nat) + '</td><td class="txt">' + (r.t ? '<b>' + esc(r.t) + '</b>\n' : '') + esc(r.c) + '</td></tr>';
      }).join('') : '<tr><td colspan="7" class="empty">沒有符合篩選條件的評論。</td></tr>') + '</tbody>';
    var p = st.page, list = [];
    for (var i = 1; i <= pages; i++) { if (i === 1 || i === pages || Math.abs(i - p) <= 1) list.push(i); else if (list[list.length - 1] !== '…') list.push('…'); }
    $('#pgn').innerHTML = '<button type="button" data-page="' + (p - 1) + '"' + (p === 1 ? ' disabled' : '') + ' aria-label="上一頁">‹</button>' +
      list.map(function (x) { return x === '…' ? '<span>…</span>' : '<button type="button" data-page="' + x + '"' + (x === p ? ' class="on" aria-current="page"' : '') + '>' + x + '</button>'; }).join('') +
      '<button type="button" data-page="' + (p + 1) + '"' + (p === pages ? ' disabled' : '') + ' aria-label="下一頁">›</button>';
  }

  // ---------- 分類說明 ----------
  $('#modal-body').innerHTML =
    '<div><h3>問題類型</h3>' + Object.keys(TD).map(function (k) { return '<div class="it"><b>' + k + '</b><span>' + keep2(TD[k]) + '</span></div>'; }).join('') + '</div>' +
    '<div><h3>涉及功能</h3>' + FD.map(function (f) { return '<div class="it"><b>' + f[0] + '</b><span>' + keep2(f[1]) + '</span></div>'; }).join('') + '</div>';
  var lastFocus = null;
  function openModal() { lastFocus = document.activeElement; $('#modal').hidden = false; $('#modal .x').focus(); }
  function closeModal() { $('#modal').hidden = true; if (lastFocus) lastFocus.focus(); }

  // ---------- 捲動到區塊（標題停在導覽列下方一點） ----------
  function goTo(id, smooth) {
    var y = 0;
    if (id !== 'top') {
      var h2 = $('#' + id + ' h2');
      y = h2.getBoundingClientRect().top + window.scrollY - $('.hd').offsetHeight - 28;
    }
    window.scrollTo({ top: Math.max(0, y), behavior: smooth && !REDUCE ? 'smooth' : 'auto' });
  }

  // 從主選單再次點選時，重新播放該區塊的動畫
  function replay(id) {
    setTimeout(function () {
      if (id === 'overview') { renderOverview(); play($('#ov')); }
      if (id === 'analysis') { prev = { n: 0, a: 0 }; renderAnalysis(); }
    }, REDUCE ? 0 : 250);
  }

  // ---------- 路由 ----------
  var inList = false;
  function route() {
    var list = location.hash === '#reviews';
    $('#main-view').hidden = list;
    $('#list-view').hidden = !list;
    if (list) { inList = true; renderList(); window.scrollTo(0, 0); }
    else if (inList) { inList = false; renderAnalysis(); }
    updateNav();
  }

  // ---------- 事件 ----------
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.pop-wrap')) Array.prototype.forEach.call(document.querySelectorAll('.pop'), function (p) { if (!p.hidden) { p.hidden = true; p.previousElementSibling.setAttribute('aria-expanded', 'false'); } });
    var t = e.target;
    var go = t.closest('[data-go]');
    if (go) {
      e.preventDefault();
      var id = go.dataset.go;
      if (location.hash === '#reviews') { history.pushState(null, '', '#' + id); route(); setTimeout(function () { goTo(id, false); replay(id); }, 0); }
      else { history.replaceState(null, '', '#' + id); goTo(id, true); replay(id); }
      return;
    }
    var ddb = t.closest('.dd > button');
    if (ddb) { var key = ddb.parentNode.dataset.dd; openDD = openDD === key ? null : key; renderFilters(); return; }
    var opt = t.closest('[data-opt]');
    if (opt) {
      var k = opt.dataset.opt, val = opt.dataset.val;
      if (k === 'plat') { st.plat = val; openDD = null; }
      else {
        var arr = k === 'years' ? st.years : st.nats;
        var v2 = val === 'all' ? null : (k === 'years' ? +val : val);
        if (v2 === null) arr.length = 0;
        else { var ix = arr.indexOf(v2); if (ix > -1) arr.splice(ix, 1); else arr.push(v2); }
        if (arr.length === (k === 'years' ? 3 : 4)) arr.length = 0;
      }
      st.page = 1; renderAnalysis(); return;
    }
    if (openDD && !t.closest('.dd')) { openDD = null; renderFilters(); }
    var chip = t.closest('[data-chip]');
    if (chip) {
      var wasType = chip.dataset.chip === 'type';
      removeChip(chip.dataset.chip, chip.dataset.val); st.page = 1;
      if (location.hash === '#reviews') renderList(); else renderAnalysis(wasType ? 'type' : 'all');
      return;
    }
    var act = t.closest('[data-act]');
    if (act) {
      var a = act.dataset.act;
      if (a === 'reset') { st.plat = 'all'; st.years = []; st.nats = []; st.type = null; openDD = null; renderAnalysis(); }
      if (a === 'modal') openModal();
      if (a === 'datenote') {
        var pp = act.parentNode.querySelector('.pop'), hd = act.closest('.ah,.rvh');
        pp.style.setProperty('--ax', (act.getBoundingClientRect().left - hd.getBoundingClientRect().left + 5) + 'px');
        pp.hidden = !pp.hidden; act.setAttribute('aria-expanded', String(!pp.hidden));
      }
      if (a === 'shuffle') { st.seed++; renderAnalysis('cards'); }
      return;
    }
    var row = t.closest('[data-type]');
    if (row) { st.type = st.type === row.dataset.type ? null : row.dataset.type; st.page = 1; renderAnalysis('type'); return; }
    var more = t.closest('.more');
    if (more) { var rv = more.closest('.rv'); rv.classList.toggle('open'); more.textContent = rv.classList.contains('open') ? '收合' : '展開全文'; return; }
    if (t.closest('[data-close]')) { closeModal(); return; }
    var pg = t.closest('[data-page]');
    if (pg && !pg.disabled) { st.page = +pg.dataset.page; renderList(); $('#list-view').scrollIntoView(); return; }
    if (t.closest('#back')) {
      e.preventDefault(); history.pushState(null, '', '#analysis'); route();
      setTimeout(function () { goTo('analysis', false); }, 0);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if (openDD) { openDD = null; renderFilters(); } }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-type]')) { e.preventDefault(); e.target.click(); }
  });
  $('#sort').addEventListener('change', function () { st.sort = this.value; st.page = 1; renderList(); });

  // 提示框
  var tip = $('#tip'), tipTimer = null;
  document.addEventListener('mousemove', function (e) {
    var el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) { if (!tipTimer) tip.hidden = true; return; }
    tip.textContent = el.getAttribute('data-tip');
    tip.hidden = false;
    tip.style.left = e.clientX + 'px';
    tip.style.top = e.clientY + 'px';
  });
  document.addEventListener('touchstart', function (e) {
    var el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) return;
    var t0 = e.touches[0];
    tip.textContent = el.getAttribute('data-tip');
    tip.hidden = false;
    tip.style.left = Math.min(Math.max(t0.clientX, 90), window.innerWidth - 90) + 'px';
    tip.style.top = t0.clientY + 'px';
    clearTimeout(tipTimer);
    tipTimer = setTimeout(function () { tip.hidden = true; tipTimer = null; }, 1800);
  }, { passive: true });

  // 導覽列標示目前區塊
  function updateNav() {
    var cur = 'top';
    if (location.hash === '#reviews') cur = 'analysis';
    else ['overview', 'analysis'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top < 160) cur = id;
    });
    $$('.nav a').forEach(function (a) { a.classList.toggle('cur', a.dataset.sec === cur); });
  }
  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', route);

  // 起始
  renderAnalysis();
  anAway = true; watchKpi();
  // 每次捲動離開後再捲回來，就重新播放該區塊的動畫
  (function () {
    if (!('IntersectionObserver' in window)) { play($('#ov')); return; }
    function watch(el, onEnter) {
      var away = true;
      new IntersectionObserver(function (es) {
        var e = es[0];
        // 大部分離開畫面算「離開」，回來超過一半再播放
        if (e.intersectionRatio >= 0.45) {
          if (away) { away = false; onEnter(); }
        } else if (e.intersectionRatio < 0.2) { away = true; }
      }, { threshold: [0, 0.1, 0.2, 0.3, 0.45, 0.6] }).observe(el);
    }
    watch($('#ov'), function () { renderOverview(); play($('#ov')); });
  })();
  // 評論分析：以評論數、星等、甜甜圈那一列為觸發點
  var anAway, anIO;
  function watchKpi() {
    if (!('IntersectionObserver' in window)) return;
    if (anIO) anIO.disconnect();
    var el = $('#an-body .kpi');
    if (!el) return;
    anIO = new IntersectionObserver(function (es) {
      var e = es[0];
      if (!e.isIntersecting) { anAway = true; return; }
      if (e.intersectionRatio >= 0.6 && anAway) {
        anAway = false;
        if (location.hash === '#reviews' || openDD) return;
        prev = { n: 0, a: 0 }; renderAnalysis();
      }
    }, { threshold: [0, 0.6] });
    anIO.observe(el);
  }
  route();
  if (/^#(overview|analysis)$/.test(location.hash)) setTimeout(function () { goTo(location.hash.slice(1), false); }, 50);
})();
