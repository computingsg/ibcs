/* The lab of A1.2.2 (Blk 1 #02-02): the picture desk. It lays one photo with more or fewer mats and with more or fewer
   bits for each, and shows what is stored: one layer of 0s and 1s for each bit. The pages lay a cup of 12 by 8 mats
   with 1 to 4 bits, and one more picture that is 16 mats wide. No setting of this lab has one of those sizes. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var K = node ? require('../labkit.js') : root.SSBD_LABKIT.kit, num = K.num, many = K.many;

  function run(S) { // mats: one bit for each of them makes a layer. Every row has a multiple of eight mats
    var mats = S.w * S.h;
    return { mats: mats, layer: mats / 8, bits: mats * S.b, bytes: mats * S.b / 8 };
  }
  var TIMES = '\u00a0\u00d7\u00a0';
  function size(S) { return S.w + TIMES + S.h + ' mats, ' + many(S.b, 'bit', 'bits') + ' for each'; }

  // ---------- the photo: how light it is, from 0 to 1, at 192 by 144 points. Its measures are mats of the finest picture, 64 by 48 ----------
  var FINE = 3, photo = null, WINDOWS = ['1011', '0110', '1101', '0011', '1110', '0101', '1011', '0110'];
  function light(x, y) {
    function at(l, t, w, h) { return x >= l && x < l + w && y >= t && y < t + h; }
    function lit(l, t, floors) { // the windows of a block: four on each floor, 2 by 2 mats
      var i = Math.floor((x - l) / 4), k = Math.floor((y - t) / 4);
      return i >= 0 && i < 4 && k >= 0 && k < floors && x - l - 4 * i < 2 && y - t - 4 * k < 2 ? (WINDOWS[(k + l) % 8].charAt(i) === '1' ? 0.97 : 0.27) : 0;
    }
    var d = Math.sqrt((x - 32) * (x - 32) + (y - 33) * (y - 33));
    if (at(0, 46, 64, 2) || at(26, 41, 5, 1) || at(25, 42, 7, 2) || at(28, 44, 1, 2) || at(36, 42, 3, 1) || at(35, 43, 5, 2) || at(37, 45, 1, 1)) return 0.03;   // the ground and two trees
    if (at(4, 8, 18, 40)) return lit(6, 12, 8) || 0.1;
    if (at(42, 20, 18, 28)) return lit(44, 24, 5) || 0.1;
    if (at(7, 5, 5, 3) || at(15, 6, 4, 2) || at(47, 17, 5, 3)) return 0.1;                    // water tanks and a lift room
    if (at(27, 17, 2, 1) || at(26, 16, 1, 1) || at(29, 16, 1, 1) || at(35, 13, 2, 1) || at(34, 12, 1, 1) || at(37, 12, 1, 1)) return 0.02;   // two birds
    if (d < 4) return 1;                                                                         // the sun
    return Math.min(0.9, 0.17 + 0.0155 * y + 0.16 * Math.max(0, 1 - d / 20));
  }
  // the number of each mat: the light that falls on it, as the nearest of the steps that its bits can name
  function numbers(S) {
    var top = Math.pow(2, S.b) - 1, sum = [], n = [], x, y, k;
    if (!photo) for (photo = [], y = 0; y < 48 * FINE; y++) for (x = 0; x < 64 * FINE; x++) photo.push(light((x + 0.5) / FINE, (y + 0.5) / FINE));
    for (k = 0; k < S.w * S.h; k++) { sum.push(0); n.push(0); }
    photo.forEach(function (v, i) {
      var px = i % (64 * FINE), py = Math.floor(i / (64 * FINE));
      k = Math.floor((py + 0.5) * S.h / (48 * FINE)) * S.w + Math.floor((px + 0.5) * S.w / (64 * FINE));
      sum[k] += v; n[k] += 1;
    });
    return sum.map(function (v, i) { return Math.round(v / n[i] * top); });
  }
  var RAMP = [[17, 21, 40], [47, 37, 86], [113, 49, 110], [197, 75, 88], [244, 146, 77], [255, 241, 184]];   // from dark to light
  function colour(v) {
    var i = Math.min(RAMP.length - 2, Math.floor(v * (RAMP.length - 1))), f = v * (RAMP.length - 1) - i;
    return 'rgb(' + RAMP[i].map(function (a, c) { return Math.round(a + f * (RAMP[i + 1][c] - a)); }).join(',') + ')';
  }

  // ---------- drawings ----------
  function canvas(ui, w, h, says) {
    var c = ui.el('canvas');
    c.width = w; c.height = h;
    c.style.display = 'block';
    if (says) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', says); } else c.setAttribute('aria-hidden', 'true');
    return c;
  }
  function picture(S, ui) {
    var all = numbers(S), top = Math.pow(2, S.b) - 1, W = 640, H = 480, c = canvas(ui, W, H, 'Two blocks with lit windows in front of an evening sky, laid with ' + size(S)), g = c.getContext('2d');
    all.forEach(function (v, i) {
      var x = i % S.w, y = Math.floor(i / S.w), l = Math.round(x * W / S.w), t = Math.round(y * H / S.h);
      g.fillStyle = colour(v / top);
      g.fillRect(l, t, Math.round((x + 1) * W / S.w) - l, Math.round((y + 1) * H / S.h) - t);
    });
    c.style.width = '100%'; c.style.height = 'auto'; c.style.borderRadius = '4px';
    return c;
  }
  function layers(S, ui) { // one small picture for each bit, all in one scale: a mat is as large in every one of them
    var all = numbers(S), wide = document.documentElement.clientWidth, unit = wide < 480 ? 1.7 : 3, line = ui.el('div'), look = window.getComputedStyle(document.querySelector('.labbox')), k;
    K.dress(line, 'display:flex;flex-wrap:wrap;gap:6px');
    line.setAttribute('role', 'img');
    line.setAttribute('aria-label', many(S.b, 'layer', 'layers') + ' of ' + S.w + ' by ' + S.h + ' bits');
    for (k = S.b - 1; k >= 0; k--) {
      var c = canvas(ui, 4 * S.w, 4 * S.h), g = c.getContext('2d');
      g.fillStyle = look.getPropertyValue('--card'); g.fillRect(0, 0, 4 * S.w, 4 * S.h);
      g.fillStyle = look.getPropertyValue('--deep');
      for (var i = 0; i < all.length; i++) if (Math.floor(all[i] / Math.pow(2, k)) % 2) g.fillRect(4 * (i % S.w), 4 * Math.floor(i / S.w), 4, 4);
      c.style.width = S.w * unit + 'px'; c.style.height = S.h * unit + 'px'; c.style.outline = '1px solid var(--soft)';
      ui.add(line, c);
    }
    return line;
  }
  function pictures(list, ui) { // [[name, setting, bytes or ''], ...] side by side
    var row = ui.el('div');
    K.dress(row, 'display:flex;flex-wrap:wrap;gap:12px');
    list.forEach(function (p) {
      var under = ui.el('p', '', [size(p[1]), p[2] ? ui.el('br') : null, p[2] ? ui.el('strong', '', p[2]) : null]), fig = ui.el('div', '', [ui.el('p', 'cap', p[0]), picture(p[1], ui), under]);
      under.style.marginTop = '0.35rem';
      K.dress(fig, 'flex:1 1 8.6rem;max-width:25rem;min-width:0');
      ui.add(row, fig);
    });
    return row;
  }
  function said(R) { return num(R.bytes) + ' bytes'; }
  function earlier(kit, S) { // the last run that had another setting, or null. It is kept as long as this lab is open
    var past = (kit.past || []).filter(function (t) { return !same(t.S, S); });
    return past.length ? past[past.length - 1] : null;
  }
  function same(a, b) { return a.w === b.w && a.h === b.h && a.b === b.b; }

  var LAB = {
    code: 'A1.2.2', name: 'Lab: the picture desk', title: 'The picture desk',
    how: 'The picture desk lays a photo out of mats, and each mat is one pixel. More mats are smaller mats, and more bits for each give it more colours to choose from. Change one of the three numbers, and say how many bytes the picture takes. A byte has 8 bits, and nothing is compressed.',
    start: { w: 32, h: 24, b: 2 },
    controls: [
      { c: 'w', is: 'dial', label: 'Mats across', min: 16, max: 64, step: 8 },
      { c: 'h', is: 'dial', label: 'Mats down', min: 12, max: 48, step: 6 },
      { c: 'b', is: 'pick', label: 'Bits for each mat', options: [[1, '1'], [2, '2'], [3, '3'], [6, '6'], [8, '8']] }
    ],
    run: run,
    ask: function () { return { q: 'How many bytes does this picture take?', unit: 'bytes' }; },
    of: function (R) { return R.bytes; },
    before: function (S, ui, kit) {
      var was = earlier(kit, S);
      return [pictures((was ? [['The one before', was.S, said(was.R)]] : []).concat([['Your picture', S, '']]), ui)];
    },
    after: function (S, R, ui, kit) {
      var was = earlier(kit, S), now = { S: kit.copy(S), R: R };
      kit.past = (kit.past || []).filter(function (t) { return !same(t.S, S); }).concat([now]);
      function stored(name, t) { return ui.el('div', '', [ui.el('p', 'cap', name + ': ' + many(t.S.b, 'layer', 'layers') + (t.S.b === 1 ? ' with ' : ', each with ') + num(t.R.layer) + ' bytes'), layers(t.S, ui)]); }
      return [pictures((was ? [['The one before', was.S, said(was.R)]] : []).concat([['Your picture', S, said(R)]]), ui),
        ui.el('p', 'soft', 'All the bits, sorted into layers: the first bit of every mat, then the second, and so on. A filled square is a 1.'),
        was ? stored('The one before', was) : null, stored('Your picture', now)].filter(Boolean);
    },
    say: function (S, R) {
      var one = S.w + TIMES + S.h + ' = ' + num(R.mats) + ' bits';
      return S.b === 1 ? 'One bit for each mat makes one layer of ' + one + '. That is **' + num(R.bytes) + ' bytes**.'
        : 'One bit for each mat makes a layer of ' + one + ', and that is ' + num(R.layer) + ' bytes. With ' + S.b + ' bits there are ' + S.b + ' layers: ' + S.b + TIMES + num(R.layer) + ' = **' + num(R.bytes) + ' bytes**.';
    },
    head: ['mats across', 'mats down', 'bits for each', 'bytes'],
    row: function (S, R) { return [S.w, S.h, S.b, num(R.bytes)]; },
    goals: [
      { ask: 'A picture that takes exactly half as many bytes as an earlier one.',
        hit: function (S, R, all) { return all.some(function (t) { return t.R.bytes === 2 * R.bytes; }); },
        then: 'Half the mats across, half the mats down or half the bits: each of them halves the size, because the size is a product.',
        by: [{ w: 32, h: 24, b: 2 }, { w: 32, h: 12, b: 2 }] },
      { ask: 'Two pictures with the same bits for each mat. One has twice as many mats across, and twice as many down. How many times as many bytes does it take?',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.b === S.b && ((t.S.w === 2 * S.w && t.S.h === 2 * S.h) || (S.w === 2 * t.S.w && S.h === 2 * t.S.h)); }); },
        then: 'Four times as many. Every layer is twice as wide and twice as high, so it holds four times as many bits.',
        by: [{ w: 24, h: 18, b: 1 }, { w: 48, h: 36, b: 1 }] },
      { ask: 'Two pictures with the same mats. One has twice as many colours to choose from, and takes less than twice as many bytes.',
        hit: function (S, R, all) { return all.some(function (t) { return t.S.w === S.w && t.S.h === S.h && Math.abs(t.S.b - S.b) === 1 && Math.min(t.S.b, S.b) > 1; }); },
        then: 'One bit more gives each mat twice as many colours to choose from, and the file grows by one layer only.',
        by: [{ w: 40, h: 24, b: 2 }, { w: 40, h: 24, b: 3 }] },
      { ask: 'Two pictures with the same number of bytes. One has more mats, and the other has more bits for each mat. Look at both.',
        hit: function (S, R, all) { return all.some(function (t) { return t.R.bytes === R.bytes && t.S.b !== S.b; }); },
        then: 'One picture gives up mats, and the other gives up bits. With few mats, small things get lost, such as the birds and the windows. With few bits, the soft colours of the sky get lost.',
        by: [{ w: 64, h: 48, b: 1 }, { w: 32, h: 12, b: 8 }] }
    ],
    more: 'Think of three photos that you would like to keep for twenty years. From which of them could you take away half the mats, and which one has to stay as it is? Would a friend choose the same?',
    samples: function () {
      var out = [], w, h;
      for (w = 16; w <= 64; w += 8) for (h = 12; h <= 48; h += 6) [1, 2, 3, 6, 8].forEach(function (b) { out.push({ w: w, h: h, b: b }); });
      return out;
    }
  };
  if (node) module.exports = LAB; else root.SSBD_LAB = LAB;
})(typeof window === 'undefined' ? globalThis : window);
