/* The fresh questions of unit A2.4.1, firewalls and NAT. Only the page of this unit loads this script: see "Fresh questions" in site/README.md.
   This unit prints no code. tools/fresh/a2_0401.py answers each question again: with code/first_fit.py, the model that the unit's pages were
   made from, and with rules of its own.
   Every public address here is one of those that are kept for examples (RFC 5737), so it belongs to nobody. */
(function (kinds) { if (typeof module !== 'undefined' && module.exports) module.exports = kinds; else kinds(window.SSBD_FRESH.kit); })(function (K) {
  'use strict';
  var kind = K.kind, part = K.part, num = K.num, pick = K.pick, seq = K.seq, P = K.P, TABLE = K.TABLE, range = K.range;
  K.listings('A2.4.1', {}, {});

  function until(f) { var tries = 0, x; do { x = f(); tries += 1; if (tries > 60000) throw new Error('no question after 60,000 tries'); } while (!x); return x; }
  function others(all, right) { return all.filter(function (x) { return x !== right; }); }
  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function total(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function and(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function mono(t) { return '`' + t + '`'; }
  function letter(i) { return 'ABCDEF'.charAt(i); }
  function setOf(label, right, wrong) { var f = seq(label, right, wrong.map(function (w) { return [w[0].slice().sort(), w[1]]; })); f.set = true; return f; }   // a row whose order does not count, so that one set has one hint

  // ---------- a list of rules. Each is { from, port, act }: from is any, one address, or a whole network such as 192.0.2.0/24 ----------
  var NETS = ['192.0.2.', '198.51.100.', '203.0.113.'], PORTS = [443, 25, 22, 80], DONE = { allow: 'allowed', block: 'blocked' };
  function wide(a) { return /\/24$/.test(a); }
  function source(q, p) { return q.from === 'any' || q.from === p.src || (wide(q.from) && p.src.indexOf(q.from.slice(0, -4)) === 0); }
  function fits(q, p) { return source(q, p) && (q.port === 'any' || q.port === p.port); }
  function first(list, p) { for (var i = 0; i < list.length; i += 1) if (fits(list[i], p)) return i; }
  function goes(list, p) { return list[first(list, p)].act; }
  function swapped(list, i) { var out = list.slice(); out[i] = list[i + 1]; out[i + 1] = list[i]; return out; }
  function inserted(list, at, q) { return list.slice(0, at).concat([q], list.slice(at)); }
  function dead(list, all) { return range(0, list.length).filter(function (i) { return !all.some(function (p) { return first(list, p) === i; }); }); }   // the rules that decide about no packet at all
  function R(from, port, act) { return { from: from, port: port, act: act }; }
  function plain(list) { return list.map(function (q) { return [q.from, q.port, q.act]; }); }
  function pair(p) { return [p.src, p.port]; }
  // the addresses of one question: F a friend, N somebody who is named in a rule, H a third one that is named, and in the third network m and m2. Two are close to F and N, and no rule names them
  function places(r) {
    var n = r.shuffle(NETS), h = r.sample(range(11, 99), 7);
    return { F: n[0] + h[0], F2: n[0] + h[1], N: n[1] + h[2], N2: n[1] + h[3], H: n[1] + h[6], net: n[2] + '0/24', m: n[2] + h[4], m2: n[2] + h[5] };
  }
  function every(w) { var out = []; [w.F, w.F2, w.N, w.N2, w.H, w.m, w.m2].forEach(function (s) { PORTS.forEach(function (d) { out.push({ src: s, port: d }); }); }); return out; }   // one packet of each sort that the rules can tell apart
  function pool(w, net) {
    var all = [R(w.N, 'any', 'block'), R('any', 443, 'allow'), R(w.F, 'any', 'allow'), R('any', 25, 'allow'), R('any', 22, 'block'), R(w.F, 22, 'allow'), R(w.F, 25, 'block'), R(w.N, 443, 'allow'), R(w.H, 'any', 'block'), R(w.H, 25, 'allow')];
    return net ? all.concat([R(w.net, 22, 'allow'), R(w.net, 'any', 'block'), R(w.m, 'any', 'allow'), R(w.m, 443, 'block'), R(w.net, 25, 'block')]) : all;
  }
  function sameRules(list) { return uniq(list.map(function (q) { return q.from + q.port; })).length < list.length; }
  function clash(a, b, all) { return a.act !== b.act && all.some(function (p) { return fits(a, p) && fits(b, p); }); }   // some packet fits both, and they say different things

  function RULES(list, cap, head) { return TABLE([head || 'rule', 'source address', 'port', 'action'], list.map(function (q, i) { return [head ? 'PQRS'.charAt(i) : String(i + 1), q.from === 'any' ? 'any' : mono(q.from), String(q.port), '**' + q.act + '**']; }), cap || 'Inbound rules'); }
  function PACKETS(packs, cap) { return TABLE(['packet', 'source address', 'destination port'], packs.map(function (p, i) { return [letter(i), mono(p.src), String(p.port)]; }), cap); }
  function network(lists) { var n = uniq([].concat.apply([], lists).map(function (q) { return q.from; }).filter(wide)); return n.length ? ' ' + mono(n[0]) + ' stands for every address that begins with ' + n[0].slice(0, -4) : ''; }
  function asks(lead, s) { return lead ? lead + s : s.charAt(0).toUpperCase() + s.slice(1); }   // a hint without a name in front begins with a capital
  // somebody thinks that rule number w (from 0) decides about packet p
  function ruleSay(lead, list, p, w) {
    var q = list[w];
    if (fits(q, p)) return asks(lead, w === list.length - 1 ? 'the last rule fits every packet. Does a rule above it fit this one?' : 'rule ' + (w + 1) + ' fits too. Does a rule above it fit as well?');
    if (!source(q, p)) return asks(lead, !wide(q.from) && q.from.replace(/\d+$/, '') === p.src.replace(/\d+$/, '') ? 'compare the whole address with the one in rule ' + (w + 1) + ', number by number.' : 'which ' + (wide(q.from) ? 'addresses' : 'address') + ' does rule ' + (w + 1) + ' name?');
    return asks(lead, 'which port does rule ' + (w + 1) + ' name?');
  }
  function ruleBlank(label, lead, list, p) { var d = first(list, p); return num(label, d + 1, others(range(0, list.length), d).map(function (w) { return [w + 1, ruleSay(lead, list, p, w)]; })); }
  function goesBlank(label, lead, list, p) { var right = DONE[goes(list, p)]; return pick(label, ['allowed', 'blocked'], right, [[right === 'allowed' ? 'blocked' : 'allowed', asks(lead, 'what does the rule that decides say?')]]); }

  // ---------- question 1: five packets, and the first rule that fits ----------
  kind('A2.4.1', {
    id: 'first', q: 1, land: 1, form: 'Trace', tag: 'what comes in', keeps: 'one list, read from the top', list: range(0, 60),
    make: function (r, item) {
      var size = 4 + item % 3, net = Math.floor(item / 3) % 2 === 1, last = item % 6 === 5 ? 'allow' : 'block';
      var it = until(function () {
        var w = places(r), all = every(w), list = r.sample(pool(w, net), size - 1).concat([R('any', 'any', last)]);
        if (sameRules(list) || dead(list, all).length || (net && !list.some(function (q) { return wide(q.from); }))) return null;
        var packs = r.sample(all, 5), by = packs.map(function (p) { return first(list, p); }), by2 = packs.map(function (p) { return list.slice(0, -1).filter(function (q) { return fits(q, p); }); });
        var yes = packs.filter(function (p) { return goes(list, p) === 'allow'; }).length, end = by.filter(function (b) { return b === size - 1; }).length;
        if (uniq(by).length < 3 || end < 1 || end > 2 || yes < 2 || yes > 3 || by2.filter(function (f) { return f.length > 1; }).length < 2) return null;
        if (!by2.some(function (f) { return f.length > 1 && f.some(function (q) { return q.act !== f[0].act; }); })) return null;      // the order matters for one of them at least
        if (uniq(packs.map(function (p) { return p.src; })).length < 4 || uniq(packs.map(function (p) { return p.port; })).length < 3) return null;
        return { list: list, packs: packs, by: by };
      });
      var mark = function (i) { var L = letter(i), lead = 'Packet ' + L + ': '; return [ruleBlank(L + ': rule', lead, it.list, it.packs[i]), goesBlank(L + ' is', lead, it.list, it.packs[i])]; };
      var reads = it.by.map(function (b) { return b + 1; }), sum = total(reads);
      return {
        spec: { rules: plain(it.list), packets: it.packs.map(pair) },
        stem: [
          P('A dubbing studio gives films new voices. Its firewall holds each packet that comes in against this list, from the top.'),
          RULES(it.list),
          P('The destination port says what the packet is for: 443 is the web page, 25 the mail, and 22 the server with the films. Nobody in the studio uses port 80.' + network([it.list])),
          PACKETS(it.packs, 'Five packets come in')
        ],
        parts: [
          part('Which rule decides about each packet, and what happens to it? One mark for A and B, one for C, one for D and E.', [mark(0).concat(mark(1)), mark(2), mark(3).concat(mark(4))], { show: [TABLE(['packet', 'rules that fit', 'the first one', 'so it is'], it.packs.map(function (p, i) { return [letter(i), and(range(0, size).filter(function (k) { return fits(it.list[k], p); }).map(function (k) { return String(k + 1); })), String(it.by[i] + 1), DONE[goes(it.list, p)]]; }))] }),
          part('How many rules does the firewall read for all five packets together? Count the ones that decide too.', [[num('rules read', sum, [[sum - 5, 'Those are the rules that do not fit. Count the one that decides as well.'], [5, 'That is one rule for each packet. Which rules stand above the one that decides?'], [5 * size, 'Does the firewall read on after the rule that decides?'], [size, 'That is the whole list, read once. How often does the firewall begin at the top?']])]], { why: reads.join(' + ') + ' = ' + sum + '.' })
        ]
      };
    }
  });

  // ---------- question 2: two neighbours of the list change places ----------
  // what the two changes do: n no packet at all gets another result, c some packet of the table does, h none of the table does, but another packet would
  var DO = ['nc', 'cn', 'nc', 'cn', 'nc', 'cn', 'nn', 'hc', 'nn', 'hc', 'ch', 'cc'];
  kind('A2.4.1', {
    id: 'order', q: 2, land: 1, form: 'Compare', tag: 'the order', keeps: 'five rules, and six packets', list: range(0, 60),
    make: function (r, item) {
      var what = DO[item % 12], net = Math.floor(item / 12) % 2 === 0;
      var it = until(function () {
        var w = places(r), all = every(w), list = r.sample(pool(w, net), 4).concat([R('any', 'any', 'block')]);
        if (sameRules(list) || (net && !list.some(function (q) { return wide(q.from); })) || dead(list, all).length) return null;
        var harm = range(0, 3).map(function (i) { var now = swapped(list, i); return all.filter(function (p) { return goes(now, p) !== goes(list, p); }); });
        var at = r.shuffle([0, 1, 2]);
        if (!harm[at[2]].length || range(0, 2).some(function (j) { return (what.charAt(j) === 'n') !== (harm[at[j]].length === 0); })) return null;
        // the packets of the table: those that the changes need, and none that would show a hidden one
        var must = [], ban = [], fine = range(0, 2).every(function (j) {
          var c = what.charAt(j), i = at[j], both;
          if (c === 'c') must = must.concat(r.sample(harm[i], r.int(1, Math.min(2, harm[i].length))));
          if (c === 'h') ban = ban.concat(harm[i]);
          if (c !== 'n' || item % 4 === 0) return true;
          both = all.filter(function (p) { return fits(list[i + 1], p) && first(list, p) === i; });     // another rule decides about this one, and the result is the same
          if (both.length) must.push(r.pick(both));
          return both.length > 0;
        });
        must = uniq(must);
        if (!fine || must.length > 5 || must.some(function (p) { return has(ban, p); })) return null;
        var packs = r.shuffle(must.concat(r.sample(all.filter(function (p) { return !has(must, p) && !has(ban, p); }), 6 - must.length)));
        var moved = [0, 1].map(function (j) { var now = swapped(list, at[j]); return range(0, 6).filter(function (i) { return goes(now, packs[i]) !== goes(list, packs[i]); }); });
        if (range(0, 2).some(function (j) { return (what.charAt(j) === 'c') !== (moved[j].length > 0) || moved[j].length > 3; })) return null;
        var yes = packs.filter(function (p) { return goes(list, p) === 'allow'; }).length;
        if (yes < 2 || yes > 4 || uniq(packs.map(function (p) { return p.src; })).length < 4) return null;
        // the third two neighbours: which packet shows that their order matters?
        var up = list[at[2]], low = list[at[2] + 1], free = all.filter(function (p) { return !has(packs, p); });
        var shows = free.filter(function (p) { return has(harm[at[2]], p); }), both = free.filter(function (p) { return fits(up, p) && fits(low, p) && !has(harm[at[2]], p); }), one = free.filter(function (p) { return fits(up, p) && !fits(low, p); }), two = free.filter(function (p) { return fits(low, p) && !fits(up, p); }), none = free.filter(function (p) { return !fits(low, p) && !fits(up, p); });
        if (!shows.length || !one.length || !two.length || !(both.length || none.length)) return null;
        var four = [r.pick(shows), r.pick(one), r.pick(two), both.length ? r.pick(both) : r.pick(none)];
        return { list: list, packs: packs, at: at, moved: moved, options: r.shuffle(four), shows: four[0] };
      });
      var names = function (i) { return 'ules ' + (i + 1) + ' and ' + (i + 2); };
      var change = function (j) {
        var i = it.at[j], up = it.list[i], low = it.list[i + 1], right = it.moved[j].map(letter), both = range(0, 6).filter(function (k) { return fits(up, it.packs[k]) && fits(low, it.packs[k]); }), met = range(0, 6).filter(function (k) { return has([i, i + 1], first(it.list, it.packs[k])); });
        var about = function (k) {
          var lead = 'Packet ' + letter(k) + ': ';
          if (!has(both, k)) return lead + 'does it fit both of the two rules?';
          return lead + (first(it.list, it.packs[k]) < i ? 'which rule does it meet first?' : 'another rule decides about it now. Is the result another one too?');
        };
        var wrong = [];
        if (right.length) wrong.push([['none'], 'Look for a packet that fits both rules. What happens to it now?']);
        range(0, 6).forEach(function (k) { if (!has(it.moved[j], k)) wrong.push([right.concat(letter(k)), about(k)]); else if (right.length > 1) wrong.push([others(right, letter(k)), 'What you have is right. Look at the other packets once more.']); });
        if (both.length > 1) wrong.push([both.map(letter), 'All of these fit both rules. Does each of them get that far, and is its result another one?']);
        if (met.length > 1) wrong.push([met.map(letter), 'One of the two rules decides about each of these. But does each of them fit both?']);
        return setOf('packets', right.length ? right : ['none'], wrong);
      };
      var say = function (p) { return 'from ' + p.src + ' to port ' + p.port; }, c = it.at[2], cu = it.list[c], cl = it.list[c + 1], best = say(it.shows);
      var ALL4 = ['after (a) only', 'after (b) only', 'after (a), and after (b) too', 'after neither (a) nor (b)'], kept = what.charAt(0) === 'n' ? (what.charAt(1) === 'n' ? 2 : 0) : what.charAt(1) === 'n' ? 1 : 3;
      var Q = function (j) { return 'The two rules of (' + 'ab'.charAt(j) + '): can one packet fit both, and do they say different things?'; };
      return {
        spec: { rules: plain(it.list), packets: it.packs.map(pair), swap: [it.at[0] + 1, it.at[1] + 1, it.at[2] + 1], options: it.options.map(pair) },
        stem: [
          P('A maker of stage curtains has a firewall with five rules. It reads them from the top, and the first rule that fits decides.' + network([it.list])),
          RULES(it.list),
          PACKETS(it.packs, 'Six packets come in'),
          P('In (a) and in (b) two rules change places, and all the rest stays as it was.')
        ],
        parts: [
          part('R' + names(it.at[0]) + ' change places. Which packets get another result now? Type their letters, or none.', [[change(0)]]),
          part('In place of that, r' + names(it.at[1]) + ' change places. Which packets get another result now? Type their letters, or none.', [[change(1)]], { show: [TABLE(['packet', 'the list as it was', 'after (a)', 'after (b)'], it.packs.map(function (p, i) { return [letter(i), DONE[goes(it.list, p)], DONE[goes(swapped(it.list, it.at[0]), p)], DONE[goes(swapped(it.list, it.at[1]), p)]]; }))] }),
          part('The order of r' + names(c) + ' matters as well. Which of these packets shows it?', [[pick('the packet', it.options.map(say), best, it.options.filter(function (p) { return say(p) !== best; }).map(function (p) { var u = fits(cu, p), l = fits(cl, p); return [say(p), u && l ? 'It fits both rules. Does it get as far as the first of them?' : u ? 'It fits rule ' + (c + 1) + '. Does it fit rule ' + (c + 2) + ' as well?' : l ? 'It fits rule ' + (c + 2) + '. Does it fit rule ' + (c + 1) + ' as well?' : 'Does it fit one of the two rules?']; }))]]),
          part('Now think of every packet that could come, not only of A to F. After which change does the list still do the same with all of them?', [[pick('the same', ALL4, ALL4[kept], [0, 1, 2, 3].filter(function (k) { return k !== kept; }).map(function (k) { return [ALL4[k], Q([kept === 3 ? 0 : 1, kept === 3 ? 1 : 0, kept === 0 ? 1 : 0, kept === 1 ? 1 : 0][k])]; }))]], { why: 'The order of two neighbours matters only if some packet fits both, gets as far as the first of them, and the two say different things.' })
        ]
      };
    }
  });

  // ---------- question 3: one rule more, for one special case ----------
  // five sorts of new rule: a closes a port to a friend, b opens a port to one address of a blocked network, c closes a port to a whole network, d opens a port to an address that is blocked, e closes a port to everybody.
  // In a, b and d the rule names one address and one port, so where it stands too low it decides about nothing. In c and e it decides about some of its packets
  kind('A2.4.1', {
    id: 'hidden', q: 3, land: 1, form: 'Sabo', tag: 'one rule more, for one special case', keeps: 'all the rules that stand there', bug: true, list: range(0, 60),
    make: function (r, item) {
      var sort = 'acbedcaebc'.charAt(item % 10), many = sort === 'c' || sort === 'e', size = 4 + Math.floor(item / 10) % 2, places1 = 1 + (item + Math.floor(item / 10)) % 3;      // how many numbers would do
      var it = until(function () {
        var w = places(r), all = every(w), port = r.pick([443, 25, 22]), act = sort === 'b' || sort === 'd' ? 'allow' : 'block', who = { a: w.F, b: w.m, c: w.net, d: w.N, e: 'any' }[sort];
        var list = r.sample(pool(w, sort === 'b' || sort === 'c'), size - 1).concat([R('any', 'any', 'block')]), now = R(who, port, act);
        if (sameRules(list.concat([now])) || dead(list, all).length) return null;
        if (!many && !list.some(function (q) { return q.act !== act && q.port === 'any' && q.from === (sort === 'b' ? w.net : who); })) return null;     // the story names this rule
        if (sort === 'c' && !list.some(function (q) { return q.act === 'allow' && (q.from === 'any' || q.from === w.net); })) return null;
        if (sort === 'b' && all.some(function (p) { return p.src.indexOf(w.net.slice(0, -4)) === 0 && goes(list, p) === 'allow'; })) return null;      // the story says that nobody there gets in
        if (sort === 'd' && all.some(function (p) { return p.src === who && goes(list, p) === 'allow'; })) return null;
        if (sort === 'e' && !list.some(function (q) { return q.act === 'allow' && q.port === 'any'; })) return null;
        var case1 = all.filter(function (p) { return fits(now, p); }), works = range(0, size).filter(function (at) { var l = inserted(list, at, now); return case1.every(function (p) { return goes(l, p) === act; }); });
        if (works.length !== places1) return null;
        var at = r.int(works.length, size - 1), l = inserted(list, at, now), ask = r.pick(case1.filter(function (p) { return goes(l, p) !== act; }));
        if (!ask) return null;
        var mine = all.filter(function (p) { return first(l, p) === at; }), some = many;
        if (some !== mine.length > 0) return null;
        var take = some ? r.sample(mine, r.int(1, Math.min(2, mine.length))) : [], rest = all.filter(function (p) { return !has(mine, p) && p !== ask; });
        var close = rest.filter(function (p) { return fits(now, p) || (source(now, p) && p.port !== port) || (p.port === port && !source(now, p)); });
        var packs = r.shuffle(take.concat(r.sample(close, 3)).concat(r.sample(rest.filter(function (p) { return !has(close, p); }), 2 - take.length)));
        if (packs.length !== 5 || uniq(packs).length < 5 || uniq(packs.map(function (p) { return p.src; })).length < 3) return null;
        return { w: w, list: list, now: l, at: at, port: port, act: act, who: who, ask: ask, packs: packs, mine: range(0, 5).filter(function (i) { return first(l, packs[i]) === at; }), works: works.map(function (x) { return String(x + 1); }), all: all };
      });
      // the list of the shop: one rule there can never decide, and one single rule above it is the reason
      var shop = until(function () {
        var w = places(r), all = every(w), list = r.sample(pool(w, r.bool()).concat([R(w.F2, 443, 'allow'), R(w.F2, 22, 'block'), R(w.N, 25, 'block'), R(w.N, 22, 'allow'), R(w.m2, 22, 'allow'), R(w.m2, 25, 'block')]), 4).concat([R('any', 'any', 'block')]), gone = dead(list, all);
        if (sameRules(list) || gone.length !== 1 || gone[0] === 4) return null;
        var mine = all.filter(function (p) { return fits(list[gone[0]], p); }), over = range(0, gone[0]).filter(function (i) { return mine.every(function (p) { return fits(list[i], p); }); }), part1 = range(0, gone[0]).filter(function (i) { return mine.some(function (p) { return fits(list[i], p); }); });
        if (over.length !== 1 || (item % 3 && part1.length < 2 && gone[0] > 1 && r.bool(0.7))) return null;
        if ((list[gone[0]].act === list[over[0]].act) !== (item % 5 < 2)) return null;
        return { list: list, gone: gone[0], over: over[0] };
      });
      var n = it.at + 1, rule = 'Rule ' + n, port = it.port, a = mono(it.who), b = mono(it.w.net);
      var story = {
        a: 'The firm that looks after the pumps has the address ' + a + '. From today port ' + port + ' is closed to it.',
        b: 'Nobody in the network ' + b + ' may reach the farm. One customer there has the address ' + a + ', and from today this customer may reach port ' + port + '.',
        c: 'From today nobody in the network ' + b + ' may reach port ' + port + '.',
        d: 'The address ' + a + ' is blocked. From today it may reach port ' + port + '.',
        e: 'From today port ' + port + ' is closed to everybody.'
      }[sort];
      var right = it.mine.map(letter), wrong = [], lead = function (k) { return 'Packet ' + letter(k) + ': '; };
      if (right.length) wrong.push([['none'], 'Read the list from the top for each packet. Does one of them get as far as rule ' + n + ', and fit it?']);
      range(0, 5).forEach(function (k) { if (!has(it.mine, k)) wrong.push([right.concat(letter(k)), lead(k) + (fits(it.now[it.at], it.packs[k]) ? 'which rule does it meet first?' : source(it.now[it.at], it.packs[k]) ? 'which port does rule ' + n + ' name?' : 'whom does rule ' + n + ' name?')]); else if (right.length > 1) wrong.push([others(right, letter(k)), 'What you have is right. Look at the other packets once more.']); });
      var fit = range(0, 5).filter(function (k) { return fits(it.now[it.at], it.packs[k]); });
      if (fit.length > 1) wrong.push([fit.map(letter), 'These packets fit rule ' + n + '. Does a rule above it fit one of them as well?']);
      var numbers = range(1, size + 2).map(String), off = [], works = it.works;
      numbers.forEach(function (x) { if (!has(works, x)) { off.push([works.concat(x), 'Number ' + x + ': which rule would the special case meet first?']); off.push([[x], 'Number ' + x + ': which rule would the special case meet first?']); } else if (works.length > 1) { off.push([others(works, x), 'What you have is right. Could the new rule stand at another number as well?']); off.push([[x], 'That is right. Is it the only number?']); } });
      var S = shop.list, gone = shop.gone, over = shop.over, mark = it.now.map(function (q, i) { return [i === it.at ? '**' + (i + 1) + '**' : String(i + 1), q.from === 'any' ? 'any' : mono(q.from), String(q.port), '**' + q.act + '**']; });
      return {
        spec: { rules: plain(it.now), fresh: n, asks: pair(it.ask), packets: it.packs.map(pair), shop: plain(S) },
        stem: [
          P('A farm grows salad in water, without soil. ' + story + ' Everything else shall stay as it was. Somebody writes this as rule ' + n + ', and the rules below it move down.'),
          TABLE(['rule', 'source address', 'port', 'action'], mark, 'Inbound rules of the farm'),
          PACKETS(it.packs, 'Five packets come in'),
          RULES(S, 'Inbound rules of the farm’s shop'),
          P('Both firewalls read their rules from the top, and the first one that fits decides.' + uniq([].concat(it.now, S).map(function (q) { return q.from; }).filter(wide)).map(function (x) { return ' ' + mono(x) + ' stands for every address that begins with ' + x.slice(0, -4); }).join(''))
        ],
        parts: [
          part('A packet comes to the farm from ' + mono(it.ask.src) + ', for port ' + it.ask.port + '. Which rule decides about it, and what happens?', [[ruleBlank('rule', '', it.now, it.ask), goesBlank('the packet is', '', it.now, it.ask)]]),
          part('About which of the packets A to E does rule ' + n + ' decide? Type their letters, or none.', [[setOf('packets', right.length ? right : ['none'], wrong)]], { show: [TABLE(['packet', 'rules that fit', 'the first one'], it.packs.map(function (p, i) { return [letter(i), and(range(0, size + 1).filter(function (k) { return fits(it.now[k], p); }).map(function (k) { return String(k + 1); })), String(first(it.now, p) + 1)]; }))] }),
          part('At which numbers of the list would the new rule do its work, for everybody whom it names? Type them all.', [[setOf('numbers', works, off)]], { why: 'It has to stand above every rule that fits the special case and says something else.' }),
          part('In the list of the shop, one rule can never decide about any packet. Which one? And which rule above it is the reason?', [[
            num('never decides', gone + 1, others(range(0, 5), gone).map(function (k) { return [k + 1, k === 4 ? 'Never decides: is there a packet that no other rule names?' : 'Never decides: think of a packet that fits rule ' + (k + 1) + '. Is there one that fits no rule above it?']; })),
            num('the reason', over + 1, others(range(0, 5), over).map(function (k) { return [k + 1, k === gone ? 'The reason: which rule is read before this one?' : k > gone ? 'The reason: it stands above the other one.' : 'The reason: does rule ' + (k + 1) + ' fit every packet that fits the other one?']; }))
          ]], { why: 'Every packet that fits rule ' + (gone + 1) + ' has met rule ' + (over + 1) + ' before.' })
        ]
      };
    }
  });


  // ---------- question 4: a firewall that lets in answers, and its table of talks ----------
  function clock(m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  kind('A2.4.1', {
    id: 'table', q: 4, land: 2, form: 'Predict', tag: 'what decides', keeps: 'one firewall, and its table', list: range(0, 60),
    make: function (r, item) {
      var fresh = item % 2 === 1, way = Math.floor(item / 2) % 4, want = !fresh ? 1 + Math.floor(item / 4) % 2 : way < 2 ? 3 - Math.floor(item / 8) % 3 : way === 2 ? 1 : 1 + Math.floor(item / 8) % 2, stay = want === 3 ? 6 + item % 2 : 4 + item % 3, start = 60 * r.int(10, 16) + r.int(8, 44);
      // who talks with whom in this house. way, where a packet goes out: 0 a new talk, and its answer; 1 the same, but the partner has tried before; 2 the answer comes too late; 3 it goes out on a line that is there
      var PAIRS = [['till', 'bank'], ['heater', 'maker'], ['lamp', 'maker'], ['door lock', 'maker'], ['camera', 'zoo'], ['laptop', 'zoo'], ['laptop', 'vet'], ['tablet', 'vet'], ['laptop', 'breeder'], ['tablet', 'museum'], ['screen', 'museum'], ['printer', 'shop']];
      var INSIDE = uniq(PAIRS.map(function (p) { return p[0]; })), OUTSIDE = uniq(PAIRS.map(function (p) { return p[1]; }));
      // the table while the packets pass. Each line has its two partners and the minute of its last packet. blind 1: no packet starts the time again. 2: one that is blocked does it too
      function play(lines, packs, blind) {
        var T = lines.map(function (l) { return { a: l[0], b: l[1], last: l[2] }; }), exact = false;
        var got = packs.map(function (p) {
          var out = has(INSIDE, p.from), k = -1, was, old;
          T.forEach(function (l, i) { if (l.a === (out ? p.from : p.to) && l.b === (out ? p.to : p.from)) k = i; });
          was = k >= 0 ? T[k].last : null; old = k >= 0 && p.at - was > stay; if (k >= 0 && p.at - was === stay) exact = true;
          if (out && (k < 0 || old)) { T.push({ a: p.from, b: p.to, last: p.at }); return { line: T.length - 1, ok: true, out: true, fresh: true }; }
          if (k >= 0 && !old && blind !== 1) T[k].last = p.at;
          if (blind === 2 && (k < 0 || old)) T.forEach(function (l) { if (l.b === p.from || l.a === p.to) l.last = p.at; });
          return { line: k, ok: k >= 0 && !old, old: old, out: out, was: was };
        });
        return { T: T, got: got, exact: exact };
      }
      var it = until(function () {
        var pairs = r.sample(PAIRS, 4), lines = pairs.slice(0, 3).map(function (q) { return [q[0], q[1], start - r.int(0, 3)]; }), strangers = OUTSIDE.filter(function (o) { return !pairs.some(function (q) { return q[1] === o; }); });
        function one(k) {
          var i = r.int(0, 2), j = (i + r.int(1, 2)) % 3;
          return k === 'pair' ? { from: lines[i][1], to: lines[i][0] } : k === 'cross' ? { from: lines[i][1], to: lines[j][0] } : { from: r.pick(strangers), to: lines[i][0] };
        }
        var go = { from: pairs[3][0], to: pairs[3][1] }, back = { from: pairs[3][1], to: pairs[3][0] }, on = r.int(0, 2), put;
        if (!fresh) put = r.shuffle([one('pair'), one('pair'), one('cross'), one(r.pick(['pair', 'pair', 'stranger']))]);
        else if (way === 3) put = r.shuffle([{ from: lines[on][0], to: lines[on][1] }, { from: lines[on][1], to: lines[on][0] }, one('cross'), one(r.pick(['pair', 'stranger'])), one('pair')]);
        else if (way === 1) put = r.shuffle([back, go, back, one('pair'), one('cross')]);
        else put = r.shuffle([go, back, one('pair'), one('cross'), one(r.pick(['pair', 'stranger', 'cross']))]);
        var at = start, packs = put.map(function (q) { at += r.pick(want > 1 ? [1, 1, 1, 2] : [1, 2, 2, 3]); return { at: at, from: q.from, to: q.to }; });
        if (packs.some(function (p, i) { return i && p.from === packs[i - 1].from && p.to === packs[i - 1].to; })) return null;
        var g = play(lines, packs), plainly = play(lines, packs, 1), now = at + r.int(1, 2);
        if (g.exact || g.T.some(function (l) { return now - l.last === stay; }) || g.T.length !== (fresh && way < 3 ? 4 : 3)) return null;      // nothing happens exactly when a line goes
        var come = range(0, packs.length).filter(function (i) { return !g.got[i].out; }), yes = come.filter(function (i) { return g.got[i].ok; }), left = g.T.filter(function (l) { return now - l.last < stay; });
        if (come.length !== 4 || yes.length < 1 || yes.length > 3 || left.length !== want || left.length === g.T.length) return null;
        var saved = yes.some(function (i) { return !plainly.got[i].ok; }), gone = come.some(function (i) { return g.got[i].old; }), tries = come.filter(function (i) { return packs[i].from === back.from && packs[i].to === back.to; });
        if ((!fresh || way === 3) && !saved) return null;      // one of them gets in only because an earlier packet has started the time again
        if (!fresh && want === 1 && !gone) return null;        // one comes for a line that has gone
        if (fresh && way === 0 && !(tries.length === 1 && g.got[tries[0]].ok)) return null;
        if (fresh && way === 1 && !(tries.length === 2 && !g.got[tries[0]].ok && g.got[tries[1]].ok)) return null;
        if (fresh && way === 2 && !(tries.length === 1 && g.got[tries[0]].old)) return null;
        if (!come.some(function (i) { return g.got[i].line < 0; })) return null;
        return { lines: lines, packs: packs, got: g.got, T: g.T, now: now, left: left, come: come, bare: plainly.T, loose: play(lines, packs, 2).T };
      });
      var names = range(0, fresh ? 4 : 3).map(function (i) { return 'in, by line ' + (i + 1); }), options = ['blocked'].concat(names);
      function blank(i) {
        var p = it.packs[i], g = it.got[i], lead = 'Packet ' + letter(i) + ': ', right = g.ok ? names[g.line] : 'blocked', wrong = [];
        if (g.ok) wrong.push(['blocked', lead + (g.line > 2 ? 'who began this talk, and when?' : 'look for the line with both names. When did a packet last pass on it?')]);
        names.forEach(function (n, k) {
          var l = it.T[k];
          if (!l) { wrong.push([n, lead + 'has anybody begun a talk that had no line yet?']); return; }
          var both = l.a === p.to && l.b === p.from;
          wrong.push([n, lead + (both && k > 2 ? 'did line ' + (k + 1) + ' stand in the table at ' + clock(p.at) + '?' : both ? 'when did the last packet pass on line ' + (k + 1) + ' before it?' : l.b === p.from ? 'who is the partner of the ' + l.b + ' in line ' + (k + 1) + '?' : l.a === p.to ? 'who is the partner of the ' + l.a + ' in line ' + (k + 1) + '?' : 'whom does line ' + (k + 1) + ' name?')]);
        });
        return pick('packet ' + letter(i), options, right, wrong);
      }
      function count(T) { return T.filter(function (l) { return it.now - l.last < stay; }).length; }
      var ends = it.left.map(function (l) { return l.last + stay; }), end = Math.max.apply(null, ends), lastIn = end - stay, lastAny = it.packs[it.packs.length - 1].at, c = it.come, L = it.T.length;
      function time(m, hint) { return [clock(m), hint]; }
      return {
        spec: { stay: stay, lines: it.lines, packets: it.packs.map(function (p) { return [p.at, p.from, p.to]; }), at: it.now, inside: INSIDE },
        stem: [
          P('The firewall of a reptile house is **stateful**. It lets everything out, but it lets in only answers. So it keeps a table: one line for each talk that began inside, with the two partners and the time of the last packet.'),
          TABLE(['line', 'inside', 'outside', 'last packet'], it.lines.map(function (l, i) { return [String(i + 1), l[0], l[1], clock(l[2])]; }), 'The table at ' + clock(start)),
          P('A packet from outside comes in only if one line names both its sender and its receiver. Each packet that passes, in or out, starts the time of its line again. A line goes when nothing has passed on it for ' + stay + ' minutes.' + (fresh ? ' Whoever begins a new talk from inside gets a new line, below the others.' : '')),
          TABLE(['packet', 'time', 'from', 'to'], it.packs.map(function (p, i) { return [letter(i), clock(p.at), p.from, p.to]; }), 'What comes next')
        ],
        parts: [
          part('What does the firewall do with each packet from outside? One mark for ' + letter(c[0]) + ' and ' + letter(c[1]) + ', one for ' + letter(c[2]) + ' and ' + letter(c[3]) + '.', [[blank(c[0]), blank(c[1])], [blank(c[2]), blank(c[3])]], { show: [TABLE(['packet', 'line with both names', 'so it is'], it.packs.map(function (p, i) {
            var g = it.got[i];
            return [letter(i), g.out ? 'line ' + (g.line + 1) + (g.fresh ? ', new' : '') : g.line < 0 ? 'none' : 'line ' + (g.line + 1) + (g.old ? ', gone at ' + clock(g.was + stay) : ', last packet ' + clock(g.was)), g.out ? 'out' : g.ok ? 'in' : 'blocked'];
          }))] }),
          part('How many lines does the table hold at ' + clock(it.now) + '?', [[num('lines', it.left.length, [[L, 'Which lines have had no packet for ' + stay + ' minutes?'], [count(it.bare), 'Look at the packets that have passed. What do they do to the time of a line?'], [count(it.loose), 'Does a packet that is blocked start the time of a line again?'], [3, 'Those are the lines at ' + clock(start) + '. What has changed since then?'], [0, 'When did the last packet pass?']])]]),
          part('From then on nothing passes any more. At what time does the last line go? Type it like ' + clock(start) + '.', [[K.words('time', [clock(end), clock(end).replace(':', '.'), clock(end).replace(':', '')], [
            time(lastIn, 'That is when the last packet passed. How long does its line stay?'), time(it.now + stay, 'That counts from ' + clock(it.now) + '. From when does the time of a line run?'), time(it.now, 'How many lines are still there at that time?'),
            time(lastAny + stay, 'Which packet was the last one that passed?'), time(Math.min.apply(null, ends), 'One line goes then. Is it the last one?')
          ].concat(range(1, 3).map(function (d) { return d === 1 ? time(end + 1, 'How many minutes lie between the last packet and that time?') : time(end - 1, 'How many minutes lie between the last packet and that time?'); })), clock(end))]], { why: 'The last packet that passed came at ' + clock(lastIn) + ', and ' + stay + ' minutes later its line goes.' })
        ]
      };
    }
  });

  // ---------- question 5: two lists for the mail, one to stop and one to let in ----------
  kind('A2.4.1', {
    id: 'lists', q: 5, land: 2, form: 'Zhng it', tag: 'the names on the list', keeps: 'the mail of one day', list: range(0, 60),
    make: function (r, item) {
      var GOOD = ['lake', 'harbour', 'nets', 'boats', 'bait', 'anglers', 'post', 'tides', 'knots'], BAD = ['prizes', 'loans', 'gifts', 'coins', 'bonus', 'winner', 'watches', 'refund'];
      var sort = item % 4, likes = Math.floor(item / 4) % 2 === 0, size = 6 + Math.floor(item / 8) % 2, goods = [[3, size - 3], [3, 4], [size - 3, size - 4], [size - 2, 2]][sort][Math.floor(item / 16) % 2];      // sort 1: a wanted sender stands on the block list. 2: an unwanted one stands on the allow list. 3: both
      var it = until(function () {
        var names = r.shuffle(r.sample(GOOD, goods).map(function (n) { return [n, true]; }).concat(r.sample(BAD, size - goods).map(function (n) { return [n, false]; })));
        var day = names.map(function (n) { return { name: n[0] + '.example', good: n[1], n: r.int(2, 14) }; }), good = day.filter(function (d) { return d.good; }), bad = day.filter(function (d) { return !d.good; });
        if (uniq(day.map(function (d) { return d.n; })).length < size) return null;
        var A = r.sample(bad, r.int(1, Math.max(1, bad.length - 2))).concat(sort % 2 ? r.sample(good, 1) : []), B = r.sample(good, r.int(1, Math.max(1, good.length - 2))).concat(sort > 1 ? r.sample(bad, 1) : []);
        function wrong(d, on, block) { return (block ? on : !on) === d.good; }      // blocked though wanted, or in though not wanted
        function look(L, block) {
          var inBad = 0, outGood = 0, by = [];
          day.forEach(function (d) { var on = has(L, d); if (wrong(d, on, block)) { if (d.good) outGood += d.n; else inBad += d.n; by.push(d); } });
          by.sort(function (x, y) { return y.n - x.n; });
          return { inBad: inBad, outGood: outGood, by: by };
        }
        var a = look(A, true), b = look(B, false), most = day.slice().sort(function (x, y) { return y.n - x.n; })[0];
        if (a.by.length < 2 || b.by.length < 2 || a.by[0] === b.by[0]) return null;
        if ((a.by[0] === most || b.by[0] === most) === (item % 3 > 0)) return null;      // in two questions of three, the sender with the most mail is not the one to change
        if (sort % 2 && (item % 8 < 4) !== a.by[0].good) return null;      // the change is now to put a name on, now to take one off
        if (sort > 1 && (item % 8 > 3) === b.by[0].good) return null;
        if (a.inBad === a.outGood || b.inBad === b.outGood || a.inBad + a.outGood === b.inBad + b.outGood) return null;
        return { day: day, A: day.filter(function (d) { return has(A, d); }), B: day.filter(function (d) { return has(B, d); }), a: a, b: b, more: r.int(3, 15) };
      });
      var day = it.day, names = day.map(function (d) { return d.name; }), good = day.filter(function (d) { return d.good; }), bad = day.filter(function (d) { return !d.good; }), n = it.more;
      function mails(list) { return total(list.map(function (d) { return d.n; })); }
      function counts(L, set, got, block) {
        var on = mails(set), goodOn = mails(set.filter(function (d) { return d.good; })), badOn = mails(set.filter(function (d) { return !d.good; }));
        return [
          num('list ' + L + ': not wanted, and in', got.inBad, [[mails(bad), 'List ' + L + ': does it let in every sender whom nobody wants?'], [badOn, 'List ' + L + ': what does it do with the senders whose names stand on it?'], [got.inBad + got.outGood, 'List ' + L + ': which of these mails does the shop want?'], [got.outGood, 'List ' + L + ': is that the mail that the shop wants?'], [0, 'List ' + L + ': look at each sender whom nobody wants. Does the name stand on the list?']]),
          num('list ' + L + ': wanted, but blocked', got.outGood, [[mails(good), 'List ' + L + ': does it block every sender whom the shop wants?'], [goodOn, 'List ' + L + ': what does it do with the senders whose names stand on it?'], [got.inBad, 'List ' + L + ': does the shop want these mails?'], [got.inBad + got.outGood, 'List ' + L + ': which of these mails does the shop want?'], [on, 'List ' + L + ': what does it do with the senders whose names stand on it?'], [0, 'List ' + L + ': look at each sender whom the shop wants. Does the name stand on the list?']])
        ];
      }
      function change(L, set, got, block) {
        return pick('list ' + L, names, got.by[0].name, day.filter(function (d) { return d !== got.by[0]; }).map(function (d) {
          return [d.name, 'List ' + L + ': ' + (has(got.by, d) ? 'that puts ' + d.n + ' mails right. Is there a name that puts more right?' : 'what does the list do with this sender now? Is that what the shop wants?')];
        }));
      }
      function line(set) { return and(set.map(function (d) { return mono(d.name); })); }
      function row(d) { var onA = has(it.A, d), onB = has(it.B, d); return [d.name.replace('.example', ''), d.good ? 'yes' : 'no', onA ? 'blocked' : 'in', onB ? 'in' : 'blocked']; }
      return {
        spec: { day: day.map(function (d) { return [d.name, d.n, d.good ? 'yes' : 'no']; }), block: it.A.map(function (d) { return d.name; }), allow: it.B.map(function (d) { return d.name; }), more: [n, likes ? 'yes' : 'no'] },
        stem: [
          P('A shop for fishing tackle sorts its mail by the sender. It tries two lists on the mail of one day. The last column says if the shop wants this mail.'),
          TABLE(['sender', 'mails', 'wanted'], day.map(function (d) { return [mono(d.name), String(d.n), d.good ? 'yes' : 'no']; }), 'The mail of one day'),
          P('**List A** is a block list: ' + line(it.A) + '. Mail from these senders is blocked, and all other mail comes in.'),
          P('**List B** is an allow list: ' + line(it.B) + '. Mail from these senders comes in, and all other mail is blocked.')
        ],
        parts: [
          part('How many mails go wrong with each list? One mark for each list.', [counts('A', it.A, it.a, true), counts('B', it.B, it.b, false)], { show: [TABLE(['sender', 'wanted', 'list A', 'list B'], day.map(row))] }),
          part('On each list you may change one name: put one more on it, or take one off. For which sender do you do it, so that as few mails as possible go wrong on a day like this?', [[change('A', it.A, it.a, true)], [change('B', it.B, it.b, false)]], { why: 'Look only at the senders whose mail goes wrong, and among them for the one with the most mails.' }),
          part('The lists stay as they were. Tomorrow a new sender writes ' + n + ' mails, and the shop wants ' + (likes ? 'all' : 'none') + ' of them. How many more mails go wrong with each list?', [[
            num('with list A', likes ? 0 : n, [[likes ? n : 0, 'With list A: what does a block list do with a sender whom it does not know?']]),
            num('with list B', likes ? n : 0, [[likes ? 0 : n, 'With list B: what does an allow list do with a sender whom it does not know?']])
          ]])
        ]
      };
    }
  });

  // ---------- question 6: from the log of a firewall back to its list ----------
  kind('A2.4.1', {
    id: 'log', q: 6, land: 2, form: 'Gostan', tag: 'backwards', keeps: 'four rules, in three orders', list: range(0, 60),
    make: function (r, item) {
      var size = 4 + Math.floor(item / 3) % 2, right = item % 3, net = Math.floor(item / 6) % 2 === 1, ORDERS = [];
      r.shuffle(range(0, 4)).forEach(function (a) { range(0, 4).forEach(function (b) { range(0, 4).forEach(function (c) { var d = 6 - a - b - c; if (uniq([a, b, c]).length === 3) ORDERS.push([a, b, c, d]); }); }); });
      var STOP = R('any', 'any', 'block');
      var it = until(function () {
        var w = places(r), all = every(w), four = r.sample(pool(w, net), 4);
        if (sameRules(four) || (net && !four.some(function (q) { return wide(q.from); }))) return null;
        var pairs = total(range(0, 4).map(function (i) { return range(i + 1, 4).filter(function (j) { return clash(four[i], four[j], all); }).length; }));
        if (pairs < 2) return null;                       // at least two pairs whose order can be seen from outside
        var orders = r.sample(ORDERS, 3), lists = orders.map(function (o) { return o.map(function (i) { return four[i]; }).concat([STOP]); });
        var does = lists.map(function (l) { return all.map(function (p) { return goes(l, p); }); }), t = does[right], bad = others([0, 1, 2], right);
        function off(k) { return range(0, all.length).filter(function (i) { return does[k][i] !== t[i]; }); }
        var x = off(bad[0]), y = off(bad[1]), onlyX = x.filter(function (i) { return !has(y, i); }), onlyY = y.filter(function (i) { return !has(x, i); }), same = range(0, all.length).filter(function (i) { return !has(x, i) && !has(y, i); });
        if (!onlyX.length || !onlyY.length) return null;
        var hard = same.filter(function (i) { return four.filter(function (q) { return fits(q, all[i]); }).length > 1; });
        var page = r.shuffle([r.pick(onlyX), r.pick(onlyY)].concat(r.sample(hard, 1)).concat(r.sample(same, size))), seen = uniq(page).slice(0, size);
        if (seen.length < size || seen.filter(function (i) { return has(x, i); }).length !== 1 || seen.filter(function (i) { return has(y, i); }).length !== 1) return null;
        var open1 = seen.filter(function (i) { return t[i] === 'allow'; }).length;
        if (!hard.length || open1 < 1 || open1 === size || uniq(seen.map(function (i) { return all[i].src; })).length < 3) return null;
        // the next packet: under one of the other lists another rule decides about it
        var next = range(0, all.length).filter(function (i) { return !has(seen, i) && four.filter(function (q) { return fits(q, all[i]); }).length > 1 && bad.some(function (k) { return orders[k][first(lists[k], all[i])] !== orders[right][first(lists[right], all[i])]; }); });
        if (!next.length) return null;
        return { four: four, orders: orders, lists: lists, lines: seen.map(function (i) { return { p: all[i], act: t[i] }; }), next: all[r.pick(next)] };
      });
      var XYZ = ['X', 'Y', 'Z'], PQRS = ['P', 'Q', 'R', 'S'], options = ['none'].concat(range(1, size + 1).map(function (i) { return 'line ' + i; }));
      function whose(k, line, lead) {      // a question about one line of the log under list k
        var fit = it.orders[k].filter(function (i) { return fits(it.four[i], line.p); }).map(function (i) { return PQRS[i]; }).sort();
        return lead + (fit.length > 1 ? 'the rules ' + and(fit) + ' fit it. Which of them does this list read first?' : fit.length ? 'which rule fits it? What does that rule say?' : 'does one of the four rules fit it?');
      }
      var found = range(0, 3).map(function (k) { return range(0, size).filter(function (i) { return goes(it.lists[k], it.lines[i].p) !== it.lines[i].act; }); });
      function blank(k) {
        var bad = found[k], a = bad.length ? 'line ' + (bad[0] + 1) : 'none', wrong = [];
        if (bad.length) wrong.push(['none', 'List ' + XYZ[k] + ': go through the log line by line. What does this list do with each packet?']);
        range(0, size).forEach(function (i) { if (i !== bad[0]) wrong.push(['line ' + (i + 1), whose(k, it.lines[i], 'List ' + XYZ[k] + ', line ' + (i + 1) + ': ')]); });
        return pick('list ' + XYZ[k], options, a, wrong);
      }
      var L = it.lists[right], d = first(L, it.next), rule = 'rule ' + PQRS[it.orders[right][d]], result = DONE[goes(L, it.next)];
      return {
        spec: { rules: plain(it.four), lists: it.orders.map(function (o) { return o.map(function (i) { return PQRS[i]; }).join(''); }), log: it.lines.map(function (l) { return [l.p.src, l.p.port, DONE[l.act]]; }), next: pair(it.next) },
        stem: [
          P('A workshop for lacquer bowls knows the four rules of its firewall, but not their order any more. The firewall reads from the top, the first rule that fits decides, and what none of them fits is blocked. The port is always the destination port.' + network([it.four])),
          RULES(it.four, 'The four rules, in no order', 'rule'),
          TABLE(['place', 'list X', 'list Y', 'list Z'], range(0, 4).map(function (i) { return [String(i + 1)].concat(it.orders.map(function (o) { return PQRS[o[i]]; })); }), 'Three lists that it could be'),
          TABLE(['line', 'source address', 'port', 'action'], it.lines.map(function (l, i) { return [String(i + 1), mono(l.p.src), String(l.p.port), l.act]; }), 'One page of the log: what the firewall did')
        ],
        parts: [
          part('For each list, which line of the log can it not have written? One of the three lists fits every line. One mark for each list.', [[blank(0)], [blank(1)], [blank(2)]], { show: [TABLE(['line', 'the log', 'X', 'Y', 'Z'], it.lines.map(function (l, i) { return [String(i + 1), l.act].concat(range(0, 3).map(function (k) { return goes(it.lists[k], l.p); })); }))] }),
          part('The firewall has the list that fits every line. Now a packet comes from ' + mono(it.next.src) + ', for port ' + it.next.port + '. Which rule decides, and what happens to the packet?', [[
            pick('it is', PQRS.map(function (x) { return 'rule ' + x; }), rule, others(PQRS.map(function (x) { return 'rule ' + x; }), rule).map(function (o) {
              var q = it.four[PQRS.indexOf(o.slice(-1))];
              return [o, !fits(q, it.next) ? 'The rule: ' + (!source(q, it.next) ? 'whom' : 'which port') + ' does ' + o + ' name?' : 'The rule: ' + o + ' fits. Does a rule above it fit as well, in the list that you have found?'];
            })),
            pick('the packet is', ['allowed', 'blocked'], result, [[result === 'allowed' ? 'blocked' : 'allowed', 'The packet: what does the rule that decides say?']])
          ]])
        ]
      };
    }
  });

  // ---------- question 9: which way a danger takes, and what the firewall at the edge makes of it ----------
  kind('A2.4.1', {
    id: 'edge', q: 9, land: 3, form: 'Can or not?', tag: 'the danger', keeps: 'one firewall at the edge', list: range(0, 60),
    make: function (r, item) {
      var two = item % 2 === 1, LOOK = { computer: 'screen', laptop: 'laptop', archive: 'server', printer: 'printer', camera: 'camera', phone: 'phone', tablet: 'tablet', TV: 'screen' };
      var office = ['computer', 'laptop'].concat(r.sample(['archive', 'printer', 'camera'], two ? 1 : 1 + Math.floor(item / 2) % 3)), room = two ? r.sample(['phone', 'tablet', 'TV'], item % 8 === 1 ? 3 : 2) : [];      // at most five devices, so that the map fits a phone
      if (two && item % 4 === 1) office = r.pick([['computer', 'laptop'], ['computer', 'archive'], ['laptop', 'archive']]);
      office = r.shuffle(office); room = r.shuffle(room);
      var people = office.filter(function (d) { return d === 'computer' || d === 'laptop'; }), own = office.filter(function (d) { return d === 'computer' || d === 'laptop' || d === 'archive'; });
      var nodes = { internet: { at: [34, 3], kind: 'cloud', name: 'the internet', side: 'right' }, firewall: { at: [34, 20], kind: 'firewall', name: 'firewall', side: 'right' } }, links = [['internet', 'firewall'], ['firewall', 'switch']], zones = [];
      function row(list, x0, step, up, radio) { list.forEach(function (d, i) { nodes[d] = { at: [x0 + step * i, 56], kind: LOOK[d], name: d }; links.push([up, d, radio]); }); }
      if (two) {
        nodes['switch'] = { at: [4 + 7 * (office.length - 1), 38], kind: 'switch', name: 'switch', side: 'left' }; nodes.ap = { at: [66 - 7 * (room.length - 1), 38], kind: 'ap', name: 'access point', side: 'right' };
        links.push(['firewall', 'ap']); row(office, 4, 14, 'switch'); row(room, 66 - 14 * (room.length - 1), 14, 'ap', true);
        zones = [{ around: ['switch'].concat(office), name: 'the office', side: 'bottom' }, { around: ['ap'].concat(room), name: 'the waiting room', side: 'bottom', kind: 'other' }];
      } else {
        nodes['switch'] = { at: [34, 38], kind: 'switch', name: 'switch', side: 'right' };
        row(office, 34 - 7 * (office.length - 1), 14, 'switch'); zones = [{ around: ['switch'].concat(office), name: 'the office', side: 'bottom' }];
      }
      var SEES = ['does not see it', 'lets it through', 'stops it'];
      // the things that happen. way: net, stick, mobile or paper. Over the network: from, to, the port, and whether it is an answer
      function thing(k) {
        var a = r.pick(people), b = r.pick(others(office, a)), paper = r.pick(others(others(office, a), 'camera')), c = room[0], d = room[1];
        return {
          copy: { says: 'A harmful program copies itself from the ' + a + ' to the ' + b + '.', way: 'net', from: a, to: b, port: 0, is: 0 },
          stick: { says: 'Somebody puts a memory stick with a harmful program into the ' + a + '.', way: 'stick', from: '', to: a, port: 0, is: 0 },
          mobile: { says: 'A clerk takes a photo of a contract with a private phone, and sends it out over the mobile network.', way: 'mobile', from: '', to: 'internet', port: 0, is: 0 },
          paper: { says: 'Somebody leaves a printed contract on a train.', way: 'paper', from: '', to: '', port: 0, is: 0 },
          print: { says: 'The ' + a + ' sends a contract to the ' + paper + '.', way: 'net', from: a, to: paper, port: 0, is: 0 },
          guests: { says: 'In the waiting room, a harmful program copies itself from the ' + c + ' to the ' + d + '.', way: 'net', from: c, to: d, port: 0, is: 0 },
          page: { says: 'Somebody at the ' + a + ' opens a page on port 443, and the page that comes back holds a harmful program.', way: 'net', from: 'internet', to: a, port: 443, is: 1, answer: true },
          leak: { says: 'A harmful program on the ' + a + ' sends a contract to a server on the internet, port 443.', way: 'net', from: a, to: 'internet', port: 443, is: 1 },
          update: { says: 'The ' + b + ' asks its maker’s server on the internet for an update, port 443.', way: 'net', from: b, to: 'internet', port: 443, is: 1 },
          film: { says: 'The ' + c + ' in the waiting room asks a server on the internet for a film, port 443.', way: 'net', from: c, to: 'internet', port: 443, is: 1 },
          stranger: { says: 'A stranger on the internet sends the ' + b + ' a packet for port 443, and nobody has asked for it.', way: 'net', from: 'internet', to: b, port: 443, is: 2 },
          mail: { says: 'A harmful program on the ' + a + ' sends a contract to a server on the internet, port 25.', way: 'net', from: a, to: 'internet', port: 25, is: 2 },
          far: { says: 'The ' + b + ' calls a server on the internet, port 22.', way: 'net', from: b, to: 'internet', port: 22, is: 2 },
          across: { says: 'The ' + c + ' in the waiting room asks the ' + a + ' for a page, port 443.', way: 'net', from: c, to: a, port: 443, is: 2 }
        }[k];
      }
      var HIDDEN = ['copy', 'stick', 'mobile', 'paper', 'print'].concat(two ? ['guests'] : []), OPEN = two ? ['page', 'leak', 'update', 'film'] : ['page', 'leak', 'update'], SHUT = two ? ['stranger', 'mail', 'far', 'across', 'across'] : ['stranger', 'mail', 'far'], mix = [[2, 1, 2], [2, 2, 1], [3, 1, 1]][Math.floor(item / 2) % 3];
      var seen = Math.floor(item / 4) % 5 > 0;      // in four of five questions, a firewall of its own sees something that the edge does not
      var it = until(function () {
        var five = r.shuffle(r.sample(HIDDEN, mix[0]).concat(r.sample(uniq(OPEN), mix[1]), r.sample(SHUT, mix[2]))), hosts = own.length > 2 ? r.sample(own, 2) : r.shuffle(own);
        if (uniq(five).length < 5 || (has(five, 'copy') && has(five, 'print')) !== (item % 5 === 2 && seen) || (two && !has(five, 'across') && !has(five, 'guests'))) return null;
        var all = five.map(thing), more = range(0, 5).filter(function (i) { var t = all[i]; return t.way === 'net' && t.is === 0 && (has(hosts, t.from) || has(hosts, t.to)); });
        if (more.length > 0 !== seen) return null;
        if (item % 5 === 2 && more.length < 2 && seen) return null;
        return { all: all, hosts: hosts, more: more };
      });
      var spot = two && item % 4 === 3 ? room[0] : r.pick(office), near = has(office, spot) ? office : room, far = has(office, spot) ? room : office, count = near.length - 1;
      function road(t) { var up = function (d) { return d === 'internet' ? ['internet'] : has(office, d) ? [d, 'switch'] : [d, 'access point']; }, a = up(t.from), b = up(t.to).reverse(); return a[1] && a[1] === b[0] ? [t.from, a[1], t.to] : a.concat('firewall', b); }
      function hint(t, i, w) {
        var lead = (i + 1) + ': ';
        if (t.way === 'stick') return lead + 'over which line of the map does the program come in?';
        if (t.way === 'mobile') return lead + 'which line of the map does the photo take?';
        if (t.way === 'paper') return lead + 'over which line of the map does this contract go out?';
        if (t.is === 0) return lead + 'follow the way from the ' + t.from + ' to the ' + t.to + ' on the map. Where does it pass?';
        if (w === 0) return lead + 'follow its way on the map. Where does it pass?';
        if (t.answer) return lead + 'who has begun this talk, and for which port?';
        if (t.is === 1) return lead + 'to which port does it go? And what do the rules ask about the content?';
        if (t.from === 'internet') return lead + 'which packets may come in?';
        return lead + (t.to === 'internet' ? 'which port do the rules allow?' : 'what do the rules say about the two networks?');
      }
      function blank(i) { var t = it.all[i]; return pick(String(i + 1), SEES, SEES[t.is], others([0, 1, 2], t.is).map(function (w) { return [SEES[w], hint(t, i, w)]; })); }
      var right = it.more.map(function (i) { return String(i + 1); }), off = [];
      if (right.length) off.push([['none'], 'Which things take a way that the firewall at the edge does not see? Does one of them begin or end at the ' + it.hosts[0] + ' or the ' + it.hosts[1] + '?']);
      it.all.forEach(function (t, i) {
        var n = String(i + 1);
        if (has(right, n)) { if (right.length > 1) off.push([others(right, n), 'What you have is right. Look at the other numbers once more.']); return; }
        var say = 'Number ' + n + ': ' + (t.way === 'stick' || t.way === 'paper' ? 'is there a packet at all?' : t.way === 'mobile' ? 'does this phone have one of the new firewalls?' : t.is ? 'does the firewall at the edge see it already?' : 'does it begin or end at one of the two?');
        off.push([right.concat(n), say]); off.push([[n], say]);
      });
      var blind = range(0, 5).filter(function (i) { return it.all[i].is === 0; }).map(function (i) { return String(i + 1); });
      off.push([blind, 'That is all that the edge does not see. Which of these begin or end at one of the two?']);
      return {
        spec: { office: office, room: room, links: links.map(function (l) { return [l[0], l[1]]; }), things: it.all.map(function (t) { return [t.way, t.from, t.to, t.port, t.answer ? 'answer' : 'first']; }), spot: spot, own: it.hosts },
        stem: [
          P('A notary’s office keeps contracts that nobody else may read. One firewall stands at the edge' + (two ? ', and visitors have a network of their own in the waiting room.' : '.')),
          { t: 'network', items: [{ p: 'net', cap: 'The networks', nodes: nodes, links: links.map(function (l) { var x = { a: l[0], b: l[1] }; if (l[2]) x.kind = 'radio'; return x; }), zones: zones }] },
          P('Its rules: from inside, packets may go to port 443 on the internet, and the answers may come in. ' + (two ? 'Nothing may go from one of the two networks to the other. ' : '') + 'Everything else is blocked.'),
          TABLE(['number', 'what happens'], it.all.map(function (t, i) { return [String(i + 1), t.says]; }), 'Five things that happen')
        ],
        parts: [
          part('What does the firewall at the edge do about each of the five? One mark for 1 and 2, one for 3 and 4, one for 5.', [[blank(0), blank(1)], [blank(2), blank(3)], [blank(4)]], { show: [TABLE(['number', 'its way', 'the firewall at the edge'], it.all.map(function (t, i) { return [String(i + 1), t.way === 'stick' ? 'by hand' : t.way === 'paper' ? 'on paper' : t.way === 'mobile' ? 'the mobile network' : road(t).join(', '), SEES[t.is]]; }))] }),
          part('A harmful program runs on the ' + spot + '. To how many other devices can it go without passing the firewall? Do not count the switch' + (two ? ' and the access point' : '') + '.', [[num('devices', count, [[office.length + room.length - 1, 'Which of them are on the other side of the firewall?'], [near.length, 'Do not count the ' + spot + ' itself.'], [far.length, 'Which devices are in the same network as the ' + spot + '?'], [0, 'Follow the lines from the ' + spot + '. Where does the way to its neighbour pass?']])]]),
          part('Now the ' + it.hosts[0] + ' and the ' + it.hosts[1] + ' get a host-based firewall each. It checks the packets that come to its device or leave it. Which of 1 to 5 does one of these two see, though the firewall at the edge does not? Type the numbers, or none.', [[setOf('numbers', right.length ? right : ['none'], off)]], { why: 'A firewall on a device sees what begins or ends there, also when it stays inside the network.' })
        ]
      };
    }
  });
});
