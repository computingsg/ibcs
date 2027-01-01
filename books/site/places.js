// Where every unit and every problem set stands: six blocks and a playground. blueprint/places.json says it, and
// site/data/index.json carries that table to the site. An address is looked up there, and never worked out from a syllabus
// code. A level of a block is a section of the syllabus. The top level of a block holds its problem sets, one for each
// level below. Computational thinking is the playground.
//   var P = SSBD_PLACES(index);
//   P.address('A1.3.4')   Blk 1 #03-04
//   P.plate('A1.3.4')     #03-04, as the plate beside the door has it
//   P.find('1-0304')      { go: 'A1.3.4' }, what the box on the landing page makes of the words that a learner types
// tools/check-site.js tries every address in every form, with no browser.
(function (root) {
  'use strict';
  function two(n) { return (n < 10 ? '0' : '') + n; }

  function make(index) {
    var places = index.places;

    // ---------- codes ----------
    function row(list, code) { return (list || []).filter(function (o) { return o.code === code; })[0] || null; }
    function unit(code) { return index.flats.filter(function (f) { return f[0] === code; })[0] || null; }   // [code, old door code, title, HL only, pages]
    function openUnit(code) { return row(index.open, code); }
    function openSet(code) { return row(index.parties, code); }
    function isOpen(code) { return openUnit(code) || openSet(code); }
    function isSet(code) { return !!places.problems[code]; }
    function section(code) { return code.split('.').slice(0, 2).join('.'); }   // B2.4 for the unit B2.4.2, and for the problem set B2.4

    // ---------- blocks and levels ----------
    function building(code) { // the block that a unit or a problem set belongs to, or the playground, which has no number
      var sec = section(code);
      return places.blocks.filter(function (b) { return b.levels.indexOf(sec) >= 0; })[0] || places.playground;
    }
    function buildings() { // in the order of the syllabus: the playground stands between Blk 4 and Blk 5
      var order = Object.keys(index.floors);
      return places.blocks.concat([places.playground]).sort(function (a, b) { return order.indexOf(a.levels[0]) - order.indexOf(b.levels[0]); });
    }
    function id(b) { return b.no ? 'blk-' + b.no : 'playground'; }          // its colour in site/book.css, and its place in the picture of the estate
    function title(b) { return b.no ? 'Blk ' + b.no : 'The playground'; }
    function level(code) { var b = building(code); return b.no ? b.levels.indexOf(section(code)) + 1 : 0; }   // the level of a section. The playground has none
    function levelName(sec) { var n = level(sec); return n ? 'Level ' + n + ': ' + index.floors[sec] : places.playground.title; }
    function word(code) { return building(code).no ? 'flat' : 'unit'; }     // what a unit is called there

    // ---------- addresses ----------
    function spot(code) { return places.units[code] || places.problems[code]; }
    function plate(code) { // #03-04, or Playground 2. The problem set of the playground has no number
      var at = spot(code);
      if (at.playground) return 'Playground' + (isSet(code) ? '' : ' ' + at.playground);
      return '#' + two(at.level) + '-' + two(at.flat);
    }
    function address(code) { var at = spot(code); return (at.playground ? '' : 'Blk ' + at.block + ' ') + plate(code); }   // Blk 1 #03-04

    // ---------- names ----------
    // The last level of a block mixes nothing when it has one unit. Its problem set is then the mixed review of the whole block
    function whole(code) {
      var b = building(code);
      return !!b.no && b.levels[b.levels.length - 1] === code && index.flats.filter(function (f) { return section(f[0]) === code; }).length === 1;
    }
    function setName(code) {
      var n = level(code);
      return !n ? 'Problems of the playground' : whole(code) ? 'Problems for Levels 1 to ' + n : 'Problems for Level ' + n;
    }
    function name(code) { return isSet(code) ? setName(code) : unit(code)[2]; }
    function booklet(sec, sets) { // the PDF with the units of a section, or the one with its problem set. The sets of a block have a booklet of their own
      var all = index.booklets || {}, key = sets ? 'problems' : 'units';
      return Object.keys(all).map(function (n) { return all[n]; }).filter(function (b) { return b[key].indexOf(sec) >= 0; })[0];
    }

    // ---------- what the learner types ----------
    function span(list) { // #01-01 only, #01-01 and #01-02, #01-01 to #01-05
      return list[0] + (list.length === 1 ? ' only' : (list.length === 2 ? ' and ' : ' to ') + list[list.length - 1]);
    }
    function closedSays(code) { return (isSet(code) && !building(code).no ? '' : address(code) + ', ') + '"' + name(code) + '", has no answers on the site yet.'; }
    // The box reads what the pages print: the code of a unit (A1.3.4) or of a problem set (A1.1), and an address (Blk 1 #03-04,
    // Playground 2). What the first booklets print goes on working: a door code (A1-0304, A1-01) and an address (Blk B2 #04-02).
    // Small letters, other spaces and a missing sign do not matter. It gives back { go: code }, or { say: a sentence }, with the
    // codes to choose from (from) when an address does not say which block it is in, and no block is open (open: its number).
    function find(text, open) {
      var t = String(text).toUpperCase().replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, ' ').trim(), m;
      t = t.replace(/^(#? ?\d{1,2} ?-? ?\d{1,2}),? ((?:BLK|BLOCK)[. ]*\d+)$/, '$2 $1');   // #03-04 Blk 1
      var bare = t.replace(/^(?:BLK|BLOCK)[.: ]*/, ''), named = bare !== t, s = bare.replace(/[\s#]/g, '');
      var codes = index.flats.map(function (f) { return f[0]; }).concat(Object.keys(places.problems));
      var at = function (no, level, flat) { return codes.filter(function (c) { var x = spot(c); return x.block === no && x.level === level && x.flat === flat; }); };
      var go = function (code) { return isOpen(code) ? { go: code } : { say: closedSays(code) }; };
      var example = function (b) { var c = codes.filter(function (x) { return building(x) === b; })[0]; return c + ' or ' + address(c); };
      if (!t) return { say: 'Key in the code or the address that is printed on the first page of the unit, such as A1.3.4 or Blk 1 #03-04.' };

      // the door codes of the first booklets: B2-0402 for a unit, B2-04 for a problem set
      if ((m = /^([AB]\d)[-.]?(\d\d)-?(\d\d)$/.exec(s))) {
        var old = m[1] + '-' + m[2] + m[3], f = index.flats.filter(function (x) { return x[1] === old; })[0];
        return f ? go(f[0]) : { say: 'No unit has the code ' + old + '.' };
      }
      if ((m = /^([AB]\d)[-.]?0(\d)$/.exec(s))) s = m[1] + '.' + m[2];
      // a code of the syllabus: B2.4.2 for a unit, B2.4 for a problem set
      if ((m = /^([AB]\d)[-.]?(\d)(?:[-.]?(\d{1,2}))?$/.exec(s))) {
        var sec = m[1] + '.' + m[2], code = m[3] ? sec + '.' + Number(m[3]) : sec;
        if (codes.indexOf(code) >= 0) return go(code);
        var last = codes.filter(function (c) { return !isSet(c) && section(c) === sec; }).pop();
        var first = Object.keys(places.problems).filter(function (c) { return c.slice(0, 2) === m[1]; });
        return { say: 'The course has no ' + code + '.' + (last ? ' The units of ' + sec + ' go up to ' + last + '.' : first.length ? ' ' + m[1] + ' has ' + span(first) + '.' : '') };
      }
      if (/^[AB]\d$/.test(s)) {
        var of = places.blocks.concat([places.playground]).filter(function (b) { return b.topics.indexOf(s) >= 0; })[0];
        return { say: of ? s + ' is ' + (of.no ? 'Blk ' + of.no : 'the playground') + ', "' + of.title + '". Key in one unit of it, such as ' + example(of) + '.' : 'The course has no topic ' + s + '.' };
      }

      // the playground: a number, or its problem set
      if ((m = /^(?:THE)?PLAYGROUND-?(\d{1,2})$/.exec(s))) {
        var n = Number(m[1]), one = codes.filter(function (c) { return spot(c).playground === n; })[0];
        if (one) return go(one);
        return { say: 'The playground has no number ' + n + '. It has ' + span(codes.filter(function (c) { return !building(c).no && !isSet(c); }).map(plate)) + '.' };
      }
      if (/PLAYGROUND/.test(s)) {
        var all = codes.filter(function (c) { return !building(c).no; });
        if (/PROBLEM|SET/.test(s)) return go(all.filter(isSet)[0]);
        return { say: 'The playground has ' + all.length + ' places to open. Which one?', from: all };
      }

      // an address: Blk 1 #03-04, 1 #03-04, 1-0304, 1-3-4, and #03-04 in the block that is open
      var no = 0, level, flat;
      if ((m = /^(\d{1,2})[ #.,\/-]*(\d\d)[ .,\/-]*(\d\d)$/.exec(bare) || /^(\d{1,2})[ #.,\/-]+(\d{1,2})[ .,\/-]+(\d{1,2})$/.exec(bare))) { no = Number(m[1]); level = Number(m[2]); flat = Number(m[3]); }
      else if (!named && (m = /^#? ?(\d\d)(\d\d)$/.exec(t) || /^#? ?(\d{1,2}) ?[-.,\/ ] ?(\d{1,2})$/.exec(t))) { level = Number(m[1]); flat = Number(m[2]); if (open && at(open, level, flat).length) no = open; }
      else if (named && (m = /^(\d{1,2})$/.exec(bare))) no = Number(m[1]);
      else return { say: 'This box does not understand "' + String(text).trim().slice(0, 40) + '". Key in a code, such as A1.3.4, or an address, such as Blk 1 #03-04 or Playground 2.' };
      var blocks = places.blocks, b = blocks.filter(function (x) { return x.no === no; })[0], door = level ? '#' + two(level) + '-' + two(flat) : '';
      if (no && !b) return { say: 'The estate has no Blk ' + no + '. Its blocks are Blk 1 to Blk ' + blocks[blocks.length - 1].no + ', and there is a playground.' };
      if (b && !level) return { say: 'Blk ' + no + ' is "' + b.title + '". Key in one unit of it as well, such as ' + example(b) + '.' };
      var hits = b ? at(no, level, flat) : [].concat.apply([], blocks.map(function (x) { return at(x.no, level, flat); }));
      if (hits.length === 1) return go(hits[0]);
      if (hits.length) return { say: b ? 'More than one unit is at Blk ' + no + ' ' + door + '. Which one?' : 'Which block? ' + door + ' is in more than one.', from: hits };
      if (!b) return { say: 'No block has a ' + door + '.' };
      var there = codes.filter(function (c) { return spot(c).block === no && spot(c).level === level; });
      return { say: 'Blk ' + no + ' has no ' + door + '. ' + (there.length ? 'Level ' + level + ' has ' + span(there.map(plate)) + '.' : 'Its levels are Level 1 to Level ' + b.problems + '.') };
    }

    return { unit: unit, openUnit: openUnit, openSet: openSet, isOpen: isOpen, isSet: isSet, section: section, building: building, buildings: buildings, id: id, title: title, level: level, levelName: levelName, word: word,
      spot: spot, plate: plate, address: address, whole: whole, setName: setName, name: name, booklet: booklet, find: find };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else root.SSBD_PLACES = make;
})(typeof window !== 'undefined' ? window : this);
