/* Walks the labs that site/labkit.js draws, in a browser, as a learner would: tools/test-site.js calls it with "labs".

   In each lab it moves the controls with the keyboard and the mouse, types or picks a guess, right and wrong, runs it, and
   compares the page with what the lab's own code gives in node (tools/check-labs.js has compared that with Python): the
   sentence, the row of the table, the mark of the guess, and the goals that are reached. Then it runs many settings on a
   narrow phone, where nothing may be wider than the screen, and it looks that nothing was stored.

   "labs kit" tries the kit itself, with a lab that no learner sees (tools/labs/kit_lab.js): each control with the keyboard
   alone, dials with steps of 0.1 that are pulled fast and do not jump, guesses that are no number, Run pressed twice, more
   tries than the table holds, pictures that stay open, and how often a screen reader is told something while a dial moves. */
'use strict';
const fs = require('fs');
const path = require('path');
const { all } = require('./check-labs.js');
const KIT = require('../site/labkit.js');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const plain = t => String(t).replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();

// pulls a dial through all its values. Gives back how far the slider itself moved on the page meanwhile
const pulled = (page, c) => page.evaluate(c => {
  const inp = document.querySelector('.ctrl [data-c="' + c + '"] input'), was = inp.value, step = Number(inp.step) || 1, all = Math.round((inp.max - inp.min) / step), ys = [];
  const set = v => { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); ys.push(Math.round(inp.getBoundingClientRect().top + window.scrollY)); };
  for (let i = 0; i <= Math.min(all, 400); i++) set(Number(inp.min) + i * step);
  set(was);
  return Math.max(...ys) - Math.min(...ys);
}, c);

async function walk(open, door, lab) {
  const no = what => { throw new Error(lab.code + ', ' + lab.name + ': ' + what); };
  let page = await open('?u=' + lab.code + '&do=lab');
  await page.waitForSelector('.labbox .labsay');
  const stored = () => page.evaluate(() => JSON.stringify(localStorage));
  const before = await stored(), now = KIT.copy(lab.start), tried = [], found = lab.goals.map(() => false);
  const text = async s => plain(await page.locator(s).innerText());
  const count = { runs: 0, wrong: 0, goals: 0, narrow: 0 };
  if ((await page.locator('nav.views a[aria-current]').innerText()) !== lab.name) no('its tab is not the current one');
  if (await page.locator('.hunt li.done').count()) no('a goal is reached before anything was done');
  if (lab.ask && await page.locator('.sofarbox').isVisible()) no('the table of tries stands there before the first try');

  // moves one control to a value, as a hand on the keyboard or the mouse would
  async function move(d, v) {
    const box = page.locator('.ctrl [data-c="' + d.c + '"]');
    if (same(now[d.c], v)) return;
    if (d.is === 'dial') {
      const inp = box.locator('input'), step = d.step || 1, steps = Math.round((v - now[d.c]) / step);
      if (Math.abs(steps) < 4) for (let i = 0; i < Math.abs(steps); i++) await box.locator('button').nth(steps > 0 ? 1 : 0).click();
      else { await inp.focus(); for (let i = 0; i < Math.abs(steps); i++) await page.keyboard.press(steps > 0 ? 'ArrowRight' : 'ArrowLeft'); if (!(await inp.evaluate(e => e === document.activeElement))) no('the dial "' + d.label + '" lost the focus while it was moved'); }
      if (Number(await inp.inputValue()) !== v) no('the dial "' + d.label + '" stands at ' + await inp.inputValue() + ', and not at ' + v);
      if (plain(await box.locator('output').innerText()) !== plain(d.says ? d.says(v) : KIT.num(v))) no('the dial "' + d.label + '" says "' + await box.locator('output').innerText() + '"');
    } else if (d.is === 'pick') {
      await box.locator('.lang[data-pick="' + v + '"]').click();
      if ((await box.locator('.lang[aria-pressed=true]').getAttribute('data-pick')) !== String(v)) no('the choice "' + d.label + '" did not change');
    } else if (d.is === 'taps') {
      for (let i = 0; i < d.n; i++) if (now[d.c][i] !== v[i]) await box.locator('[data-tap="' + i + '"]').click();
    } else if (d.is === 'order') {
      const order = now[d.c].slice();
      for (let i = 0; i < v.length; i++) for (let at = order.indexOf(v[i]); at > i; at--) { await box.locator('[data-up="' + at + '"]').click(); order.splice(at - 1, 0, order.splice(at, 1)[0]); }
      if (!same((await box.locator('li').evaluateAll(l => l.map(x => Number(x.dataset.item)))), v)) no('the list "' + d.label + '" is not in the order that was made');
    } else if (d.is === 'next') {
      for (let i = now[d.c]; i !== v; i = i % d.of + 1) await box.locator('button').click();
    }
    now[d.c] = KIT.copy(v);
  }
  async function set(S) { // a control that this setting hides keeps the value that it had: it changes nothing there
    for (let again = 0; again < 3; again++) for (const d of lab.controls) if (!same(now[d.c], S[d.c]) && await page.locator('.ctrl [data-c="' + d.c + '"]').isVisible()) await move(d, S[d.c]);
    lab.controls.forEach(d => { if (!same(now[d.c], S[d.c]) && !(d.when && !d.when(S))) no('the control "' + d.label + '" cannot be reached for ' + JSON.stringify(S)); });
    return KIT.copy(now);
  }
  async function shown(S, guess) { // the page after a run, against the lab's own code
    const R = lab.run(KIT.copy(S)), q = lab.ask ? lab.ask(S) : null, ok = guess === null ? null : KIT.right(lab, S, R, guess);
    tried.push({ S: KIT.copy(S), R, g: null });
    const lead = guess === null ? '' : ok ? 'Yes. ' : q.options ? 'Not this time. ' : 'You said ' + KIT.num(guess) + '. ';
    const want = plain(lead + lab.say(S, R, null)), got = await text('.labsay');
    if (got !== want) no('with ' + JSON.stringify(S) + ' the page says "' + got + '", and the lab\'s code gives "' + want + '"');
    const fresh = lab.goals.filter((g, i) => { if (found[i] || !g.hit(S, R, tried)) return false; found[i] = true; count.goals++; return true; });
    if (!q) await page.waitForTimeout(450);   // without a question a goal counts when the dial has come to rest
    const beside = fresh.length ? await text('.labwon') : '';
    fresh.forEach(g => { if (!beside.includes(plain(g.then))) no('the goal "' + plain(g.ask) + '" was reached, and nothing says so beside the result'); });
    const done = await page.locator('.hunt li').evaluateAll(l => l.map(x => x.classList.contains('done')));
    if (lab.ask) { if (!same(done, found)) no('after ' + JSON.stringify(S) + ' the page shows the goals as ' + done.join() + ', and not as ' + found.join()); }
    else done.forEach((d, i) => { if (found[i] && !d) no('goal ' + (i + 1) + ' is not shown as reached after ' + JSON.stringify(S)); });   // on the way to a setting, a dial may have passed one that reaches another goal
    for (const [i, g] of lab.goals.entries()) if (found[i] && !(await text('.hunt [data-goal="' + i + '"]')).includes(plain(g.then))) no('goal ' + (i + 1) + ' does not say what it shows');
    if (!(await page.locator('.labstage > *').count())) no('there is no picture after a run');
    if (q || !lab.ask) {
      if (!q) await page.locator('[data-keep]').click();
      const row = (await page.locator('table.tries tbody tr').last().locator('td').allInnerTexts()).map(plain), mine = lab.row(S, R).map(plain);
      if (!same(row.slice(0, mine.length), mine)) no('the table has the row ' + row.join(' | ') + ', and not ' + mine.join(' | '));
      if (guess !== null && !(ok ? /\u2713 right$/ : /\u2717 not right$/).test(row[row.length - 1])) no('the guess is marked "' + row[row.length - 1] + '"');
    }
    count.runs++;
    return R;
  }
  async function run(S, how) { // how: 'right', 'wrong' or 'blind'
    const q = lab.ask ? lab.ask(S) : null;
    if (!q) return shown(S, null);
    if (!(await text('.labask')).includes(plain(q.q))) no('the page asks "' + await text('.labask') + '", and not "' + q.q + '"');
    if (how === 'blind') { await page.locator('[data-blind]').click(); return shown(S, null); }
    const a = lab.of(lab.run(KIT.copy(S)), S);
    let guess;
    if (q.options) { guess = String(how === 'right' ? a : q.options.find(o => String(o[0]) !== String(a))[0]); await page.locator('[data-say="' + guess + '"]').click(); }
    else {
      guess = how === 'right' ? a : Math.round(a) + 3;
      await page.locator('#labguess').fill(how === 'right' && a >= 1000 ? a.toLocaleString('en-US') : String(guess));
      if (how === 'right') await page.keyboard.press('Enter'); else await page.locator('[data-run]').click();
    }
    if (how === 'wrong') count.wrong++;
    const R = await shown(S, guess);
    if (!(await page.locator('.labsay').evaluate(e => e === document.activeElement))) no('after a run the focus is not on the sentence that says what happened');
    return R;
  }
  if (lab.ask && lab.ask(lab.start) && !lab.ask(lab.start).options) { // an empty box is no guess
    await page.locator('[data-run]').click();
    if (!/Type a number first/.test(await text('.labsay'))) no('an empty box was taken as a guess');
  }
  await run(KIT.copy(lab.start), 'wrong');
  for (const g of lab.goals) for (const S of g.by) await run(await set(S), 'right');
  if (found.includes(false)) no('goal ' + (found.indexOf(false) + 1) + ' was not reached');
  const spread = (list, n) => list.filter((x, i) => i % Math.max(1, Math.ceil(list.length / n)) === 0);
  for (const S of spread(lab.samples(), 8)) await run(await set(S), 'blind');
  if ((await page.locator('table.tries tbody tr').count()) > 8) no('the table holds more than eight tries');
  await page.locator('.sofarbox .btn.link', { hasText: 'Clear the table' }).click();
  if (await page.locator('.sofarbox').isVisible()) no('the table was not cleared');
  if ((await stored()) !== before) no('it stored something');
  await page.context().close();

  // a narrow phone: many settings, and nothing is wider than the screen
  page = await open('?u=' + lab.code + '&do=lab', { viewport: { width: 320, height: 760 } });
  await page.waitForSelector('.labbox .labsay');
  Object.assign(now, KIT.copy(lab.start)); tried.length = 0; found.fill(false);
  const fits = async S => { const w = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (w > 1) no('on a phone of 320 px the page is ' + w + ' px too wide with ' + JSON.stringify(S)); };
  await fits(lab.start);
  for (const S of spread(lab.samples(), 12)) { const is = await set(S); await fits(is); await run(is, 'blind'); await fits(is); count.narrow++; }
  for (const d of lab.controls) if (d.is === 'dial' && await page.locator('.ctrl [data-c="' + d.c + '"]').isVisible()) { const by = await pulled(page, d.c); if (by > 1) no('on a phone the dial "' + d.label + '" jumps by ' + by + ' px while it is pulled'); }
  await page.context().close();
  console.log('labs      ' + lab.code + '  ' + lab.name.replace('Lab: ', '') + ': ' + count.runs + ' runs as the code gives them, ' + lab.goals.length + ' goals reached, a wrong guess named, ' + count.narrow + ' settings on a narrow phone, nothing stored');
}

// ---------- the kit itself ----------
async function kit(open) {
  const no = what => { throw new Error('the kit of the labs: ' + what); }, body = fs.readFileSync(path.join(__dirname, 'labs', 'kit_lab.js')), made = [];
  const go = async opts => { const page = await open('?u=B4.1.6&do=lab', opts, p => p.route(/site\/labs\/b4-0106\.js/, r => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body }))); await page.waitForSelector('.labbox .labsay'); return page; };
  const is = (got, want, what) => { if (!same(got, want)) no(what + ': ' + JSON.stringify(got) + ', and not ' + JSON.stringify(want)); made.push(what); };
  let page = await go({ viewport: { width: 900, height: 900 } });
  const box = c => page.locator('.ctrl [data-c="' + c + '"]'), press = async (k, n) => { for (let i = 0; i < (n || 1); i++) await page.keyboard.press(k); };
  const at = () => page.evaluate(() => { const e = document.activeElement; return e.getAttribute('aria-label') || e.id || e.getAttribute('data-k') || (e.classList.contains('labsay') ? 'the sentence' : e.tagName === 'SUMMARY' ? 'the fold' : e.textContent.slice(0, 40)); });
  const says = async () => plain(await page.locator('.labsay').innerText()), rows = () => page.locator('table.tries tbody tr').count(), out = async c => plain(await box(c).locator('output').innerText());
  const listen = () => page.evaluate(() => { const live = [...document.querySelectorAll('[role=status], output, [aria-live]')].filter(e => e.getAttribute('aria-live') !== 'off'); window.HEARD = []; if (!window.EAR) { window.EAR = new MutationObserver(l => { const t = l[l.length - 1].target; const e = t.closest ? t.closest('[role=status], output') : t.parentNode; if (e && e.textContent) window.HEARD.push(e.textContent); }); live.forEach(e => window.EAR.observe(e, { childList: true, characterData: true, subtree: true })); } });
  const heard = async () => { await page.waitForTimeout(700); return page.evaluate(() => window.HEARD); };

  // dials, with the keyboard alone
  await box('many').locator('button').nth(0).focus(); await press('Enter', 2);
  is([await out('many'), await at()], ['1 thing', 'dial-many'], 'a button at its end gives the focus to the slider');
  await box('tenth').locator('input').focus(); await press('ArrowRight', 3);
  is([await out('tenth'), await box('tenth').locator('input').inputValue()], ['0.3', '0.3'], 'three steps of 0.1');
  await press('Home'); is([await out('tenth'), await box('tenth').locator('input').getAttribute('aria-valuetext')], ['\u22121', '\u22121'], 'the left end has a real minus sign');
  await press('ArrowRight', 10); is(await out('tenth'), '0', 'ten steps of 0.1 from \u22121');
  await listen(); await box('many').locator('input').focus(); await press('ArrowRight', 10);
  const once = await heard(); if (once.length > 1) no('a screen reader is told ' + once.length + ' things while a dial moves ten steps: ' + once.join(' | ')); made.push('quiet while a dial moves');
  // the order and the squares
  await page.locator('[data-down="0"]').focus(); await press('Enter', 3);
  is([await page.locator('.order li').evaluateAll(l => l.map(x => x.dataset.item).join('')), /^the first, now in place 4 of 4/.test(await at())], ['1230', true], 'a thing keeps the focus on its way to the end of a list');
  await page.locator('[data-tap="0"]').focus(); await press('ArrowDown'); await press('ArrowRight', 2); await press('Space');
  is([await at(), await page.locator('.tap[aria-pressed=true]').evaluateAll(l => l.map(x => x.dataset.tap).join())], ['row 2, square 3', '0,3,10'], 'the arrow keys go over the squares');
  await press('Tab'); is(await page.evaluate(() => !document.activeElement.classList.contains('tap')), true, 'one stop of the Tab key for sixteen squares');
  // guesses that are none, and a run that is pressed twice
  await box('many').locator('input').focus(); await press('Home'); await press('ArrowRight', 2);
  for (const g of ['', ' ', 'six', '1,5', '5 points', '1e3', '9'.repeat(400), '-', '\u00bd']) { await page.locator('#labguess').fill(g); await page.locator('[data-run]').click(); if (!/^(Type a number first|That is not a number)/.test(await says()) || await rows()) no('the guess ' + JSON.stringify(g.slice(0, 9)) + ' was run: ' + await says()); }
  made.push('nine guesses that are no number');
  is(await page.locator('#labguess').getAttribute('inputmode'), 'text', 'an answer may be negative, so a phone shows its whole keyboard');
  await page.locator('#labguess').fill('\u22123'); await page.locator('[data-run]').dblclick();
  is([await rows(), /^You said \u22123\./.test(await says()), await at()], [1, true, 'the sentence'], 'Run pressed twice is one try');
  await page.locator('#labguess').fill('3'); await press('Enter'); is([await rows(), /^Yes\./.test(await says())], [2, true], 'another guess for the same setting is another try');
  await listen(); await page.locator('[data-blind]').click(); const after = await heard(); if (after.some(t => /Out come/.test(t))) no('after a run a screen reader hears the sentence twice'); made.push('the sentence is heard once');
  for (let i = 0; i < 9; i++) { await box('card').locator('button').click(); await page.locator('[data-blind]').click(); }
  is([await rows(), plain(await page.locator('.sofarbox .cap').first().innerText())], [8, 'Your last 8 tries'], 'twelve tries, and eight rows');
  // a picture that was opened in words stays open, and a button in the picture keeps the focus
  await page.locator('.labstage summary').focus(); await press('Enter'); await page.locator('[data-k="make-5"]').focus(); await press('Enter');
  is([await out('many'), await at(), await page.locator('.labstage details').evaluate(d => d.open)], ['5 things', 'make-5', true], 'a button in the picture moves a dial');
  // a goal that was reached stands beside the result, and is gone with the next move
  await box('tenth').locator('input').focus(); await press('End'); await page.locator('[data-blind]').click();
  is([/That is more than 1,000\./.test(await page.locator('.labwon').innerText()), await page.locator('.hunt li.done').count() > 0], [true, true], 'a goal is named beside the result');
  await press('Shift+Tab'); await box('tenth').locator('button').nth(0).click(); is(await page.locator('.labwon').isVisible(), false, 'and not any more after the next move');
  // without a question: what is passed does not count, what is kept stays, and the keyboard keeps its place
  await page.locator('.sofarbox .btn.link').click(); await page.locator('[data-pick="live"]').click();
  const low = plain(lab().goals[2].then), dial = await box('tenth').locator('input').boundingBox();
  await page.mouse.move(dial.x + dial.width * 0.95, dial.y + dial.height / 2); await page.mouse.down(); await page.mouse.move(dial.x + 2, dial.y + dial.height / 2, { steps: 12 }); await page.mouse.move(dial.x + dial.width * 0.8, dial.y + dial.height / 2, { steps: 12 }); await page.mouse.up();
  await page.waitForTimeout(450); const v = Number(await box('tenth').locator('input').inputValue());
  is([await out('tenth'), (await page.locator('.hunt').innerText()).includes(low), (await says()).includes(KIT.num(Math.round(1000 * v * 5) + 3))], [KIT.num(v), false, true], 'a dial that is pulled past a goal does not reach it');
  await box('tenth').locator('input').focus(); await press('Home'); await page.waitForTimeout(450); is((await page.locator('.labwon').innerText()).includes(low), true, 'a dial that rests at a goal reaches it');
  await page.locator('[data-keep]').focus(); await press('Enter', 2); is([await rows(), await at()], [1, 'It is in the table now'], 'kept once');
  await box('tenth').locator('button').nth(1).click(); await page.locator('.sofarbox .btn.link').click(); await page.locator('[data-keep]').click(); is(await rows(), 1, 'kept after the table was cleared');
  await page.context().close();
  // a phone: nothing is too wide, a dial stays where it is, a wide table slides, says so and keeps its place
  for (const width of [320, 390, 640]) {
    page = await go({ viewport: { width, height: 800 } });
    for (const way of ['ask', 'pick', 'live']) { await page.locator('[data-pick="' + way + '"]').click(); const w = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (w > 1) no('at ' + width + ' px the page is ' + w + ' px too wide, with the way ' + way); }
    is(await page.locator('.ctrl .lang code').first().evaluate(e => getComputedStyle(e).textTransform), 'none', 'code on a button is as it was typed, at ' + width + ' px');
    for (const c of ['tenth', 'many']) { const by = await pulled(page, c); if (by > 1) no('at ' + width + ' px the dial "' + c + '" jumps by ' + by + ' px while it is pulled'); }
    if (width < 640) {
      const frame = page.locator('.labstage .labframe').first(); await frame.evaluate(f => { f.scrollLeft = 90; }); await box('many').locator('button').nth(1).click();
      is([await page.locator('.labstage .labframe').first().evaluate(f => [f.scrollLeft, f.tabIndex]), await page.locator('.labstage .fcslide').first().isVisible()], [[90, 0], true], 'a wide table slides, at ' + width + ' px');
    }
    await page.context().close();
  }
  console.log('labs      the kit itself: ' + new Set(made).size + ' things tried with the keyboard, the mouse and on a phone: dials, squares, an order, odd guesses, Run pressed twice, twelve tries, a lab without a question');
  function lab() { return require('./labs/kit_lab.js'); }
}

module.exports = async (open, codes) => { if (!codes.length || codes.includes('KIT')) await kit(open); for (const { door, lab } of all()) if (!lab.mount && (!codes.length || codes.includes(lab.code))) await walk(open, door, lab); };
