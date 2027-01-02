/* Networks on the marking pages: maps of devices and lines, ladders of messages, labels inside labels, rows of bits and
   the letterboxes of a block, drawn from data. It is the site's half of typeset/network.typ: the same dictionaries,
   the same millimetres, the same shapes (typeset/art/network.json). index.html loads it beside gates.js.
   tools/check-site.js compares its shapes, its sizes and what it refuses with the printed half.

   A block of a stem or of a model answer: { t: "network", items: [ item, ... ] }. An item has "p" and may have "cap":
     { p: "net", nodes: {...}, links: [...], zones: [...] }              a map of a network
     { p: "ladder", who: [...], steps: [...], row, gap, rows, clock }    messages between two, three or four
     { p: "wrap", layers: [...], style, w, wide, scale }                 labels inside labels, or side by side as a bar
     { p: "bits", n: 6, prefix: 2, rows: [...], weights, names }         bits with a prefix
     { p: "nest", n: 64, high: 8, parts: [...], mark, ask, numbers }     the letterboxes of a block
     { p: "minutes", from: 1, to: 13, rows: [...], rule, every, unit }   bars, or cells with a number, over one scale of minutes
     { p: "medium", kind: "copper" }                                     a strip for a way to carry bits: copper, fibre, radio
     { p: "rounds", rounds: 5, labels, wrong, ask, legend }              who has a copy after each round
     { p: "ports", n: 12, groups: [...], plugs, mark, ask, joined }      the front of a switch, and which ports belong together
     { p: "checks", start: [100, 1000], gates: [...], ask, names, out }  checks in a row, and what gets past them. On a narrow
                                                                         screen it stands upright: two drawings, and site/book.css shows one
   What stands in them is said option by option at the head of typeset/network.typ, and nothing else may stand in them:
   a blank is an "ask" and never its answer. A picture in which things lie on each other, or a line runs through words,
   is refused, as it is in print.

   Three kinds of blank are judged here as well, for book.js. What is typed into the first two is compared by its value:
     { k: "text", l, a: ["2001:db8::7"], v6: true }      an address of version 6, in every right form
           v6: "short": only the shortest way to write it. v6: "full": eight groups of four digits
     { k: "text", l, a: ["192.0.2.70"], v4: true }       this one address of version 4
           v4: { in: "192.0.2.64/26", host: true, not: ["192.0.2.65"] }: every address of that network, or of a list of
           networks. host: one that a device may have, so not the first and not the last. not: what other devices have
   A trap t: [{ v, say }] is an address, met by its value too. Beside a v4 with "in" it may also be a network, such as
   "192.0.2.128/26": every address in it brings up the hint, unless it is right.
     { k: "seq", set: true, l, a: ["32", ..., "47"], d: "32 to 47", nest: { p: "nest", n: 64, high: 8 }, t }   letterboxes to choose
   The learner taps boxes of the nest, moves over them with the arrow keys and the space bar, or types "32 to 47" or
   "0, 16, 32". The boxes and the typed numbers follow each other. A trap is a set of boxes too: t: [{ v: ["0", "1"], say }]. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var N = {};
  var PT = 0.3528;                                    // a point in millimetres
  // the shapes, in millimetres round the middle of each: as in typeset/art/network.json, which says how to read them
  var SHAPES = {
    phone: { say: 'a phone', w: 4.8, h: 8.4, d: [['rect', -2.4, -4.2, 4.8, 8.4, 0.9, 'w', 'm'], ['rect', -1.75, -3.25, 3.5, 5.7, 0.2, 't', 't'], ['circle', 0, 3.3, 0.38, '', 't']] },
    tablet: { say: 'a tablet', w: 6.8, h: 8.6, d: [['rect', -3.4, -4.3, 6.8, 8.6, 0.8, 'w', 'm'], ['rect', -2.75, -3.6, 5.5, 6.5, 0.2, 't', 't'], ['circle', 0, 3.6, 0.34, '', 't']] },
    laptop: { say: 'a laptop', w: 10.4, h: 7.2, d: [['rect', -3.9, -3.6, 7.8, 5.3, 0.5, 'w', 'm'], ['rect', -3.15, -2.9, 6.3, 3.9, 0.1, 't', 't'], ['path', ['M', -4.1, 1.9, 'L', 4.1, 1.9, 'L', 5.2, 3.6, 'L', -5.2, 3.6, 'Z'], 'w', 'm'], ['line', -0.9, 2.95, 0.9, 2.95, 't']] },
    screen: { say: 'a screen', w: 9.2, h: 8, d: [['rect', -4.6, -4, 9.2, 6.1, 0.4, 'w', 'm'], ['rect', -3.9, -3.35, 7.8, 4.8, 0.1, 't', 't'], ['line', 0, 2.1, 0, 3.7, 'm'], ['line', -2.2, 3.8, 2.2, 3.8, 'b']] },
    printer: { say: 'a printer', w: 9.2, h: 8, d: [['rect', -2.6, -4, 5.2, 3, 0, 'w', 'm'], ['rect', -4.6, -1.4, 9.2, 3.9, 0.5, 'w', 'm'], ['rect', -2.9, 1, 5.8, 3, 0, 'w', 'm'], ['line', -1.9, 2.1, 1.9, 2.1, 't'], ['line', -1.9, 3, 1.9, 3, 't'], ['circle', 3.5, -0.3, 0.34, 'd', '']] },
    camera: { say: 'a camera', w: 8.8, h: 6.8, d: [['line', -1.6, 0.8, -1.6, 3.2, 'm'], ['line', -3.6, 3.3, 0.4, 3.3, 'b'], ['path', ['M', 2.2, -2.1, 'L', 4.4, -3.1, 'L', 4.4, 0.9, 'L', 2.2, -0.1, 'Z'], 't', 'm'], ['rect', -4.4, -2.9, 6.6, 3.7, 0.5, 'w', 'm'], ['circle', -3.2, -1.05, 0.36, 'd', '']] },
    watch: { say: 'a watch', w: 5.2, h: 8.8, d: [['rect', -1.5, -4.4, 3, 8.8, 0.5, 't', 'm'], ['rect', -2.6, -2.5, 5.2, 5, 1.3, 'w', 'm'], ['line', 0, 0, 0, -1.5, 'm'], ['line', 0, 0, 1.1, 0.6, 'm']] },
    ear: { say: 'a hearing aid', w: 6.2, h: 8, d: [['path', ['M', -0.6, -3.7, 'C', 2.6, -4.6, 3.8, -1.2, 2.7, 1.6, 'C', 2.1, 3.2, 0.3, 3.1, 0.3, 1.7, 'C', 1.5, 0.2, 1.3, -1.9, -0.3, -2.3, 'Z'], 't', 'm'], ['path', ['M', -0.5, -3, 'C', -3, -2.8, -3.2, 0, -2, 1.6], '', 'm'], ['circle', -1.8, 2.5, 1.1, 'w', 'm']] },
    speaker: { say: 'a speaker', w: 5.2, h: 8, d: [['rect', -2.6, -4, 5.2, 8, 0.7, 'w', 'm'], ['circle', 0, -2, 0.95, 't', 't'], ['circle', 0, 1.2, 1.75, 't', 'm'], ['circle', 0, 1.2, 0.5, 'i', '']] },
    sensor: { say: 'a sensor', w: 5.6, h: 7, d: [['rect', -2.8, -0.9, 5.6, 4.4, 0.6, 'w', 'm'], ['line', 0, -0.9, 0, -2.5, 'm'], ['circle', 0, -3, 0.5, 'd', ''], ['circle', 0, 1.3, 1.05, 't', 'm'], ['line', -2, 2.9, 2, 2.9, 't']] },
    server: { say: 'a server', w: 6, h: 9, d: [['rect', -3, -4.5, 6, 9, 0.5, 'w', 'm'], ['rect', -2.3, -3.7, 4.6, 1.7, 0.2, 't', 't'], ['circle', 1.6, -2.85, 0.3, 'i', ''], ['rect', -2.3, -1.5, 4.6, 1.7, 0.2, 't', 't'], ['circle', 1.6, -0.65, 0.3, 'i', ''], ['rect', -2.3, 0.7, 4.6, 1.7, 0.2, 't', 't'], ['circle', 1.6, 1.5499999999999998, 0.3, 'i', ''], ['line', -2.3, 3.2, 2.3, 3.2, 't'], ['line', -2.3, 3.8, 2.3, 3.8, 't']] },
    servers: { say: 'a room of servers', w: 13.4, h: 9, d: [['rect', -6.7, -4.5, 4.4, 9, 0.3, 'w', 'm'], ['rect', -6.1000000000000005, -3.8, 3.2, 1.3, 0.1, 't', 't'], ['rect', -6.1000000000000005, -2, 3.2, 1.3, 0.1, 't', 't'], ['rect', -6.1000000000000005, -0.2, 3.2, 1.3, 0.1, 't', 't'], ['rect', -6.1000000000000005, 1.6, 3.2, 1.3, 0.1, 't', 't'], ['line', -6.1000000000000005, 3.7, -2.9000000000000004, 3.7, 't'], ['rect', -2.2, -4.5, 4.4, 9, 0.3, 'w', 'm'], ['rect', -1.6, -3.8, 3.2, 1.3, 0.1, 't', 't'], ['rect', -1.6, -2, 3.2, 1.3, 0.1, 't', 't'], ['rect', -1.6, -0.2, 3.2, 1.3, 0.1, 't', 't'], ['rect', -1.6, 1.6, 3.2, 1.3, 0.1, 't', 't'], ['line', -1.6, 3.7, 1.5999999999999996, 3.7, 't'], ['rect', 2.3, -4.5, 4.4, 9, 0.3, 'w', 'm'], ['rect', 2.9, -3.8, 3.2, 1.3, 0.1, 't', 't'], ['rect', 2.9, -2, 3.2, 1.3, 0.1, 't', 't'], ['rect', 2.9, -0.2, 3.2, 1.3, 0.1, 't', 't'], ['rect', 2.9, 1.6, 3.2, 1.3, 0.1, 't', 't'], ['line', 2.9, 3.7, 6.1, 3.7, 't']] },
    nic: { say: 'a network interface card', w: 9.4, h: 6.8, d: [['path', ['M', -4.7, -3.4, 'L', 4.7, -3.4, 'L', 4.7, 1.7, 'L', 3.5, 1.7, 'L', 3.5, 3.4, 'L', -1.9, 3.4, 'L', -1.9, 1.7, 'L', -4.7, 1.7, 'Z'], 't', 'm'], ['line', -1.1, 2.1, -1.1, 3.3, 't'], ['line', -0.3, 2.1, -0.3, 3.3, 't'], ['line', 0.5, 2.1, 0.5, 3.3, 't'], ['line', 1.3, 2.1, 1.3, 3.3, 't'], ['line', 2.1, 2.1, 2.1, 3.3, 't'], ['line', 2.9, 2.1, 2.9, 3.3, 't'], ['rect', -4.7, -2.3, 2.6, 2.9, 0, 'w', 'm'], ['rect', -0.6, -2.3, 3.2, 2.3, 0.1, 'i', '']] },
    'switch': { say: 'a switch', w: 11.4, h: 6, d: [['rect', -5.7, -3, 11.4, 6, 0.6, 'w', 'm'], ['line', -3.4, -1.85, 2.9, -1.85, 'm'], ['path', ['M', 3.9, -1.85, 'L', 2.75, -1.23, 'L', 2.75, -2.47, 'Z'], 'i', ''], ['line', -2.9, -0.45, 3.4, -0.45, 'm'], ['path', ['M', -3.9, -0.45, 'L', -2.75, -1.07, 'L', -2.75, 0.17, 'Z'], 'i', ''], ['rect', -4.6, 1, 1.36, 1.1, 0, 'i', ''], ['rect', -2.6399999999999997, 1, 1.36, 1.1, 0, 'i', ''], ['rect', -0.6799999999999997, 1, 1.36, 1.1, 0, 'i', ''], ['rect', 1.2800000000000002, 1, 1.36, 1.1, 0, 'i', ''], ['rect', 3.24, 1, 1.36, 1.1, 0, 'i', '']] },
    router: { say: 'a router', w: 9, h: 9, d: [['circle', 0, 0, 4.5, 'w', 'm'], ['line', -4, 0, -1.7, 0, 'm'], ['path', ['M', -0.75, 0, 'L', -1.9, 0.62, 'L', -1.9, -0.62, 'Z'], 'i', ''], ['line', 4, 0, 1.7, 0, 'm'], ['path', ['M', 0.75, 0, 'L', 1.9, -0.62, 'L', 1.9, 0.62, 'Z'], 'i', ''], ['line', 0, -1, 0, -2.9, 'm'], ['path', ['M', 0, -3.9, 'L', 0.62, -2.75, 'L', -0.62, -2.75, 'Z'], 'i', ''], ['line', 0, 1, 0, 2.9, 'm'], ['path', ['M', 0, 3.9, 'L', -0.62, 2.75, 'L', 0.62, 2.75, 'Z'], 'i', '']] },
    firewall: { say: 'a firewall', w: 9, h: 7.6, d: [['rect', -4.5, -3.8, 9, 7.6, 0, 't', 'm'], ['line', -4.5, -1.9, 4.5, -1.9, 'm'], ['line', -4.5, 0, 4.5, 0, 'm'], ['line', -4.5, 1.9, 4.5, 1.9, 'm'], ['line', -1.5, -3.8, -1.5, -1.9, 'm'], ['line', 1.5, -3.8, 1.5, -1.9, 'm'], ['line', -1.5, 0, -1.5, 1.9, 'm'], ['line', 1.5, 0, 1.5, 1.9, 'm'], ['line', -3, -1.9, -3, 0.0, 'm'], ['line', 0, -1.9, 0, 0.0, 'm'], ['line', 3, -1.9, 3, 0.0, 'm'], ['line', -3, 1.9, -3, 3.8, 'm'], ['line', 0, 1.9, 0, 3.8, 'm'], ['line', 3, 1.9, 3, 3.8, 'm']] },
    ap: { say: 'an access point', w: 8.2, h: 7.2, d: [['rect', -3.5, 1.6, 7, 2, 1, 'w', 'm'], ['circle', 0, 2.6, 0.36, 'd', ''], ['path', ['M', 1.15, 0.14, 'C', 0.55, -0.58, -0.55, -0.58, -1.15, 0.14], '', 'm'], ['path', ['M', 2.3, -0.83, 'C', 1.1, -2.26, -1.1, -2.26, -2.3, -0.83], '', 'm'], ['path', ['M', 3.45, -1.79, 'C', 1.65, -3.94, -1.65, -3.94, -3.45, -1.79], '', 'm']] },
    modem: { say: 'a modem', w: 10.4, h: 5.8, d: [['rect', -5.2, -2.9, 10.4, 5.8, 0.6, 'w', 'm'], ['line', 0, -2.9, 0, 2.9, 't'], ['path', ['M', -4.4, 1.1, 'L', -3.7, 1.1, 'L', -3.7, -1.1, 'L', -2.7, -1.1, 'L', -2.7, 1.1, 'L', -1.7, 1.1, 'L', -1.7, -1.1, 'L', -0.8, -1.1], '', 'm'], ['path', ['M', 0.8, 0, 'C', 1.2, -2.1, 2, -2.1, 2.6, 0, 'C', 3.2, 2.1, 4, 2.1, 4.4, 0], '', 'm']] },
    gateway: { say: 'a gateway', w: 10.4, h: 6.4, d: [['rect', -5.2, -3.2, 5.2, 6.4, 0, 'w', 'm'], ['path', ['M', 0, -3.2, 'L', 3.6, -3.2, 'C', 4.7, -3.2, 5.2, -2.7, 5.2, -1.6, 'L', 5.2, 1.6, 'C', 5.2, 2.7, 4.7, 3.2, 3.6, 3.2, 'L', 0, 3.2, 'Z'], 't', 'm'], ['line', -2.6, 0, 2.6, 0, 'm'], ['path', ['M', 3.6, 0, 'L', 2.45, 0.62, 'L', 2.45, -0.62, 'Z'], 'i', ''], ['path', ['M', -3.6, 0, 'L', -2.45, -0.62, 'L', -2.45, 0.62, 'Z'], 'i', '']] },
    tower: { say: 'a mobile mast', w: 9.4, h: 9.4, d: [['line', -2.5, 4.7, 0, -2, 'm'], ['line', 2.5, 4.7, 0, -2, 'm'], ['line', -1.55, 2.2, 1.55, 2.2, 't'], ['line', -0.8, 0.2, 0.8, 0.2, 't'], ['line', -2.3, 4.2, 1.5, 2.3, 't'], ['line', 2.3, 4.2, -1.5, 2.3, 't'], ['circle', 0, -2.6, 0.6, 'd', ''], ['path', ['M', 1.41, -1.33, 'C', 2.06, -2.05, 2.06, -3.15, 1.41, -3.87], '', 'm'], ['path', ['M', -1.41, -3.87, 'C', -2.06, -3.15, -2.06, -2.05, -1.41, -1.33], '', 'm'], ['path', ['M', 2.45, -0.39, 'C', 3.58, -1.65, 3.58, -3.55, 2.45, -4.81], '', 'm'], ['path', ['M', -2.45, -4.81, 'C', -3.58, -3.55, -3.58, -1.65, -2.45, -0.39], '', 'm']] },
    cloud: { say: 'a cloud', w: 14, h: 8.4, 'in': [0, 1, 7.4, 'i'], d: [['path', ['M', -3.9, 4, 'C', -7.4, 4, -7.6, -0.4, -4.6, -0.7, 'C', -4.7, -3.6, -1, -4.8, 0.5, -2.6, 'C', 2.2, -4.3, 5.1, -2.9, 4.6, -0.6, 'C', 7.5, -0.4, 7.4, 4, 3.9, 4, 'Z'], 'w', 'm']] },
    block: { say: 'a block of flats', w: 9, h: 11.4, 'in': [0, -3.45, 8.4, 'w'], d: [['rect', -4, -5.3, 8, 8.7, 0, 'w', 'm'], ['rect', -4, -5.3, 8, 3.7, 0, 'd', 'm'], ['rect', -3.1, -0.7, 1.5, 1.2, 0, 't', 't'], ['rect', -0.75, -0.7, 1.5, 1.2, 0, 't', 't'], ['rect', 1.6, -0.7, 1.5, 1.2, 0, 't', 't'], ['rect', -3.1, 1.4, 1.5, 1.2, 0, 't', 't'], ['rect', -0.75, 1.4, 1.5, 1.2, 0, 't', 't'], ['rect', 1.6, 1.4, 1.5, 1.2, 0, 't', 't'], ['line', -3.7, 3.4, -3.7, 5.6, 'm'], ['line', -1.2, 3.4, -1.2, 5.6, 'm'], ['line', 1.2, 3.4, 1.2, 5.6, 'm'], ['line', 3.7, 3.4, 3.7, 5.6, 'm'], ['line', -4.5, 5.7, 4.5, 5.7, 'b']] },
    shop: { say: 'a shop', w: 9.4, h: 8, d: [['rect', -4, -1.9, 8, 5.8, 0, 'w', 'm'], ['path', ['M', -4, -4, 'L', 4, -4, 'L', 4.7, -1.2, 'L', -4.7, -1.2, 'Z'], 't', 'm'], ['line', -2, -4, -2.35, -1.2, 'm'], ['line', 0, -4, 0, -1.2, 'm'], ['line', 2, -4, 2.35, -1.2, 'm'], ['rect', -3, 0, 3.2, 2.2, 0, 't', 't'], ['rect', 1.2, 0, 1.9, 3.9, 0, 'w', 'm']] },
    helper: { say: 'a helper', w: 7, h: 9.8, 'in': [0, 2.2, 8.8, 'i'], d: [['path', ['M', -3.5, 4.9, 'L', -3.5, 1.7, 'C', -3.5, -0.7, -1.8, -1.1, 0, -1.1, 'C', 1.8, -1.1, 3.5, -0.7, 3.5, 1.7, 'L', 3.5, 4.9, 'Z'], 't', 'm'], ['circle', 0, -3, 1.9, 'w', 'm'], ['path', ['M', -1.9, -3, 'C', -2, -5.5, 2, -5.5, 1.9, -3, 'C', 0.9, -4, -0.9, -4, -1.9, -3, 'Z'], 'i', '']] },
    box: { say: 'a letterbox', w: 8.4, h: 6.2, 'in': [0, 0.9, 7.6, 'i'], d: [['rect', -4.2, -3.1, 8.4, 6.2, 0.4, 'w', 'm'], ['rect', -2.8, -2.2, 5.6, 0.9, 0.4, 'i', ''], ['circle', 3.1, 1.9, 0.34, 'i', '']] },
    table: { say: 'a table', w: 13, h: 8, d: [['rect', -6.5, -1.4, 13, 1.3, 0.3, 't', 'm'], ['line', -5.4, -0.1, -5.9, 4, 'm'], ['line', 5.4, -0.1, 5.9, 4, 'm'], ['rect', -4.4, -4, 4.6, 2.6, 0.2, 'w', 'm'], ['line', -3.5, -3.1, -0.7, -3.1, 'b'], ['rect', 1.9, -2.1, 3, 0.7, 0, 'w', 't'], ['rect', 2.2, -2.8, 3, 0.7, 0, 'w', 't']] },
    note: { say: 'a note', w: 7, h: 5.2, d: [['path', ['M', -3.5, -2.6, 'L', 2, -2.6, 'L', 3.5, -1.1, 'L', 3.5, 2.6, 'L', -3.5, 2.6, 'Z'], 'w', 'm'], ['path', ['M', 2, -2.6, 'L', 2, -1.1, 'L', 3.5, -1.1], '', 't'], ['line', -2.5, -0.9, 1, -0.9, 't'], ['line', -2.5, 0.3, 2.4, 0.3, 't'], ['line', -2.5, 1.5, 1.6, 1.5, 't']] },
    card: { say: 'a card', w: 6.4, h: 4.4, 'in': [0, 0, 8.4, 'i'], d: [['rect', -3.2, -2.2, 6.4, 4.4, 0.4, 'w', 'm']] },
    envelope: { say: 'an envelope', w: 8, h: 5.4, d: [['rect', -4, -2.7, 8, 5.4, 0.3, 'w', 'm'], ['path', ['M', -4, -2.5, 'L', 0, 0.7, 'L', 4, -2.5], '', 'm']] },
    pouch: { say: 'a locked pouch', w: 8.4, h: 8.2, d: [['path', ['M', -1.7, -2.3, 'C', -5, -0.3, -4.9, 4.1, -2.9, 4.1, 'L', 2.9, 4.1, 'C', 4.9, 4.1, 5, -0.3, 1.7, -2.3, 'Z'], 't', 'm'], ['path', ['M', -2.3, -4.1, 'L', 2.3, -4.1, 'L', 1.5, -2.3, 'L', -1.5, -2.3, 'Z'], 'w', 'm'], ['path', ['M', 0.9, 0.6, 'C', 0.9, -0.6, -0.9, -0.6, -0.9, 0.6], '', 'm'], ['rect', -1.4, 0.6, 2.8, 2.2, 0.3, 'i', '']] },
    lock: { say: 'a shut lock', w: 6, h: 7.4, d: [['path', ['M', -1.8, -0.4, 'L', -1.8, -1.5, 'C', -1.8, -4.3, 1.8, -4.3, 1.8, -1.5, 'L', 1.8, -0.4], '', 'b'], ['rect', -3, -0.5, 6, 4.2, 0.5, 't', 'm'], ['circle', 0, 1.1, 0.6, 'i', ''], ['line', 0, 1.1, 0, 2.5, 'b']] },
    'open-lock': { say: 'an open lock', w: 8.4, h: 7.4, d: [['path', ['M', -1.2, -0.4, 'L', -1.2, -1.5, 'C', -1.2, -4.3, -4.8, -4.3, -4.8, -1.5, 'L', -4.8, -1], '', 'b'], ['rect', -3, -0.5, 6, 4.2, 0.5, 't', 'm'], ['circle', 0, 1.1, 0.6, 'i', ''], ['line', 0, 1.1, 0, 2.5, 'b']] },
    'round-key': { say: 'a key with a round head', w: 9.6, h: 4.4, 'in': [-0.1, -2, 7.4, 'i'], d: [['rect', -1, -0.5, 5.6, 1, 0, 'w', 'm'], ['rect', 2.1, 0.5, 0.8, 1.3, 0, 'i', ''], ['rect', 3.5, 0.5, 0.8, 0.9, 0, 'i', ''], ['circle', -2.8, 0, 2, 'w', 'm'], ['circle', -3.2, 0, 0.6, 'i', '']] },
    'square-key': { say: 'a key with a square head', w: 9.6, h: 4.4, 'in': [-0.1, -2, 7.4, 'i'], d: [['rect', -1, -0.5, 5.6, 1, 0, 't', 'm'], ['path', ['M', 1.7, 0.5, 'L', 2.5, 1.8, 'L', 3.3, 0.5, 'Z'], 'i', ''], ['path', ['M', 3.3, 0.5, 'L', 3.9, 1.5, 'L', 4.5, 0.5, 'Z'], 'i', ''], ['rect', -4.7, -2, 4, 4, 0.2, 't', 'm'], ['rect', -3.9, -0.55, 1.1, 1.1, 0, 'i', '']] }
  };
  N.SHAPES = SHAPES;
  function keys(o) { return Object.keys(o || {}); }
  function has(list, x) { return list.indexOf(x) >= 0; }
  function need(ok, say) { if (!ok) throw new Error(say); }
  function or(v, d) { return v == null ? d : v; }
  function list(v) { return v == null || v === false ? [] : Array.isArray(v) ? v : [v]; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function most(a) { return Math.max.apply(null, a); }
  function least(a) { return Math.min.apply(null, a); }
  function asks(o, what) { return has(list(o.ask), what); }
  function one(v) { return Math.round(v * 10) / 10; }
  function isAddress(s) { return /^[0-9A-Fa-f.:\/-]+$/.test(s) && /[0-9]/.test(s); }
  // how wide some words are, about, in mm: the page and the site both reckon with this, and neither measures
  function wide(s, pt) { s = String(or(s, '')); return Array.from(s).length * pt * PT * (isAddress(s) ? 0.57 : 0.47); }
  function thousands(n) { return String(n).replace(/(\d)(\d{3})$/, '$1,$2'); }
  function bytesOf(n) { return n === 1 ? '1 byte' : thousands(n) + ' bytes'; }

  // ---------- 1. a map of a network ----------
  function half(n) {
    var k = or(n.size, 1), kind = or(n.kind, 'dot');
    return kind === 'dot' ? [3.5 * k, 3.5 * k] : kind === 'blank' ? [5.8 * k, 3.9 * k] : [SHAPES[kind].w / 2 * k, SHAPES[kind].h / 2 * k];
  }
  function isRound(n) { return has(['dot', 'router'], or(n.kind, 'dot')); }
  function linesOf(n) {                               // the words beside a node: [height, words or null for a line to write on, size]
    var out = [];
    if (asks(n, 'name')) out.push([5.4, null, 0]); else if (n.name) out.push([3.8, n.name, 8.4]);
    if (asks(n, 'sub')) out.push([5.4, null, 0]); else if (n.sub) out.push([3.4, n.sub, 7.8]);
    return out;
  }
  function wordsBox(n) {                              // where they stand: left, top, right, bottom, round the middle of the node
    var h = half(n), a = h[0], b = h[1], rows = linesOf(n), high = sum(rows.map(function (r) { return r[0]; })), side = or(n.side, 'below');
    var w = rows.length ? most(rows.map(function (r) { return r[1] === null ? 17 : wide(r[1], r[2]); })) : 0;
    if (!rows.length) return null;
    return side === 'below' ? [-w / 2, b + 0.7, w / 2, b + 0.7 + high] : side === 'above' ? [-w / 2, -b - 0.7 - high, w / 2, -b - 0.7] : side === 'left' ? [-a - 1 - w, -high / 2, -a - 1, high / 2] : [a + 1, -high / 2, a + 1 + w, high / 2];
  }
  function room(n) {                                  // a node with its words, its mark and the line round it
    var h = half(n), more = n.on ? 1.4 : 0, r = [-h[0] - more, -h[1] - more, h[0] + more, h[1] + more], w = wordsBox(n);
    if (w) r = [Math.min(r[0], w[0]), Math.min(r[1], w[1]), Math.max(r[2], w[2]), Math.max(r[3], w[3])];
    if ('mark' in n) r = [r[0], Math.min(r[1], -h[1] - 2.5), Math.max(r[2], h[0] + 2.9), r[3]];
    return r;
  }
  function set(r, n) { return [r[0] + n.at[0], r[1] + n.at[1], r[2] + n.at[0], r[3] + n.at[1]]; }
  function zoneBox(d, z) {
    var pad = or(z.pad, 2.5), words = z.name ? 3.6 : 0, low = z.side === 'bottom', r, x0, y0, x1, y1, want, m;
    if (z.box) return z.box;
    r = z.around.map(function (k) { return set(room(d.nodes[k]), d.nodes[k]); });
    function side(i) { return r.map(function (q) { return q[i]; }); }
    x0 = least(side(0)) - pad; y0 = least(side(1)) - pad - (low ? 0 : words); x1 = most(side(2)) + pad; y1 = most(side(3)) + pad + (low ? words : 0);
    want = wide(z.name, 7.6) + 4;
    if (x1 - x0 < want) { m = (want - x1 + x0) / 2; x0 -= m; x1 += m; }
    return [x0, y0, x1 - x0, y1 - y0];
  }
  function border(n, q) {                             // where a line from a node towards the point q leaves it
    var dx = q[0] - n.at[0], dy = q[1] - n.at[1], l = Math.sqrt(dx * dx + dy * dy), h = half(n), ux, uy, out;
    if (!l) return n.at;
    ux = dx / l; uy = dy / l;
    out = isRound(n) ? h[0] : Math.min(ux ? h[0] / Math.abs(ux) : 1000, uy ? h[1] / Math.abs(uy) : 1000);
    return [n.at[0] + ux * (out + 0.5), n.at[1] + uy * (out + 0.5)];
  }
  function gaps(pts) { return pts.slice(1).map(function (b, i) { var a = pts[i]; return Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)); }); }
  function along(pts, t) {                            // a point at the part t of a way, and the direction there
    var legs = gaps(pts), left = sum(legs) * t, i, a, b, k, l;
    for (i = 0; i < legs.length; i += 1) {
      l = legs[i];
      if (left <= l || i === legs.length - 1) { a = pts[i]; b = pts[i + 1]; k = l ? left / l : 0; l = Math.max(l, 0.001); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
      left -= l;
    }
    return pts[0].concat([1, 0]);
  }
  function wayOf(d, l) {
    var a = d.nodes[l.a], b = d.nodes[l.b], via = l.via || [], bow = l.bend || 0, far, c, p, q, out, i, t;
    if (!bow) return [border(a, via.length ? via[0] : b.at)].concat(via, [border(b, via.length ? via[via.length - 1] : a.at)]);
    far = gaps([a.at, b.at])[0];
    c = [(a.at[0] + b.at[0]) / 2 + (b.at[1] - a.at[1]) / far * 2 * bow, (a.at[1] + b.at[1]) / 2 - (b.at[0] - a.at[0]) / far * 2 * bow];
    p = border(a, c); q = border(b, c); out = [];
    for (i = 0; i <= 16; i += 1) { t = i / 16; out.push([0, 1].map(function (k) { return Math.pow(1 - t, 2) * p[k] + 2 * t * (1 - t) * c[k] + t * t * q[k]; })); }   // eslint-disable-line no-loop-func
    return out;
  }
  function tagOf(l, way) {                            // what stands on a line: its words, its box or its letter, as a rectangle
    var at = along(way, or(l.t, 0.5)), s = 'mark' in l ? [4.6, 4.6] : l.ask === true ? [8, 5] : or(l.say, '') !== '' ? [wide(l.say, 8.2) + 1.4, 3.6] : null;
    return s && [at[0] - s[0] / 2, at[1] - s[1] / 2, at[0] + s[0] / 2, at[1] + s[1] / 2];
  }
  function edges(d) {
    var r = keys(d.nodes).map(function (k) { return set(room(d.nodes[k]), d.nodes[k]); }).concat((d.zones || []).map(function (z) { var q = zoneBox(d, z); return [q[0], q[1], q[0] + q[2], q[1] + q[3]]; }));
    (d.links || []).forEach(function (l) {
      var way = wayOf(d, l), tag = tagOf(l, way);
      if (tag) r.push(tag);
      way.forEach(function (p) { r.push([p[0] - 0.5, p[1] - 0.5, p[0] + 0.5, p[1] + 0.5]); });
    });
    function side(i) { return r.map(function (q) { return q[i]; }); }
    return [least(side(0)) - 0.4, least(side(1)) - 0.4, most(side(2)) + 0.4, most(side(3)) + 0.4];
  }
  function meet(p, q) { return p[0] + 0.3 < q[2] && q[0] + 0.3 < p[2] && p[1] + 0.3 < q[3] && q[1] + 0.3 < p[3]; }
  function holds(r, p) { return r[0] + 0.3 < p[0] && p[0] < r[2] - 0.3 && r[1] + 0.3 < p[1] && p[1] < r[3] - 0.3; }
  function shown(l) { return !l.hide; }
  function netFlaws(d) {                              // as net-flaws() of the printed half, in the same order
    var bad = [], names = keys(d.nodes), links = (d.links || []).filter(shown), ways, tags, rooms = names.map(function (k) { return set(room(d.nodes[k]), d.nodes[k]); });
    rooms.forEach(function (a, i) { rooms.forEach(function (b, j) { if (i < j && meet(a, b)) bad.push(names[i] + ' and ' + names[j] + ' lie on each other'); }); });
    ways = links.map(function (l) { var way = wayOf(d, l), n = Math.max(2, Math.ceil(sum(gaps(way)) / 0.8)), out = [], i; for (i = 0; i <= n; i += 1) out.push(along(way, i / n)); return out; });
    tags = links.map(function (l) { return tagOf(l, wayOf(d, l)); });
    links.forEach(function (l, i) {
      var line = 'the line from ' + l.a + ' to ' + l.b;
      names.forEach(function (name) {
        var n = d.nodes[name], words = wordsBox(n), h = half(n);
        function runs(r) { r = set(r, n); return ways[i].some(function (p) { return holds(r, p); }); }
        if (name !== l.a && name !== l.b && runs([-h[0], -h[1], h[0], h[1]])) bad.push(line + ' runs through ' + name);
        if (words && runs(words)) bad.push(line + ' runs through the words of ' + name + ': give them another side');
        if (tags[i] && meet(tags[i], set(room(n), n))) bad.push('what stands on ' + line + ' lies on ' + name + ': give it another t, or more room');
      });
      links.forEach(function (m, j) {
        if (i !== j && tags[i] && ways[j].some(function (p) { return holds(tags[i], p); })) bad.push('the line from ' + m.a + ' to ' + m.b + ' runs through what stands on ' + line);
        if (i < j && tags[i] && tags[j] && meet(tags[i], tags[j])) bad.push('what stands on two lines meets, at ' + line);
      });
    });
    return bad;
  }

  // ---------- 2. a ladder of messages ----------
  function plan(d) {
    var row = or(d.row, 6.4), gap = or(d.gap, 56), at = -1, L = { row: row, gap: gap }, ends, last, beside;
    L.who = d.who.map(function (w) { return typeof w === 'string' ? { name: w } : w; });
    last = L.who.length - 1;
    L.steps = d.steps.map(function (s) {
      var q = Object.assign({}, s);
      if ('at' in q) at = q.at; else if ('band' in q) q.at = q.band; else { at += 1; q.at = at; }
      return q;
    });
    ends = L.steps.map(function (s) { return 'from' in s ? s.at + or(s.takes, 0.6) : 'band' in s ? s.to + 0.6 : 'to' in s ? s.to : s.at + 2.8 / row; });
    L.rows = or(d.rows, most([0].concat(ends)) + 0.3);
    L.sideOf = function (s) { return s.side || (or(s.wait, or(s.note, 0)) === 0 ? 'left' : 'right'); };
    function line(s) { return or(s.wait, or(s.note, 0)); }
    function needs(s) { return (s.ask === true ? or(s.wide, 16) : wide(s.say, 7.8)) + ('wait' in s ? 5 : 3); }
    function head(w) { return Math.max(20, wide(w.name, 8.4) + 5) / 2; }
    beside = L.steps.filter(function (s) { return 'wait' in s || 'note' in s; });
    L.left = most([head(L.who[0])].concat(beside.filter(function (s) { return L.sideOf(s) === 'left' && line(s) === 0; }).map(needs))) +
      most([0].concat(L.steps.filter(function (s) { return 'band' in s; }).map(function (s) { return wide(s.say, 7.6) + 3; }), (d.clock || []).map(function (c) { return wide(c[1], 7.4) + 2; })));
    L.right = most([head(L.who[last])].concat(beside.filter(function (s) { return L.sideOf(s) === 'right' && line(s) === last; }).map(needs)));
    L.tall = L.who.some(function (w) { return w.kind; }) ? 15.5 : 8;
    L.w = L.left + gap * last + L.right + 0.4;
    L.h = L.tall + 2.9 + row * L.rows + 2.4;
    L.x = function (i) { return L.left + gap * i; };
    L.y = function (r) { return L.tall + 4.6 + row * r; };
    return L;
  }
  function arrows(L) {                                // every arrow in mm, and where its words stand
    var out = [], last = L.who.length - 1;
    L.steps.forEach(function (s, i) {
      if (!('from' in s)) return;
      var kind = or(s.kind, 'card'), y0 = L.y(s.at), dy = L.y(s.at + or(s.takes, 0.6)) - y0, to = s.to === 'all' ? (s.from < last ? [last] : []).concat(s.from > 0 ? [0] : []) : [s.to];
      to.forEach(function (t, n) {
        var way = t > s.from ? 1 : -1, xa = L.x(s.from) + way * 0.5, dx = L.x(t) - way * 0.5 - xa, far = Math.sqrt(dx * dx + dy * dy), box = s.ask === true;
        var part = s.lost == null || s.lost === false ? 1 : s.lost === true ? 0.72 : s.lost, w = box ? or(s.wide, 17) : wide(s.say, 8.2);
        var where = 't' in s ? s.t * part : part === 1 ? 0.5 : box ? 0.5 * part : Math.max(0.2, Math.min(0.5, part - (w / 2 + 1.6) / far));
        out.push({ i: i, s: s, kind: kind, first: !n, to: t, way: way, xa: xa, y0: y0, dx: dx, dy: dy, far: far, ux: dx / far, uy: dy / far, part: part,
          words: n || !w ? null : { x: xa + dx * where, y: y0 + dy * where, wide: w, asks: box, low: box ? -2.6 : kind === 'sealed' ? -4.8 : -4.2, high: box ? 2.6 : kind === 'sealed' ? -2.1 : -1.5 } });
      });
    });
    return out;
  }
  function ladderFlaws(d) {                           // as ladder-flaws() of the printed half, in the same order
    var L = plan(d), bad = [], all = arrows(L).filter(function (a) { return !a.s.hide; }), bands = L.steps.filter(function (s) { return 'band' in s; });
    function called(a) { return a.s.say ? '"' + a.s.say + '"' : 'step ' + (a.i + 1); }
    all.forEach(function (a) {                        // points on the arrow, and the ends of its cross
      var n = Math.max(2, Math.ceil(a.far * a.part / 0.8)), i, x, y;
      a.pts = [];
      for (i = 0; i <= n; i += 1) a.pts.push([a.xa + a.dx * a.part * i / n, a.y0 + a.dy * a.part * i / n]);
      if (a.part < 1) { x = a.xa + a.dx * a.part + a.ux * 1.3; y = a.y0 + a.dy * a.part + a.uy * 1.3; a.pts.push([x - 1.2, y - 1.2], [x + 1.2, y - 1.2], [x, y], [x - 1.2, y + 1.2], [x + 1.2, y + 1.2]); }
    });
    all.forEach(function (a) {
      var w = a.words, ex = w && w.asks ? 1 : a.ux * a.way, ey = w && w.asks ? 0 : a.uy * a.way;
      all.forEach(function (b) {
        if (b.i === a.i) return;
        if (w && b.pts.some(function (p) { var rx = p[0] - w.x, ry = p[1] - w.y, across = ry * ex - rx * ey; return Math.abs(rx * ex + ry * ey) < w.wide / 2 && w.low + 0.1 < across && across < w.high - 0.1; })) bad.push('the arrow of ' + called(b) + ' runs through the words of ' + called(a));
        if (a.first && 'mark' in a.s && b.pts.some(function (p) { return Math.pow(p[0] - a.xa - a.ux * 5, 2) + Math.pow(p[1] - a.y0 - a.uy * 5, 2) < 3.6; })) bad.push('the arrow of ' + called(b) + ' runs through the letter of ' + called(a));
      });
    });
    L.steps.filter(function (s) { return 'note' in s || 'wait' in s; }).forEach(function (s) {
      var way = L.sideOf(s) === 'left' ? -1 : 1, x = L.x(or(s.wait, or(s.note, 0))) + way * ('wait' in s ? 3.4 : 1.6), far = x + way * (s.ask === true ? or(s.wide, 16) : wide(s.say, 7.8));
      var y = 'wait' in s ? (L.y(s.at) + L.y(s.to)) / 2 : L.y(s.at), high = s.ask === true ? 2.5 : 1.4;
      all.forEach(function (b) { if (b.pts.some(function (p) { return Math.min(x, far) < p[0] && p[0] < Math.max(x, far) && Math.abs(p[1] - y) < high; })) bad.push('the arrow of ' + called(b) + ' runs through the note "' + or(s.say, 'to write') + '"'); });
    });
    bands.forEach(function (s, i) { bands.slice(i + 1).forEach(function (t) { if (L.y(t.band) - 4.6 < L.y(s.to) + 0.6 * L.row + 1 && L.y(s.band) - 4.6 < L.y(t.to) + 0.6 * L.row + 1) bad.push('two bands lie on each other: begin the second one ' + one(5.6 / L.row + 0.6) + ' rows after the last row of the first'); }); });
    return bad;
  }

  // ---------- 3. labels inside labels ----------
  function nestOf(d) {                                // the layers from the outside in: [left, top, width, height, height of its head]
    var w = or(d.w, 84), heads = d.layers.map(function (l) { return list(l.ask).length ? 7.6 : 6.2; }), n = d.layers.length, high = 8.4, i, out = [];
    for (i = n - 1; i >= 0; i -= 1) { if (i < n - 1) high += heads[i] + 1.3; out[i] = [1.9 * i, sum(heads.slice(0, i)), w - 3.8 * i, high, i === n - 1 ? 8.4 : heads[i]]; }
    return out;
  }
  function below(d) { return d.layers.some(function (l) { return asks(l, 'bytes'); }) ? 5.4 : d.layers.some(function (l) { return 'bytes' in l; }) ? 4.4 : 0; }
  function barOf(d, from) {                           // the parts of a bar from the left: labels, the message, and what stands behind it
    var all = d.layers, n = all.length, w0 = or(d.wide, 150), total = sum(all.map(function (l) { return or(l.bytes, 0) + or(l.tail, 0); })), rest, parts, x;
    function size(l, what) { return d.scale ? w0 * what / total : or(l.wide, Math.max(17, wide(l.name, 8.4) + 4, wide(l.say, 7.6) + 3)); }
    function tail(l) { return d.scale ? w0 * l.tail / total : 11; }
    rest = w0 - sum(all.slice(0, n - 1).map(function (l) { return size(l, or(l.bytes, 0)); })) - sum(all.filter(function (l) { return l.tail; }).map(tail));
    parts = all.slice(from).map(function (l, i) { var core = from + i === n - 1; return { l: l, i: from + i, n: or(l.bytes, 0), core: core, tail: false, w: core && !d.scale ? rest : size(l, or(l.bytes, 0)) }; })
      .concat(all.slice(from).reverse().filter(function (l) { return l.tail; }).map(function (l) { return { l: l, i: all.indexOf(l), n: l.tail, core: false, tail: true, w: tail(l) }; }));
    x = sum(all.slice(0, from).map(function (l) { return size(l, or(l.bytes, 0)); }));
    parts.forEach(function (q) { q.x = x; x += q.w; });
    return parts;
  }
  function wrapFlaws(d) {                             // as wrap-flaws() of the printed half, in the same order
    var bad = [], n = d.layers.length;
    function called(l, i) { return l.name ? '"' + l.name + '"' : 'layer ' + (i + 1); }
    if (or(d.style, 'nest') === 'nest') {
      nestOf(d).forEach(function (q, i) {
        var l = d.layers[i], all = [asks(l, 'name') ? 20 : wide(l.name, 8.4), asks(l, 'say') ? 30 : wide(l.say, 8.2) * (i === n - 1 ? 1.2 : 1), asks(l, 'bytes') ? 15 : 'bytes' in l ? wide(bytesOf(l.bytes), 7.8) : 0].filter(function (v) { return v; });
        if (sum(all) + 2.4 * (all.length - 1) > q[2] - 4) bad.push('the words of ' + called(l, i) + ' need ' + one(sum(all) + 2.4 * (all.length - 1) - q[2] + 4) + ' mm more: make the picture wider');
      });
    } else barOf(d, 0).forEach(function (q) {
      if (q.core && !d.scale && q.w < 18) bad.push('the labels leave no room for the message: make the bar wider, or their words shorter');
      else if (!q.tail && Math.max(asks(q.l, 'name') ? 12 : wide(q.l.name, 8.4), asks(q.l, 'say') ? 12 : wide(q.l.say, 7.6)) + 1 > q.w) bad.push('the words of ' + called(q.l, q.i) + ' do not fit into their part of the bar');
    });
    return bad;
  }

  // ---------- 4. bits and a prefix ----------
  function bitsOf(r, n) {
    var v, x;
    if ('bits' in r) v = String(r.bits).replace(/[ .]/g, '');
    else if (typeof r.value === 'string') v = r.value.split('.').map(function (q) { var t = (+q).toString(2); return '00000000'.slice(t.length) + t; }).join('');
    else { x = (+r.value).toString(2); v = Array(Math.max(0, n - x.length) + 1).join('0') + x; }
    need(v.length === n && /^[01]+$/.test(v), 'a row of ' + v.length + ' bits in a picture of ' + n);
    return v;
  }
  function gapAt(d, r, i) { var p = or(d.prefix, 0); return r.ask === 'all' || (r.ask === 'prefix' && i < p) || (r.ask === 'rest' && i >= p) || (Array.isArray(r.ask) && has(r.ask, i)); }
  function bitsPlan(d) {
    var n = d.n, big = n > 8, p = or(d.prefix, 0), B = { big: big, cw: or(d.cell, big ? 5 : 8), ch: big ? 6.2 : 7, cut: big ? 2.6 : 0 }, names = d.rows.map(function (r) { return r.name || ''; }), named = names.some(Boolean), y;
    B.lead = big || !named ? 0.4 : most(names.map(function (x) { return wide(x, 8.2); })) + 2.4;
    B.x = function (i) { return B.lead + i * B.cw + Math.floor(i / 8) * B.cut; };
    B.w = B.x(n - 1) + B.cw + (!big && d.rows.some(function (r) { return r.number === true || r['ask-number'] === true; }) ? 17 : 0.4);
    B.over = big && named;
    y = (p > 0 ? 1 : 0.4) + (d.weights ? 3 : 0);
    B.rows = d.rows.map(function (r, i) {
      var q = { name: y, cells: y + (B.over ? 4 : 0) }, gaps4 = r['ask-number'];
      if (B.over && !i) q.name = 0.4;
      q.foot = !big ? 0 : gaps4 === true || list(gaps4).length ? 7 : r.number === true ? 5.6 : 0;
      y = q.cells + B.ch + q.foot + (big ? 1.4 : 1);
      return q;
    });
    B.under = y;
    B.h = y + (list(d.names).length ? 5.6 : p > 0 ? 0.4 : 0);
    B.edge = p > 0 && p <= n ? (p === n ? B.x(n - 1) + B.cw : (B.x(p - 1) + B.cw + B.x(p)) / 2) : null;
    return B;
  }

  // ---------- 5. the letterboxes of a block ----------
  function nestPlan(d) {
    var high = or(d.high, 8), first = or(d.first, 0), bw = d.small ? 3.4 : or(d.cell, 9), bh = d.small ? 2.6 : 6.2;
    return { high: high, first: first, bw: bw, bh: bh, w: Math.ceil(d.n / high) * bw + 1, h: high * bh + 1, at: function (v) { var i = v - first; return [0.5 + Math.floor(i / high) * bw, 0.5 + i % high * bh]; } };
  }
  function printed(d, v) {                            // does this letterbox show its number?
    var how = or(d.numbers, d.small ? 'none' : 'all');
    return !d.small && !has(d.ask || [], v) && (has(d.mark || [], v) || how === 'all' || (Array.isArray(how) ? has(how, v) : how === 'ends' && (d.parts || []).some(function (p) { return v === p[0] || v === p[0] + p[1] - 1; })));
  }

  // ---------- 6. a strip of minutes ----------
  function minutesPlan(d) {
    var M = { from: d.from, to: d.to, step: or(d.u, 9.4), head: or(d.head, 18), row: or(d.row, 5.4), rule: d.rule || [], unit: or(d.unit, 'minute'), scale: d.scale }, every = or(d.every, 1), m;
    M.rows = d.rows.map(function (r) { return { name: r.name || '', bars: r.bars || [], cells: r.cells || [] }; });
    M.celled = M.rows.some(function (r) { return r.cells.length; });   // with cells a number stands under the middle of its cell, with bars under its line
    if (!M.scale) for (M.scale = [], m = d.from; m <= d.to; m += 1) if (m % every === 0) M.scale.push([m, String(m)]);
    M.top = M.rule.length ? 4.6 : 0;
    M.x = function (v) { return M.head + (v - M.from) * M.step; };
    M.y = function (i) { return M.top + M.row * i; };
    M.mid = M.celled ? M.step / 2 : 0;
    M.end = M.x(M.to) + (M.celled ? M.step : 0);
    M.foot = M.y(M.rows.length);
    M.w = M.x(M.to) + (M.celled ? M.step + 0.4 : 2.4);
    M.h = M.foot + 6;
    M.over = function (r) { var half = wide(r[1], 7.8) / 2; return Math.max(half, Math.min(M.w - half, M.x(r[0]) + M.mid)); };   // the words over an upright line never leave the picture
    return M;
  }
  // ---------- 7. a way to carry bits ----------
  // three strips on a field of 42 x 13 mm, as medium() prints them. w: the width of the strip in mm
  function mediumPlan(d) { var w = or(d.w, 42); return { w: w, h: w * 13 / 42 }; }
  // what is seen, and never the name of the medium: a question may ask for it
  var MEDIA = {
    copper: ['a cable with two twisted pairs of wires', ['A cable, cut open at its end.', 'Two pairs of wires come out of it. The two wires of a pair are twisted round each other.', 'Over the wires stands a line that jumps between two heights.']],
    fibre: ['a cable with one thin glass thread', ['A cable, cut open at its end.', 'One thin glass thread comes out of it.', 'A ray of light goes zigzag inside the glass and leaves it as an arrow.']],
    radio: ['waves between two aerials, with a wall in the way', ['Two aerials, one at each end.', 'Waves run from the left one to the right one.', 'A brick wall stands in the middle. Behind it the waves are thinner.']]
  };
  // ---------- 8. who has a copy after each round ----------
  function roundsOf(d) {                              // one entry for each round: n copies, so many of them new, and the places of the wrong ones
    var alone = d['one-by-one'] === true, have = or(d.start, 1), bad = [], out = [{ n: have, fresh: 0, bad: [] }], r, add;
    function into(list, v) { if (!has(list, v)) list.push(v); }
    for (r = 1; r <= or(d.rounds, 5); r += 1) {
      add = alone ? 1 : have;
      if (d.most != null) add = Math.max(0, Math.min(add, d.most - have));
      bad = bad.slice();
      bad.slice().forEach(function (b) { if (!alone && b < add) into(bad, have + b); });       // the new copy number i is made from the old one number i. One writer copies the first
      if (alone && has(bad, 0)) into(bad, have);
      list(d.wrong).forEach(function (w) { if (w[0] !== r) return; need(w[1] >= 1 && w[1] <= add, 'round ' + r + ' has ' + add + ' new sheets, and no number ' + w[1]); into(bad, have + w[1] - 1); });   // eslint-disable-line no-loop-func
      bad.sort(function (a, b) { return a - b; });
      have += add;
      out.push({ n: have, fresh: add, bad: bad });
    }
    return out;
  }
  function roundsPlan(d) {
    var R = { rows: roundsOf(d), per: or(d.per, 16), dot: d.kind === 'dot' }, y = 0;
    R.cw = R.dot ? 3.1 : 3.5; R.ch = R.dot ? 3.5 : 4.7;
    R.words = R.rows.map(function (q, r) { return r ? or(d.labels, 'round {n}').replace('{n}', r).replace('{t}', r * or(d.every, 1)) : or(d.first, 'at the start'); });
    R.lead = most(R.words.map(function (t) { return wide(t, 8.4); })) + 1.6;
    R.lines = R.rows.map(function (q) { return Math.ceil(q.n / R.per); });
    R.y = R.lines.map(function (n) { var at = y; y += n * R.ch + 1; return at; });
    R.w = R.lead + Math.min(R.per, most(R.rows.map(function (q) { return q.n; }))) * R.cw + 10;
    R.h = y - 1 + (d.legend ? 6 : 0);
    return R;
  }
  // ---------- 9. the front of a switch ----------
  var HUNG = 0.66, GROUNDS = 4;                        // a device under a port is drawn at this part of its size. Four grounds, so four groups
  function inRows(ports, per) {                       // neighbours, as [first, last]. per: a row has so many ports, and a run ends with its row
    return ports.slice().sort(function (a, b) { return a - b; }).reduce(function (out, v) {
      var last = out[out.length - 1];
      if (last && last[1] === v - 1 && (!per || (v - 1) % per)) last[1] = v; else out.push([v, v]);
      return out;
    }, []);
  }
  function caseOf(d) {
    var rows = d.n > 12 ? 2 : 1, per = Math.ceil(d.n / rows), groups = d.groups || [], ask = list(d.ask), plugs = d.plugs || {}, deep = keys(plugs).map(function (k) { return SHAPES[plugs[k]].h * HUNG; });
    var over = ask.length || groups.some(function (g) { return g.name; }) ? 5.8 : 0.5;
    return { n: d.n, rows: rows, per: per, groups: groups, ask: ask, plugs: plugs, mark: d.mark || {}, over: over, tall: rows * 10.4 + 2.4, under: rows === 2 ? over : deep.length ? 4.4 + most(deep) : 0.5, w: per * 9 + 5 };
  }
  function portsPlan(d) {
    var cases = [d].concat(d.joined ? [d.joined] : []).map(caseOf), gap = d.joined ? or(d.joined.gap, 18) : 0, over = most(cases.map(function (c) { return c.over; })), names = [];
    cases.forEach(function (c) { c.groups.forEach(function (g) { if (g.name && !has(names, g.name)) names.push(g.name); }); });
    return { cases: cases, gap: gap, names: names, over: over, w: sum(cases.map(function (c) { return c.w; })) + gap, h: over + most(cases.map(function (c) { return c.tall + c.under; })) };
  }

  // ---------- 10. checks in a row, and what gets past them ----------
  // two bands run through the gates: what shall be stopped, and what shall pass. k is 0 for the first and 1 for the second
  function checksPlan(d) {
    var n = d.gates.length, C = { n: n, w: or(d.w, 150), head: 15, gate: 2.6, band: 8.6, asks: list(d.ask), names: or(d.names, ['false', 'honest']), out: or(d.out, ['stopped', 'held back']), ends: or(d.ends, ['comes in', 'gets through']) };
    var up = d.gates.some(function (g) { return or(g.say, '') !== ''; }) ? 0 : 3.8, now = or(d.start, [null, null]);   // without words under the names of the gates everything moves up
    C.step = (C.w - C.head - n * C.gate) / (n + 1);
    C.h = 47 - up; C.a = 17 - up; C.b = 27.4 - up;
    C.x = function (i) { return C.head + i * (C.step + C.gate); };
    C.place = function (i) { return i === 0 ? 'start' : i === n ? 'end' : 'left ' + i; };    // what ask calls the field behind gate number i
    C.rest = [now].concat(d.gates.map(function (g) {                                          // what is in each field, null where the picture does not say it
      now = g.left || [0, 1].map(function (k) { return g.stops && now[k] != null ? now[k] - g.stops[k] : null; });
      return now;
    }));
    C.beside = function (g, k) { return thousands(g.stops[k]) + ' ' + C.out[k]; };
    return C;
  }
  // The same for a narrow screen, from top to bottom: two columns, the gates as bars across them with their words on them,
  // and the arrows leave sideways under their words. The page prints only the wide form, so these measures stand here alone
  function uprightPlan(d) {
    var C = checksPlan(d), T = { col: 15, side: 17.6, gap: 1.8, top: 8.4, last: 8.6, high: 12, fields: [], bars: [] }, y = T.top;
    C.rest.forEach(function (r) { r.forEach(function (v) { if (v != null) T.col = Math.max(T.col, wide(thousands(v), 10) + 4); }); });
    d.gates.forEach(function (g) { if (g.stops) [0, 1].forEach(function (k) { T.side = Math.max(T.side, wide(C.beside(g, k), 8.6) + 0.5); }); });
    d.gates.forEach(function (g) { var deep = or(g.say, '') === '' ? 5.6 : 9.4; T.fields.push(y); T.bars.push([y + T.high, deep]); y += T.high + deep; });
    T.fields.push(y);
    T.w = 2 * (T.side + T.col) + T.gap; T.h = y + T.last + 4.4;
    return T;
  }

  function repr(v) { return typeof v === 'string' ? JSON.stringify(v) : String(v); }
  function checksFlaws(d) {                           // as checks-flaws() of the printed half, in the same order
    var C = checksPlan(d), bad = [], n = C.n;
    if (n < 1 || n > 3) return ['a picture of checks has one to three gates, not ' + n];
    if (C.step < 31) bad.push('the picture of checks needs ' + Math.ceil(C.head + n * C.gate + 31 * (n + 1)) + ' mm for ' + n + ' gates, or its words meet');
    d.gates.forEach(function (g, i) {
      if (g.stops && [0, 1].some(function (k) { return C.rest[i][k] != null && g.stops[k] > C.rest[i][k]; })) bad.push(g.name + ' stops more than there are');
      if (g.stops && has(C.asks, g.name)) bad.push('what ' + g.name + ' stops is asked for and given');
      [g.name, or(g.say, '')].forEach(function (t) { if (wide(t, 8.4) > Math.min(C.step + C.gate, 46)) bad.push('the words ' + t + ' do not fit over their gate'); });
      [0, 1].forEach(function (k) { if (g.stops && wide(C.beside(g, k), 8.6) + (i === 0 && k === 0 ? wide(C.ends[0], 7.8) + 1 : 0) > C.step - 4.8) bad.push('the words beside the arrow of ' + g.name + ' have no room'); });
    });
    return bad;
  }
  function minutesFlaws(d) {                          // as minutes-flaws() of the printed half, in the same order
    var M = minutesPlan(d), bad = [], lowest;
    function mm(v) { return one(v) + ' mm'; }
    M.rows.forEach(function (r) {
      var bars;
      if (r.bars.length && M.celled) bad.push('the row ' + repr(r.name) + ' has bars, and another row has cells');
      if (wide(r.name, 8.2) > M.head - 1) bad.push('the name ' + repr(r.name) + ' needs a head of ' + mm(wide(r.name, 8.2) + 1));
      r.bars.forEach(function (b) {
        if (b.ask === true) return;
        var room = (b.to - b.from) * M.step, want = wide(b.say, 7.8) + (b.lost ? 3.6 : 2.6);
        if (b.from < M.from || b.to > M.to || b.to <= b.from) bad.push('the bar ' + b.from + ' to ' + b.to + ' of ' + repr(r.name) + ' does not lie on the scale');
        if (or(b.say, '') !== '' && want > room) bad.push('the words ' + repr(b.say) + ' need ' + mm(want) + ', and their bar has ' + mm(room));
      });
      bars = r.bars.filter(function (b) { return b.ask !== true; }).sort(function (a, b) { return a.from - b.from; });
      bars.slice(1).forEach(function (b, i) { if (bars[i].to > b.from) bad.push('two bars of ' + repr(r.name) + ' lie on each other'); });
      r.cells.forEach(function (v) { if (v !== null && v !== 'ask' && wide(v, 8) > M.step - 0.8) bad.push('the cell ' + repr(v) + ' of ' + repr(r.name) + ' is too narrow for it'); });
      if (r.cells.length > M.to - M.from + 1) bad.push('the row ' + repr(r.name) + ' has more cells than the scale has minutes');
    });
    function meets(words, what) { words.slice(1).forEach(function (b, i) { var a = words[i]; if (b[0] - a[0] < (wide(a[1], 7.8) + wide(b[1], 7.8)) / 2 + 0.8) bad.push(repr(a[1]) + ' and ' + repr(b[1]) + ' meet ' + what); }); }
    meets(M.scale.map(function (p) { return [M.x(p[0]) + M.mid, p[1]]; }), 'on the scale');
    meets(M.rule.map(function (p) { return [M.over(p), p[1]]; }).sort(function (a, b) { return a[0] - b[0]; }), 'over the rows');
    lowest = M.scale[0];
    if (lowest && wide(M.unit, 7.8) > M.x(lowest[0]) + M.mid - wide(lowest[1], 7.8) / 2 - 0.8) bad.push('the word ' + repr(M.unit) + ' needs more room before the first number');
    return bad;
  }

  N.size = function (it) {                            // width and height in mm
    var e, q;
    if (PLANS[it.p]) { q = PLANS[it.p](it); return [one(q.w), one(q.h)]; }
    if (it.p === 'net') { e = edges(it); return [one(e[2] - e[0]), one(e[3] - e[1])]; }
    if (or(it.style, 'nest') === 'nest') return [or(it.w, 84), one(nestOf(it)[0][3])];
    return [or(it.wide, 150), one(it.style === 'bar' ? 9.6 + below(it) : 10.6 * it.layers.length - 1 + below(it))];
  };
  var PLANS = { ladder: plan, bits: bitsPlan, nest: nestPlan, minutes: minutesPlan, medium: mediumPlan, rounds: roundsPlan, ports: portsPlan, checks: checksPlan };
  var FLAWS = { net: netFlaws, ladder: ladderFlaws, wrap: wrapFlaws, minutes: minutesFlaws, checks: checksFlaws };
  N.upright = function (it) { var T = it.p === 'checks' ? uprightPlan(it) : null; return T && [one(T.w), one(T.h)]; };   // the size of the form for a narrow screen, where a picture has one
  N.flaws = function (it) { return FLAWS[it.p] ? FLAWS[it.p](it) : []; };

  // ---------- data that is not sound is refused, with a sentence that says what is wrong ----------
  var TAKES = {
    net: ['p', 'cap', 'nodes', 'links', 'zones', 'loose'], ladder: ['p', 'cap', 'who', 'steps', 'row', 'gap', 'rows', 'clock', 'loose'], wrap: ['p', 'cap', 'layers', 'style', 'w', 'wide', 'scale', 'loose'],
    bits: ['p', 'cap', 'n', 'prefix', 'rows', 'weights', 'names', 'cell'], nest: ['p', 'cap', 'n', 'high', 'first', 'parts', 'mark', 'ask', 'numbers', 'cell', 'small'],
    minutes: ['p', 'cap', 'from', 'to', 'rows', 'rule', 'every', 'unit', 'scale', 'u', 'head', 'row', 'loose'], strip: ['name', 'bars', 'cells'], medium: ['p', 'cap', 'kind', 'w'],
    rounds: ['p', 'cap', 'start', 'rounds', 'most', 'labels', 'first', 'every', 'one-by-one', 'wrong', 'ask', 'kind', 'per', 'legend'],
    ports: ['p', 'cap', 'n', 'groups', 'plugs', 'mark', 'ask', 'joined'], joined: ['n', 'groups', 'plugs', 'mark', 'ask', 'say', 'gap'], group: ['name', 'ports'],
    checks: ['p', 'cap', 'start', 'gates', 'names', 'out', 'ends', 'ask', 'w', 'loose'], gate: ['name', 'say', 'stops', 'left'], bar: ['from', 'to', 'say', 'on', 'lost', 'ask'],
    node: ['at', 'kind', 'name', 'sub', 'side', 'in', 'mark', 'ask', 'off', 'on', 'size'], link: ['a', 'b', 'kind', 'say', 't', 'ask', 'mark', 'on', 'cut', 'hide', 'arrow', 'bend', 'via'], zone: ['around', 'name', 'kind', 'side', 'pad', 'box'],
    who: ['name', 'kind', 'in', 'ask'], message: ['from', 'to', 'say', 'kind', 'at', 'takes', 'lost', 't', 'ask', 'wide', 'mark', 'hide'], wait: ['wait', 'at', 'to', 'say', 'ask', 'wide', 'side'], note: ['note', 'at', 'say', 'ask', 'wide', 'side'], band: ['band', 'to', 'say'],
    layer: ['name', 'say', 'bytes', 'tail', 'ask', 'wide'], row: ['value', 'bits', 'name', 'ask', 'number', 'ask-number', 'pen']
  };
  function only(o, what, where) { need(o && typeof o === 'object' && !Array.isArray(o), where + ' is not there'); keys(o).forEach(function (k) { need(has(TAKES[what], k), where + ' has no option "' + k + '"'); }); }
  function amount(v) { return typeof v === 'number' && isFinite(v); }
  function whole(v, a, b) { return amount(v) && Math.floor(v) === v && v >= a && v <= b; }
  function point(p) { return Array.isArray(p) && p.length === 2 && p.every(amount); }
  function oneOf(v, all, where) { need(v == null || has(all, v), where + ' "' + v + '" is not known'); }
  function askOnly(o, all, where) { list(o.ask).forEach(function (x) { need(has(all, x), where + ': ask takes ' + all.join(', ')); need(o[x] == null || o[x] === '', where + ': the answer to the blank "' + x + '" stands in the data'); }); }
  var CHECK = {
    net: function (it) {
      need(keys(it.nodes).length, 'a map without nodes');
      keys(it.nodes).forEach(function (k) {
        var n = it.nodes[k], where = 'node ' + k;
        only(n, 'node', where); need(point(n.at), where + ': at takes two numbers'); need(has(['dot', 'blank'], or(n.kind, 'dot')) || SHAPES[n.kind], where + ': there is no shape "' + n.kind + '"');
        oneOf(n.side, ['below', 'above', 'left', 'right'], where + ': the side'); askOnly(n, ['name', 'sub', 'in'], where);
        need(n['in'] == null || has(['dot', 'blank'], or(n.kind, 'dot')) || SHAPES[n.kind]['in'], where + ': a ' + n.kind + ' has no place for a word inside it'); need(n['in'] == null || String(n['in']).length <= 4, where + ': the word inside is too long');
      });
      (it.links || []).forEach(function (l) {
        var where = 'the line from ' + l.a + ' to ' + l.b;
        only(l, 'link', where); need(it.nodes[l.a] && it.nodes[l.b] && l.a !== l.b, where + ': no such node'); oneOf(l.kind, ['wire', 'radio', 'tunnel'], where + ': the kind'); oneOf(l.arrow, ['to', 'from', 'both', ''], where + ': the arrow');
        need(l.t == null || (amount(l.t) && l.t > 0 && l.t < 1), where + ': t lies between 0 and 1'); need(l.ask == null || (l.ask === true && !l.say), where + ': ask: true, and no words beside it'); need((l.via || []).every(point), where + ': via takes points');
      });
      (it.zones || []).forEach(function (z) { only(z, 'zone', 'a zone'); need(z.box ? z.box.length === 4 : list(z.around).length && z.around.every(function (k) { return it.nodes[k]; }), 'the zone "' + or(z.name, '') + '" goes round nodes that are not there'); oneOf(z.kind, ['own', 'other'], 'the zone'); oneOf(z.side, ['top', 'bottom'], 'the side of a zone'); });
    },
    ladder: function (it) {
      need(Array.isArray(it.who) && it.who.length >= 2 && it.who.length <= 4, 'a ladder has two to four lines'); need(Array.isArray(it.steps) && it.steps.length, 'a ladder without steps');
      it.who.forEach(function (w, i) { if (typeof w === 'string') return; only(w, 'who', 'line ' + i); need(w.ask === true ? !w.name : w.name, 'line ' + i + ': a name, or ask: true'); need(w.kind == null || SHAPES[w.kind], 'line ' + i + ': there is no shape "' + w.kind + '"'); });
      it.steps.forEach(function (s, i) {
        var where = 'step ' + (i + 1), what = 'from' in s ? 'message' : 'wait' in s ? 'wait' : 'note' in s ? 'note' : 'band', last = it.who.length - 1;
        only(s, what, where);
        if (what === 'message') { need(whole(s.from, 0, last) && (s.to === 'all' || (whole(s.to, 0, last) && s.to !== s.from)), where + ': from and to are two lines, or to is "all"'); oneOf(s.kind, ['card', 'tick', 'sealed'], where + ': the kind'); need(s.lost == null || s.lost === true || s.lost === false || (s.lost > 0 && s.lost < 1), where + ': lost is true or a part of the way'); }
        else if (what === 'band') need(amount(s.band) && amount(s.to) && s.to >= s.band, where + ': a band goes from a row to a row');
        else need(whole(s[what], 0, last) && amount(s.at) && (what === 'note' || amount(s.to)), where + ': it stands beside a line, at a row');
        need(s.ask == null || (s.ask === true && !s.say), where + ': ask: true, and no words beside it');
      });
      (it.clock || []).forEach(function (c) { need(Array.isArray(c) && amount(c[0]) && typeof c[1] === 'string', 'clock takes (row, words)'); });
    },
    wrap: function (it) {
      oneOf(it.style, ['nest', 'bar', 'steps'], 'the style'); need(Array.isArray(it.layers) && it.layers.length >= 2, 'labels need two layers at least');
      it.layers.forEach(function (l, i) { var where = 'layer ' + (i + 1); only(l, 'layer', where); askOnly(l, ['name', 'say', 'bytes'], where); need(l.name || asks(l, 'name'), where + ' has no name'); need(l.bytes == null || whole(l.bytes, 1, 1e6), where + ': bytes'); need(l.tail == null || whole(l.tail, 1, 1e6), where + ': tail'); });
      if (it.scale) need(it.layers.every(function (l) { return l.bytes && !asks(l, 'bytes'); }), 'a bar to scale shows every size');
    },
    bits: function (it) {
      need(whole(it.n, 2, 8) || it.n === 32, 'a picture of 2 to 8 bits, or of 32'); need(it.prefix == null || whole(it.prefix, 0, it.n), 'the prefix'); need(Array.isArray(it.rows) && it.rows.length, 'bits without a row');
      need(!list(it.names).length || (it.names.length === 2 && it.prefix > 0 && it.prefix < it.n), 'names takes two words, for the two sides of a prefix');
      it.rows.forEach(function (r, i) {
        var where = 'row ' + (i + 1);
        only(r, 'row', where); need(('value' in r) !== ('bits' in r), where + ': value or bits'); bitsOf(r, it.n);
        need(r.ask == null || has(['all', 'prefix', 'rest'], r.ask) || (Array.isArray(r.ask) && r.ask.every(function (x) { return whole(x, 0, it.n - 1); })), where + ': ask');
        need(r['ask-number'] == null || r['ask-number'] === true || (it.n === 32 && Array.isArray(r['ask-number']) && r['ask-number'].every(function (x) { return whole(x, 0, 3); })), where + ': ask-number');
      });
    },
    nest: function (it) {
      var q = nestPlan(it);
      need(whole(it.n, 2, 256) && whole(q.high, 1, 32) && it.n % q.high === 0, 'letterboxes in whole columns');
      (it.parts || []).forEach(function (p) { var i = p[0] - q.first; need(p.length === 2 && i >= 0 && i + p[1] <= it.n && (p[1] >= q.high ? i % q.high === 0 && p[1] % q.high === 0 : i % q.high + p[1] <= q.high), 'the part ' + p.join(', ') + ' is no rectangle of boxes'); });
      (it.mark || []).concat(it.ask || [], Array.isArray(it.numbers) ? it.numbers : []).forEach(function (v) { need(whole(v, q.first, q.first + it.n - 1), 'there is no letterbox ' + v); });
      need(it.numbers == null || Array.isArray(it.numbers) || has(['all', 'ends', 'none'], it.numbers), 'numbers');
    },
    minutes: function (it) {
      function pairs(l, what) { need(l == null || (Array.isArray(l) && l.every(function (p) { return Array.isArray(p) && p.length === 2 && amount(p[0]) && typeof p[1] === 'string' && p[0] >= it.from && p[0] <= it.to; })), what + ' takes (a place on the scale, words)'); }
      need(amount(it.from) && amount(it.to) && it.to > it.from, 'a scale goes from a number to a larger one'); need(Array.isArray(it.rows) && it.rows.length, 'a strip without rows');
      need(it.every == null || whole(it.every, 1, 1e6), 'every'); pairs(it.scale, 'scale'); pairs(it.rule, 'rule');
      it.rows.forEach(function (r, i) {
        var where = 'row ' + (i + 1);
        only(r, 'strip', where); need((r.bars || r.cells) && !(r.bars && r.cells), where + ': bars or cells');
        (r.bars || []).forEach(function (b) { only(b, 'bar', where + ', a bar'); need(b.ask == null || b.ask === true, where + ': ask: true'); need(b.ask === true ? !('from' in b || 'to' in b || b.say) : amount(b.from) && amount(b.to), where + ': ' + (b.ask === true ? 'the answer to an empty place stands in the data' : 'a bar goes from a place to a place')); });
        (r.cells || []).forEach(function (v) { need(v === null || typeof v === 'string' || amount(v), where + ': a cell holds a number, a word, "ask" or nothing'); });
      });
    },
    rounds: function (it) {
      var rounds = or(it.rounds, 5), last;
      need(whole(rounds, 1, 12) && whole(or(it.start, 1), 1, 64) && whole(or(it.per, 16), 2, 32) && whole(or(it.every, 1), 1, 1e6), 'rounds, start, per and every are whole numbers'); need(it.most == null || whole(it.most, 1, 256), 'most'); oneOf(it.kind, ['sheet', 'dot'], 'the kind');
      need(it['one-by-one'] == null || it['one-by-one'] === true, 'one-by-one is true or left out'); need([it.labels, it.first].every(function (t) { return t == null || (typeof t === 'string' && t); }), 'labels and first are words');
      need(it.legend == null || (Array.isArray(it.legend) && it.legend.length === 2 && it.legend.every(Boolean)), 'legend takes words for a filled and for a white sheet');
      need(list(it.wrong).every(function (w) { return Array.isArray(w) && w.length === 2 && whole(w[0], 1, rounds) && whole(w[1], 1, 256); }), 'wrong takes (a round, the number of a new sheet)'); need(list(it.ask).every(function (r) { return whole(r, 0, rounds); }), 'ask takes rounds');
      last = roundsOf(it).pop(); need(last.n <= 256, 'a picture of ' + last.n + ' copies');
    },
    medium: function (it) { need(MEDIA[it.kind], 'there is no medium called "' + it.kind + '"'); need(it.w == null || (amount(it.w) && it.w > 0), 'the width of a medium'); },
    ports: function (it) {
      var names = [];
      [it].concat(it.joined ? [it.joined] : []).forEach(function (d, i) {
        var seen = [], per = Math.ceil(d.n / (d.n > 12 ? 2 : 1));
        if (i) only(d, 'joined', 'the second switch');
        need(whole(d.n, 4, 24), 'a switch here has 4 to 24 ports'); need(d.groups == null || (Array.isArray(d.groups) && d.groups.length <= GROUNDS), 'there are four grounds, so four groups at most');
        function take(v) { need(whole(v, 1, d.n), 'this switch has no port ' + v); need(!has(seen, v), 'the port ' + v + ' stands in two groups, or in a group and under an empty box'); seen.push(v); }
        (d.groups || []).forEach(function (g) {
          only(g, 'group', 'a group'); need(Array.isArray(g.ports) && g.ports.length, 'a group without ports'); g.ports.forEach(take);
          if (!g.name) return;
          if (!has(names, g.name)) names.push(g.name);
          need(wide(g.name, 8.4) <= most(inRows(g.ports, per).map(function (r) { return (r[1] - r[0] + 1) * 9; })), 'the name "' + g.name + '" is wider than its ports');
        });
        list(d.ask).forEach(take);
        keys(d.plugs).concat(keys(d.mark)).forEach(function (k) { need(/^\d+$/.test(k) && whole(+k, 1, d.n), 'this switch has no port ' + k); });
        keys(d.plugs).forEach(function (k) { need(SHAPES[d.plugs[k]], 'there is no shape called "' + d.plugs[k] + '"'); }); need(d.n <= 12 || !keys(d.plugs).length, 'devices hang only under a single row of ports');
      });
      need(names.length <= GROUNDS, 'there are four grounds, so four groups at most');
      if (it.joined) need(it.joined.gap == null || amount(it.joined.gap), 'gap is in millimetres');
      if (it.joined && it.joined.say) need(wide(it.joined.say, 8) + 2 <= or(it.joined.gap, 18), 'the words on the cable are wider than the gap between the two switches');
    },
    checks: function (it) {
      var asked = list(it.ask), C, known;
      function two(v, good) { return Array.isArray(v) && v.length === 2 && v.every(good); }
      function count(v) { return whole(v, 0, 999999); }
      need(Array.isArray(it.gates) && it.gates.length, 'checks without a gate'); need(it.w == null || amount(it.w), 'the width of the checks');
      ['names', 'out', 'ends'].forEach(function (k) { need(it[k] == null || two(it[k], function (t) { return typeof t === 'string' && t; }), k + ' takes two words'); });
      list(it.names).forEach(function (t) { need(wide(t, 8.6) <= 14, 'the word "' + t + '" has no room before its band'); });
      it.gates.forEach(function (g, i) {
        only(g, 'gate', 'gate ' + (i + 1)); need(typeof g.name === 'string' && g.name, 'gate ' + (i + 1) + ' has no name'); need(!it.gates.slice(0, i).some(function (o) { return o.name === g.name; }), 'two gates are called "' + g.name + '"');
        need(g.stops == null || two(g.stops, count), g.name + ': stops takes two whole numbers'); need(g.left == null || two(g.left, count), g.name + ': left takes two whole numbers');
      });
      C = checksPlan(it); known = C.rest.map(function (r) { return r.every(function (v) { return v != null; }); });
      oneOf(asked.filter(function (x) { return !it.gates.some(function (g) { return g.name === x; }) && !C.rest.some(function (r, i) { return C.place(i) === x; }); })[0], [], 'the place to ask for,');
      need(has(asked, 'start') ? !list(it.start).some(function (v) { return v != null; }) : two(it.start, count), 'start takes two whole numbers, or ask for them and give none');
      it.gates.forEach(function (g, i) {                 // nothing stands beside its blank, nothing is missing, and the sums are right
        need(has(asked, g.name) !== !!g.stops, 'what ' + g.name + ' stops is ' + (g.stops ? 'asked for and given' : 'neither given nor asked for'));
        need(!g.left || !has(asked, C.place(i + 1)), 'what is left after ' + g.name + ' is asked for and given');
        need(has(asked, C.place(i + 1)) || known[i + 1], 'what is left after ' + g.name + ' is neither given nor asked for');
        need(!g.left || !g.stops || !known[i] || [0, 1].every(function (k) { return C.rest[i][k] - g.stops[k] === g.left[k]; }), 'the numbers before and after ' + g.name + ' do not fit together');
      });
    }
  };
  N.check = function (b) {
    need(b && b.t === 'network' && Array.isArray(b.items) && b.items.length, 'a block of networks without items');
    b.items.forEach(function (it) {
      need(CHECK[it.p], 'there is no picture "' + it.p + '"');
      only(it, it.p, 'this picture');
      CHECK[it.p](it);
      var bad = it.loose ? [] : N.flaws(it);
      need(!bad.length, 'the drawing has a flaw: ' + bad[0]);
    });
    return true;
  };

  // ---------- the same thing in words. A blank is called a blank, and nothing tells its answer ----------
  // how the shapes look that stand for a word of the course, for a picture that asks for that word
  var LOOK = { nic: 'a small card with a plug', 'switch': 'a flat box with two arrows and a row of sockets', router: 'a circle with four arrows', firewall: 'a brick wall', ap: 'a small box with waves above it', modem: 'a box with a square wave and a round wave', gateway: 'a box in two halves with an arrow to both sides', tower: 'a mast with waves', server: 'a tall box with drawers', servers: 'three tall boxes with drawers' };
  function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function capital(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function quote(t) { return '\u201c' + t + '\u201d'; }
  // whole numbers as a person says them: 32 to 47; 0, 16, 32 and 48. With plain set, as they are typed: 32 to 47, 52
  function spoken(numbers, plain) {
    var bits = inRows(numbers).reduce(function (out, r) { return out.concat(r[1] - r[0] > 1 ? r[0] + ' to ' + r[1] : r[1] > r[0] ? [String(r[0]), String(r[1])] : String(r[0])); }, []);
    return plain ? bits.join(', ') : andList(bits);
  }
  function namesOf(d) {                               // what each node is called in a sentence. Two with one name are numbered
    var out = {}, seen = {};
    keys(d.nodes).forEach(function (k) {
      var n = d.nodes[k], kind = or(n.kind, 'dot'), x = n.name ? n.name : n['in'] != null && !asks(n, 'name') ? String(n['in']) : kind === 'dot' ? 'an empty circle' : kind === 'blank' ? 'an empty box' : asks(n, 'name') ? LOOK[kind] || SHAPES[kind].say : SHAPES[kind].say;
      out[k] = x; (seen[x] = seen[x] || []).push(k);
    });
    keys(seen).forEach(function (x) { if (seen[x].length > 1) seen[x].forEach(function (k, i) { out[k] = x + ' (' + (i + 1) + ')'; }); });
    return out;
  }
  function nodeWords(d, k, called) {
    var n = d.nodes[k], kind = SHAPES[n.kind], extra = [];
    if (n.name && kind && n.name.toLowerCase().indexOf(kind.say.replace(/^an? /, '')) < 0) extra.push(kind.say);
    if (n['in'] != null && called[k].indexOf(String(n['in'])) !== 0) extra.push('with ' + n['in'] + ' on it');
    if (n.sub) extra.push(n.sub);
    if (asks(n, 'in') && kind) extra.push('with an empty box on it');
    if (asks(n, 'name')) extra.push('with a line for its name');
    if (asks(n, 'sub')) extra.push('with a second line to write on');
    if (n.off) extra.push('crossed out, because it is out of order');
    if (n.on) extra.push('with a thick line round it');
    return ('mark' in n ? n.mark + ': ' : '') + called[k] + (extra.length ? ' (' + extra.join(', ') + ')' : '');
  }
  function linkWords(l, called) {
    var out = capital(called[l.a]) + ' and ' + called[l.b] + ' are joined by a ' + (l.on ? 'thick ' : '') + (l.kind === 'radio' ? 'dashed line (radio)' : l.kind === 'tunnel' ? 'pipe (a tunnel)' : 'line') + (l.cut ? ' that is cut' : ''), more = [];
    if (l.arrow) more.push(l.arrow === 'both' ? 'with an arrow at both ends' : 'with an arrow to ' + called[l.arrow === 'to' ? l.b : l.a]);
    if ('mark' in l) more.push('marked ' + l.mark);
    if (l.ask === true) more.push('with an empty box on it'); else if (or(l.say, '') !== '') more.push('with ' + quote(l.say) + ' on it');
    return out + (more.length ? ', ' + more.join(', ') : '') + '.';
  }
  var WORDS = {
    net: function (it) {
      var called = namesOf(it), all = keys(it.nodes), inside = {}, out = [], plain, left;
      (it.zones || []).forEach(function (z) {
        var q = zoneBox(it, z), mine = z.around || all.filter(function (k) { var p = it.nodes[k].at; return q[0] < p[0] && p[0] < q[0] + q[2] && q[1] < p[1] && p[1] < q[1] + q[3]; });
        mine.forEach(function (k) { inside[k] = 1; });
        out.push('In ' + (z.kind === 'other' ? 'the dashed frame' : 'the frame') + (z.name ? ' ' + quote(z.name) : '') + ': ' + mine.map(function (k) { return nodeWords(it, k, called); }).join('; ') + '.');
      });
      left = all.filter(function (k) { return !inside[k]; });
      if (left.length) out.push((out.length ? 'Outside: ' : 'On the map: ') + left.map(function (k) { return nodeWords(it, k, called); }).join('; ') + '.');
      // plain lines are told together, from the node that has the most of them; every other line has its own sentence
      function isPlain(l) { return or(l.kind, 'wire') === 'wire' && !l.on && !l.cut && !l.arrow && !l.ask && !('mark' in l) && or(l.say, '') === ''; }
      plain = (it.links || []).filter(shown).filter(isPlain);
      while (plain.length) {
        var top = all.map(function (k) { return plain.filter(function (l) { return l.a === k || l.b === k; }).length; }), k = all[top.indexOf(most(top))];   // eslint-disable-line no-loop-func
        out.push(capital(called[k]) + ' is joined to ' + andList(plain.filter(function (l) { return l.a === k || l.b === k; }).map(function (l) { return called[l.a === k ? l.b : l.a]; })) + '.');   // eslint-disable-line no-loop-func
        plain = plain.filter(function (l) { return l.a !== k && l.b !== k; });   // eslint-disable-line no-loop-func
      }
      (it.links || []).filter(shown).forEach(function (l) { if (!isPlain(l)) out.push(linkWords(l, called)); });
      return out;
    },
    ladder: function (it) {
      var L = plan(it), out = [], sent;
      function side(i) { return L.who[i].ask === true ? 'a line without its name' : L.who[i].name; }
      out.push('From the left: ' + andList(L.who.map(function (w, i) { return side(i) + (w.kind ? ' (' + SHAPES[w.kind].say + (w['in'] != null ? ' with ' + w['in'] + ' on it' : '') + ')' : ''); })) + '. Time runs downwards.');
      sent = L.steps.filter(function (s) { return 'from' in s && !s.hide; });
      function said(s) { return s.ask === true ? 'a message with an empty box for its words' : s.say ? (s.kind === 'sealed' ? 'the sealed message ' : '') + quote(s.say) : 'a message'; }
      L.steps.map(function (s, i) { return [s, i]; }).sort(function (a, b) { return a[0].at - b[0].at || a[1] - b[1]; }).forEach(function (x) {
        var s = x[0], time = (it.clock || []).filter(function (c) { return c[0] === s.at; })[0], t, late;
        if (s.hide) return;
        if ('from' in s) {
          late = sent.filter(function (o) { return o.from === s.from && o.to === s.to && !o.lost && o.at > s.at && o.at + or(o.takes, 0.6) < s.at + or(s.takes, 0.6); });
          t = said(s) + (s.lost ? ' sets out from ' + side(s.from) + ' to ' + (s.to === 'all' ? 'everybody' : side(s.to)) + ' and is lost on the way' : ' goes from ' + side(s.from) + ' to ' + (s.to === 'all' ? 'everybody' : side(s.to)) + (late.length ? ' and arrives after ' + andList(late.map(said)) : '')) + ('mark' in s ? ', marked ' + s.mark : '');
        } else if ('band' in s) t = 'a field called ' + quote(or(s.say, '')) + ' lies behind the next ' + sent.filter(function (o) { return o.at >= s.band && o.at <= s.to; }).length + ' arrows';
        else t = 'beside ' + side('wait' in s ? s.wait : s.note) + ('wait' in s ? ', a bracket marks a wait' : ' stands') + (s.ask === true ? ('wait' in s ? ', with' : '') + ' an empty box' : ('wait' in s ? ': ' : ' ') + quote(or(s.say, '')));
        out.push((time && 'from' in s ? 'At ' + time[1] + ', ' + t : capital(t)) + '.');
      });
      return out;
    },
    wrap: function (it) {
      var n = it.layers.length, style = or(it.style, 'nest');
      function layer(l) {
        return [asks(l, 'name') ? 'a line for the name' : l.name, asks(l, 'say') ? 'a line for what stands on it' : l.say ? quote(l.say) : null, asks(l, 'bytes') ? 'a line for its size' : l.bytes ? bytesOf(l.bytes) : null].filter(Boolean).join(', ');
      }
      if (style === 'nest') return it.layers.map(function (l, i) { return (i === 0 ? 'Outside: ' : i === n - 1 ? 'In the middle: ' : 'Inside it: ') + layer(l) + '.'; });
      var tails = it.layers.slice().reverse().filter(function (l) { return l.tail; }).map(function (l) { return 'the end of ' + (l.name || 'the first label') + ', ' + bytesOf(l.tail); });
      return (style === 'steps' ? it.layers.map(function (l, i) { return 'Bar ' + (i + 1) + ': ' + it.layers.slice(n - 1 - i).map(function (q) { return asks(q, 'name') ? 'a part without its name' : q.name; }).join(', then ') + '.'; }) : [])
        .concat((style === 'steps' ? 'The last bar' : 'The bar') + ' from the left: ' + it.layers.map(layer).concat(tails).join('; ') + '.', it.scale ? 'Each part is as long as its bytes.' : 'The bar is not to scale.');
    },
    bits: function (it) {
      var p = or(it.prefix, 0), n = it.n, out = [];
      function cells(v, r, from, to) {
        var i, got = [];
        for (i = from; i < to; i += 1) got.push(gapAt(it, r, i) ? 'empty' : v.charAt(i));
        return got.every(function (x) { return x === 'empty'; }) ? got.length + (got.length === 1 ? ' empty cell' : ' empty cells') : got.join(' ');
      }
      out.push(n + ' bits to a row' + (p > 0 ? '. The first ' + p + (p === n ? ' are' : p === 1 ? ' is' : ' are') + ' shaded, and a thick line stands after ' + (p === 1 ? 'it' : 'them') : '') + (it.weights ? '. Over the cells stand their values, ' + (n === 32 ? '128 to 1 for each group of eight' : Math.pow(2, n - 1) + ' to 1') : '') + '.');
      it.rows.forEach(function (r, i) {
        var v = bitsOf(r, n), parts = [], four, g, name = r.name ? capital(r.name) : 'Row ' + (i + 1), asked = r['ask-number'];
        if (n === 32) for (g = 0; g < 4; g += 1) parts.push(cells(v, r, g * 8, g * 8 + 8)); else if (p > 0 && p < n) parts = [cells(v, r, 0, p), cells(v, r, p, n)]; else parts = [cells(v, r, 0, n)];
        four = [0, 1, 2, 3].map(function (q) { return asked === true || (Array.isArray(asked) && has(asked, q)) ? 'an empty box' : String(parseInt(v.slice(q * 8, q * 8 + 8), 2)); });
        out.push((name + ': ' + parts.join(n === 32 ? '; ' : ', then ')) + '.' + (n === 32 ? (r.number === true || list(asked).length ? ' The four numbers under it: ' + four.join(', ') + '.' : '') : asked === true ? ' An empty box stands for its value.' : r.number === true ? ' Its value is ' + parseInt(v, 2) + '.' : ''));
      });
      if (list(it.names).length) out.push('Under the cells: ' + it.names.map(function (x, i) { return (i ? 'the rest is ' : 'the first ' + p + ' are ') + (x ? 'called ' + quote(x) : 'left for you to name'); }).join(', ') + '.');
      return out;
    },
    nest: function (it) {
      var q = nestPlan(it), cols = it.n / q.high, out = [], how = or(it.numbers, it.small ? 'none' : 'all'), parts = it.parts || [], seen = it.mark || [];
      var tells = !it.small && how === 'all' && !list(it.ask).length;                 // the edges are told by their numbers only where every number is printed
      out.push(it.n + ' letterboxes in ' + cols + (cols === 1 ? ' column' : ' columns') + ' of ' + q.high + ', counted from ' + q.first + ', from top to bottom and then from left to right.');
      if (parts.length) out.push('Thick edges run round ' + (tells ? 'the boxes ' + andList(parts.map(function (p) { return p[0] + ' to ' + (p[0] + p[1] - 1); })) : parts.every(function (p) { return p[1] === parts[0][1]; }) ? parts.length + ' parts of ' + parts[0][1] + ' boxes' : 'parts of ' + andList(parts.map(function (p) { return String(p[1]); })) + ' boxes, in this order') + '.');
      if (how !== 'all') out.push(how === 'none' ? 'The boxes show no numbers' + (seen.some(function (v) { return printed(it, v); }) ? ' but the filled ones.' : '.') : how === 'ends' ? 'Only the first and the last box of each part show their numbers' + (seen.length ? ', and the filled ones.' : '.') : 'Only the boxes ' + andList(how.map(String)) + ' show their numbers.');
      if (seen.length) out.push((seen.length === 1 ? 'One box is filled' : seen.length + ' boxes are filled') + (seen.some(function (v) { return printed(it, v); }) ? ': ' + andList(seen.map(function (v) { return printed(it, v) ? String(v) : 'one without its number'; })) : '') + '.');
      if (list(it.ask).length) out.push(it.ask.length === 1 ? 'One box is left without its number, for you to work out.' : it.ask.length + ' boxes are left without their numbers, for you to work out.');
      return out;
    },
    minutes: function (it) {
      var M = minutesPlan(it), out = [];
      function clock(t) { var q = /^(\d{1,2})([.:])(\d\d)$/.exec(t); return q && [q[1] * 60 + +q[3], q[2]]; }
      function at(m) {                                // what the scale calls a place on it. Between two times, such as 7.00 and 7.10, the time is worked out
        var low, high, a, b, t;
        if (!it.scale) return M.unit + ' ' + m;
        low = it.scale.filter(function (p) { return p[0] <= m; }).pop(); high = it.scale.filter(function (p) { return p[0] >= m; })[0];
        if (low && low[0] === m) return low[1];
        if (!low || !high) return low ? 'after ' + low[1] : 'before ' + high[1];
        a = clock(low[1]); b = clock(high[1]); t = a && b && b[0] - a[0] === high[0] - low[0] ? a[0] + m - low[0] : null;
        return t === null ? 'between ' + low[1] + ' and ' + high[1] : Math.floor(t / 60) + a[1] + ('0' + t % 60).slice(-2);
      }
      out.push('The scale goes from ' + at(M.from) + ' to ' + at(M.to) + '.');
      M.rows.forEach(function (r, i) {
        var name = r.name ? capital(r.name) : 'Row ' + (i + 1), got = M.celled ? r.cells.map(function (v, k) { return v === null ? null : (v === 'ask' ? 'an empty box' : v) + ' in ' + at(M.from + k); }).filter(Boolean)
          : r.bars.map(function (b) { return b.ask === true ? 'an empty place, where you draw the bar' : 'a ' + (b.on ? 'thick ' : '') + 'bar' + (or(b.say, '') !== '' ? ' ' + quote(b.say) : '') + ' from ' + at(b.from) + (b.lost ? ', which ends in a cross at ' : ' to ') + at(b.to); });
        out.push(name + ': ' + (got.length ? got.join(M.celled ? ', ' : ', then ') : 'nothing') + '.');
      });
      M.rule.forEach(function (p) { out.push('An upright line stands at ' + at(p[0]) + (p[1] ? ': ' + quote(p[1]) : '') + '.'); });
      return out;
    },
    medium: function (it) { return MEDIA[it.kind][1].slice(); },
    rounds: function (it) {
      var R = roundsPlan(it), what = R.dot ? 'dot' : 'sheet', out = [];
      function some(n) { return n + ' ' + what + (n === 1 ? '' : 's'); }
      R.rows.forEach(function (q, r) {
        var old = q.n - q.fresh, asked = has(list(it.ask), r);
        out.push(capital(R.words[r]) + ': ' + (r ? some(old) + ' from before and ' + q.fresh + ' new' : some(q.n)) + (asked ? '. A line stands where their number belongs' : r ? ', ' + q.n + ' in all' : '') + (q.bad.length ? '. There is a cross on ' + what + (q.bad.length > 1 ? 's ' : ' ') + andList(q.bad.map(function (b) { return String(b + 1); })) : '') + '.');
      });
      if (it.legend) out.push('A filled ' + what + ' means ' + quote(it.legend[0]) + ', and a white one ' + quote(it.legend[1]) + '.');
      return out;
    },
    ports: function (it) {
      var out = [], P = portsPlan(it);
      function ports(l) { return (l.length === 1 ? 'port ' : 'ports ') + spoken(l); }
      P.cases.forEach(function (c, i) {
        var kinds = [], all = [], used = keys(c.plugs).map(Number), v, free, who = P.cases.length < 2 ? '' : i ? 'Right switch: ' : 'Left switch: ';
        for (v = 1; v <= c.n; v += 1) all.push(v);
        function say(t) { out.push(who ? who + t : capital(t)); }
        out.push((who || 'A switch with ') + c.n + ' ports' + (c.rows > 1 ? ' in two rows: 1 to ' + c.per + ' above, and ' + (c.per + 1) + ' to ' + c.n + ' below.' : ' in one row.'));
        c.groups.forEach(function (g) { say(ports(g.ports) + (g.name ? (g.ports.length > 1 ? ' are marked ' : ' is marked ') + quote(g.name) + '.' : g.ports.length > 1 ? ' belong together.' : ' stands alone.')); });
        if (c.ask.length) say(ports(c.ask) + (c.ask.length > 1 ? ' each have' : ' has') + ' an empty box, for the name of the group.');
        free = all.filter(function (x) { return !has(c.ask, x) && !c.groups.some(function (g) { return has(g.ports, x); }); });
        if (free.length && free.length < c.n) say(ports(free) + (free.length > 1 ? ' have no group.' : ' has no group.'));
        used.forEach(function (x) { if (!has(kinds, c.plugs[x])) kinds.push(c.plugs[x]); });
        kinds.forEach(function (k) { var at = used.filter(function (x) { return c.plugs[x] === k; }); say(SHAPES[k].say + ' hangs at ' + (at.length > 1 ? 'each of the ' : '') + ports(at) + '.'); });
        free = all.filter(function (x) { return !has(used, x); });
        if (used.length && free.length) say('nothing hangs at ' + ports(free) + '.');
        keys(c.mark).forEach(function (k) { say('port ' + k + ' has the letter ' + c.mark[k] + '.'); });
      });
      if (it.joined) out.push('A cable joins the two switches' + (it.joined.say ? ', with ' + quote(it.joined.say) + ' on it' : '') + '.');
      return out;
    },
    checks: function (it) {
      var C = checksPlan(it), out = [];
      function pair(v, open, a, b) { return open ? 'two empty boxes, for ' + a + ' and ' + b : thousands(v[0]) + ' ' + a + ' and ' + thousands(v[1]) + ' ' + b; }
      function field(i) { return pair(C.rest[i], has(C.asks, C.place(i)), C.names[0], C.names[1]) + '.'; }
      out.push('Two bands run through ' + (C.n === 1 ? 'one gate' : ['two', 'three'][C.n - 2] + ' gates') + '. The hatched band is ' + quote(C.names[0]) + ', the plain one ' + quote(C.names[1]) + '.', capital(C.ends[0]) + ': ' + field(0));
      it.gates.forEach(function (g, i) {
        out.push(capital(g.name) + (g.say ? ' (' + g.say + ')' : '') + ': ' + pair(g.stops, has(C.asks, g.name), C.names[0] + ' ' + C.out[0], C.names[1] + ' ' + C.out[1]) + '.', (i + 1 === C.n ? capital(C.ends[1]) : 'After ' + g.name) + ': ' + field(i + 1));
      });
      return out;
    }
  };
  N.inWords = function (it) { return WORDS[it.p](it); };
  N.label = function (it) {
    var n;
    if (it.p === 'net') { n = keys(namesOf(it)).map(function (k) { return namesOf(it)[k]; }); return 'A map of a network: ' + (n.length > 6 ? n.slice(0, 5).join(', ') + ' and ' + (n.length - 5) + ' more' : andList(n)); }
    if (it.p === 'ladder') return 'Messages between ' + andList(it.who.map(function (w) { return typeof w === 'string' ? w : w.name || 'a line without its name'; }));
    if (it.p === 'wrap') return or(it.style, 'nest') === 'nest' ? 'A message with labels round it' : it.style === 'bar' ? 'A message and its labels as a bar' : 'A message that gets its labels one by one';
    if (it.p === 'bits') return it.n + ' bits' + (it.prefix ? ', the first ' + it.prefix + ' of them shaded' : '');
    if (it.p === 'medium') return capital(MEDIA[it.kind][0]);
    if (it.p === 'checks') return 'What is stopped and what gets through at ' + andList(it.gates.map(function (g) { return g.name; }));
    if (it.p === 'rounds') return 'How many copies there are at the start and after each of ' + or(it.rounds, 5) + ' rounds';
    if (it.p === 'ports') return it.joined ? 'The fronts of two switches, with a cable between them' : 'The front of a switch with ' + it.n + ' ports';
    if (it.p === 'minutes') return 'A strip of ' + or(it.unit, 'minute') + 's: ' + andList(it.rows.map(function (r, i) { return r.name || 'row ' + (i + 1); }));
    return it.n + ' letterboxes in ' + it.n / nestPlan(it).high + ' columns';
  };

  // ---------- drawing, in a browser only. SCALE pixels to a millimetre where there is room. A picture does not shrink
  // below the size at which its smallest words are LEAST px high: then it slides in its frame ----------
  var SCALE = 5.2, FLOOR = 3.65, LEAST = 9, EDGE = 0.4, NS = 'http://www.w3.org/2000/svg', hatches = 0;
  function f(v) { return String(Math.round(v * 100) / 100); }
  function h(tag, cls, kids) {
    var e = root.document.createElement(tag);
    if (cls) e.className = cls;
    [].concat(kids == null ? [] : kids).forEach(function (k) { if (k != null) e.appendChild(typeof k === 'string' ? root.document.createTextNode(k) : k); });
    return e;
  }
  function pen(it, field, form) {                     // an empty picture with a narrow edge for the lines that run along it, and the marks that every drawing is made of. field: a drawing with measures of its own. form: the size of the upright form
    var real = form || N.size(it), size = (field || real).map(function (v) { return v + 2 * EDGE; }), by = field ? real[0] / field[0] : 1, svg = root.document.createElementNS(NS, 'svg'), small = 99, P;
    function put(tag, cls, attrs, text, into) {
      var e = root.document.createElementNS(NS, tag);
      if (cls) e.setAttribute('class', cls);
      keys(attrs).forEach(function (k) { e.setAttribute(k, typeof attrs[k] === 'number' ? f(attrs[k]) : attrs[k]); });
      if (text != null) e.textContent = text;
      (into || (P && P.to) || svg).appendChild(e);    // P.to: a group that takes what is drawn until it is set free
      return e;
    }
    svg.setAttribute('class', 'gk');
    svg.setAttribute('viewBox', -EDGE + ' ' + -EDGE + ' ' + f(size[0]) + ' ' + f(size[1]));
    svg.setAttribute('width', f(size[0] * by * SCALE)); svg.setAttribute('height', f(size[1] * by * SCALE));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', N.label(it) + '. The same is given in words under the picture.');
    P = {
      svg: svg, put: put,
      line: function (cls, x1, y1, x2, y2) { put('line', cls, { x1: x1, y1: y1, x2: x2, y2: y2 }); },
      path: function (cls, d) { put('path', cls, { d: d.map(function (v) { return typeof v === 'number' ? f(v) : v; }).join(' ') }); },
      rect: function (cls, x, y, w, hh, r) { return put('rect', cls, { x: x, y: y, width: w, height: hh, rx: r || 0 }); },
      dot: function (cls, x, y, r) { put('circle', cls, { cx: x, cy: y, r: r }); },
      // words in points, as on the page. y is the middle of their capitals; turn: degrees round (x, round)
      text: function (cls, x, y, pt, words, end, turn, round) {
        var mm = pt * PT, a = { x: x, y: y + 0.345 * mm, 'font-size': mm, 'text-anchor': end || 'middle' };
        small = Math.min(small, mm);
        if (turn) a.transform = 'rotate(' + f(turn) + ' ' + f(x) + ' ' + f(round) + ')';
        return put('text', cls, a, words);
      },
      box: function (x, y, w, hh) { P.rect('n-ask', x - w / 2, y - hh / 2, w, hh, 0.6); },
      rule: function (x, y, w) { P.line('n-rule', x, y, x + w, y); },
      letter: function (x, y, words, dark) { P.dot('n-ring' + (dark ? ' dark' : ''), x, y, 2.1); P.text('n-let' + (dark ? ' dark' : ''), x, y, 7.8, String(words)); },
      ground: function (kind) {                       // a ground that is seen without its colour: 1 hatched, 2 dotted, 3 barred. What it gives goes into fill
        var id = 'n-hatch-' + (hatches += 1), w = kind === 1 ? 1.5 : 1.8, pat = put('pattern', '', { id: id, width: w, height: w, patternUnits: 'userSpaceOnUse' }, null, put('defs', '', {}));
        put('rect', kind === 1 ? 'n-ft' : 'n-fw', { width: w, height: w }, null, pat);
        if (kind === 1) put('line', 'n-hatch', { x1: 0, y1: 1.5, x2: 1.5, y2: 0 }, null, pat); else if (kind === 2) put('circle', 'n-fd', { cx: 0.88, cy: 0.88, r: 0.38 }, null, pat); else put('rect', 'n-bars', { y: 0.5, width: w, height: 0.7 }, null, pat);
        return 'url(#' + id + ')';
      },
      head: function (cls, x, y, dx, dy, long) { var bx = x - dx * long, by = y - dy * long, s = long * 0.46; P.path('n-head' + cls, ['M', x, y, 'L', bx - dy * s, by + dx * s, 'L', bx + dy * s, by - dx * s, 'Z']); },
      cross: function (cls, x, y, r) { P.path('n-cross' + cls, ['M', x - r, y - r, 'L', x + r, y + r, 'M', x - r, y + r, 'L', x + r, y - r]); },
      shape: function (kind, x, y, s, word) {         // one shape round its middle, and a short word on it
        var S = SHAPES[kind], at = S['in'];
        S.d.forEach(function (q) {
          var k = q[0], cls = 'n-f' + (q[q.length - 2] || '0') + ' n-l' + (q[q.length - 1] || '0');
          if (k === 'rect') P.rect(cls, x + q[1] * s, y + q[2] * s, q[3] * s, q[4] * s, q[5] * s);
          else if (k === 'circle') P.dot(cls, x + q[1] * s, y + q[2] * s, q[3] * s);
          else if (k === 'line') P.line('n-l' + q[5], x + q[1] * s, y + q[2] * s, x + q[3] * s, y + q[4] * s);
          else { var i = 0; P.path(cls, q[1].map(function (v) { if (typeof v === 'string') { i = 0; return v; } i += 1; return i % 2 ? x + v * s : y + v * s; })); }
        });
        if (word != null) P.text('n-let' + (at[3] === 'w' ? ' light' : '') + (String(word).length > 2 ? ' thin' : ''), x + at[0] * s, y + at[1] * s, at[2] * s, String(word));
      },
      done: function () { svg.style.minWidth = f(size[0] * by * Math.max(FLOOR, LEAST / small)) + 'px'; return svg; }
    };
    return P;
  }
  function letterbox(P, it, q, v, on) {
    var p = q.at(v);
    if (it.small) { P.rect('n-cell' + on, p[0] + 0.15, p[1] + 0.15, q.bw - 0.3, q.bh - 0.3); return; }
    P.rect('n-cell' + on, p[0] + 0.35, p[1] + 0.35, q.bw - 0.7, q.bh - 0.7, 0.35);
    P.rect('n-slot' + on, p[0] + 1.6, p[1] + 1.05, q.bw - 3.2, 0.6, 0.3);
    if (printed(it, v)) P.text('n-number' + on, p[0] + q.bw / 2, p[1] + 3.75, 7.8, String(v));
  }
  function thickEdges(P, it, q) {
    (it.parts || []).forEach(function (r) { var p = q.at(r[0]); P.rect('n-part edge' + (it.small ? ' small' : ''), p[0], p[1], r[1] >= q.high ? r[1] / q.high * q.bw : q.bw, Math.min(r[1], q.high) * q.bh); });
  }
  function run(pts) { return [].concat.apply([], pts.map(function (p, i) { return [i ? 'L' : 'M', p[0], p[1]]; })); }
  var DRAW = {
    net: function (it) {
      var P = pen(it), e = edges(it), X = -e[0], Y = -e[1];
      function to(p) { return [p[0] + X, p[1] + Y]; }
      (it.zones || []).forEach(function (z) {
        var q = zoneBox(it, z), o = to(q);
        P.rect('n-zone' + (z.kind === 'other' ? ' other' : ''), o[0], o[1], q[2], q[3], 2.4);
        if (z.name) P.text('n-title', o[0] + 2, o[1] + (z.side === 'bottom' ? q[3] - 2.8 : 2.8), 7.6, z.name, 'start');
      });
      (it.links || []).filter(shown).forEach(function (l) {
        var way = wayOf(it, l).map(to), on = l.on ? ' on' : '', kind = or(l.kind, 'wire'), t = or(l.t, 0.5), m = along(way, t), a = along(way, 0), b = along(way, 1), tag = tagOf(l, way), long = l.on ? 3.2 : 2.3, pts = way.slice(), c;
        if (l.arrow === 'to' || l.arrow === 'both') pts[pts.length - 1] = [b[0] - b[2] * 1.6, b[1] - b[3] * 1.6];
        if (l.arrow === 'from' || l.arrow === 'both') pts[0] = [a[0] + a[2] * 1.6, a[1] + a[3] * 1.6];
        if (kind === 'tunnel') { P.path('n-pipe', run(pts)); P.path('n-pipe in' + on, run(pts)); P.path('n-pipe mid', run(pts)); } else P.path('n-wire' + (kind === 'radio' ? ' radio' : '') + on, run(pts));
        if (l.arrow === 'to' || l.arrow === 'both') P.head(on, b[0], b[1], b[2], b[3], long);
        if (l.arrow === 'from' || l.arrow === 'both') P.head(on, a[0], a[1], -a[2], -a[3], long);
        if (l.cut) { c = along(way, l.cut === true ? !tag ? 0.5 : t < 0.5 ? 0.7 : 0.28 : l.cut); P.dot('n-back', c[0], c[1], 2.1); P.cross('', c[0], c[1], 1.35); }
        if (l.ask === true) P.box(m[0], m[1], 8, 5);
        else if (or(l.say, '') !== '') { P.rect('n-back', tag[0], tag[1], tag[2] - tag[0], tag[3] - tag[1], 0.5); P.text('n-name', m[0], m[1], 8.2, String(l.say)); }
        if ('mark' in l) P.letter(m[0], m[1], l.mark);
      });
      keys(it.nodes).forEach(function (k) {
        var n = it.nodes[k], p = to(n.at), x = p[0], y = p[1], s = or(n.size, 1), g = half(n), a = g[0], b = g[1], kind = or(n.kind, 'dot'), word = n['in'], side = or(n.side, 'below'), rows = linesOf(n), high = sum(rows.map(function (r) { return r[0]; })), top, q, r;
        if (n.on) { if (isRound(n)) P.dot('n-round', x, y, a + 1); else P.rect('n-round', x - a - 1, y - b - 1, 2 * a + 2, 2 * b + 2, 1.4); }
        if (kind === 'dot') P.dot('n-dot' + (asks(n, 'in') ? ' open' : ''), x, y, a); else if (kind === 'blank') P.rect('n-dot blank', x - a, y - b, 2 * a, 2 * b, 1); else P.shape(kind, x, y, s, asks(n, 'in') ? null : word);
        if (asks(n, 'in') && SHAPES[kind]) { q = SHAPES[kind]['in']; P.box(x + q[0] * s, y + q[1] * s, 6.4 * s, 3.5 * s); } else if (word != null && !SHAPES[kind]) P.text('n-let' + (String(word).length > 2 ? ' thin' : ''), x, y, 9.4 * s, String(word));
        if (n.off) { r = Math.min(a, b) * 0.95; P.cross(' back', x, y, r); P.cross(' big', x, y, r); }
        if ('mark' in n) P.letter(x + a + 0.6, y - b - 0.2, n.mark, true);
        top = y + (side === 'below' ? b + 0.7 : side === 'above' ? -b - 0.7 - high : -high / 2);
        rows.forEach(function (row) {
          var at = side === 'left' ? x - a - 1 : side === 'right' ? x + a + 1 : x;
          if (row[1] === null) P.rule(side === 'left' ? at - 16 : side === 'right' ? at : at - 8, top + 5.1, 16);
          else P.text(row[2] === 8.4 ? 'n-name' : isAddress(row[1]) ? 'n-addr' : 'n-note', at, top + row[0] / 2, row[2] === 7.8 && isAddress(row[1]) ? 7.2 : row[2], row[1], side === 'left' ? 'end' : side === 'right' ? 'start' : 'middle');
          top += row[0];
        });
      });
      return P.done();
    },
    ladder: function (it) {
      var P = pen(it), L = plan(it);
      L.steps.forEach(function (s) { var y; if (!('band' in s)) return; y = L.y(s.band) - 4.6; P.rect('n-band', 0, y, L.w, L.y(s.to) + 0.6 * L.row + 1 - y, 1.2); if (s.say) P.text('n-title', 1.4, (y + L.y(s.to) + 0.6 * L.row + 1) / 2, 7.6, s.say, 'start'); });
      (it.clock || []).forEach(function (c) { var y = L.y(c[0]); P.line('n-hair', wide(c[1], 7.4) + 2, y, L.w, y); P.text('n-note', 0, y, 7.4, c[1], 'start'); });
      L.who.forEach(function (w, i) {
        var x = L.x(i), hw = Math.max(20, wide(w.name, 8.4) + 5);
        P.line('n-stem', x, L.tall, x, L.h);
        if (w.kind) P.shape(w.kind, x, 4.6, 0.86, w['in']);
        P.rect('n-dot' + (w.ask === true ? ' open' : ''), x - hw / 2, L.tall - 6, hw, 6, 1);
        if (w.ask !== true) P.text('n-name', x, L.tall - 3, 8.4, w.name);
      });
      arrows(L).forEach(function (a) {
        var s = a.s, cls = a.kind === 'tick' ? ' tick' : '', xe = a.xa + a.dx * a.part, ye = a.y0 + a.dy * a.part, stop = a.part < 1 ? 0 : 1.6, w = a.words, i, k;
        if (s.hide) return;
        (a.kind === 'sealed' ? [-0.5, 0.5] : [0]).forEach(function (o) { P.line('n-arrow' + cls, a.xa - a.uy * o, a.y0 + a.ux * o, xe - a.ux * stop - a.uy * o, ye - a.uy * stop + a.ux * o); });
        if (a.part < 1) P.cross('', xe + a.ux * 1.3, ye + a.uy * 1.3, 1.4); else P.head(cls, xe, ye, a.ux, a.uy, 2.4);
        if (s.to === 'all') for (i = Math.min(s.from, a.to) + 1; i < Math.max(s.from, a.to); i += 1) { k = (L.x(i) - a.way * 0.5 - a.xa) / a.dx; P.head(cls, L.x(i) - a.way * 0.5, a.y0 + a.dy * k, a.ux, a.uy, 2.4); }
        if (w && w.asks) P.box(w.x, w.y, w.wide, 5.2);
        else if (w) P.text('n-name', w.x, w.y - (a.kind === 'sealed' ? 3.5 : 2.9), 8.2, s.say, 'middle', Math.atan2(a.dy * a.way, a.dx * a.way) * 180 / Math.PI, w.y);
        if (a.first && 'mark' in s) P.letter(a.xa + a.ux * 5, a.y0 + a.uy * 5, s.mark);
      });
      L.steps.filter(function (s) { return 'wait' in s || 'note' in s; }).forEach(function (s) {
        var way = L.sideOf(s) === 'left' ? -1 : 1, x = L.x('wait' in s ? s.wait : s.note), y = L.y(s.at), y1, far = 1.6, w;
        if ('wait' in s) { y1 = L.y(s.to); P.path('n-brace', ['M', x + way, y, 'L', x + way * 2.6, y, 'L', x + way * 2.6, y1, 'L', x + way, y1]); y = (y + y1) / 2; far = 3.4; }
        if (s.ask === true) { w = or(s.wide, 16); P.box(x + way * (far + w / 2), y, w, 5); } else if (s.say) P.text('n-name', x + way * far, y, 7.8, s.say, way < 0 ? 'end' : 'start');
      });
      return P.done();
    },
    wrap: function (it) {
      var P = pen(it), n = it.layers.length, style = or(it.style, 'nest'), i;
      function row(from, y, sizes) {
        barOf(it, from).forEach(function (q) {
          var l = q.l, m = q.x + q.w / 2, two = l.say || asks(l, 'say'), t;
          P.rect('n-part ' + (q.core ? 'white' : ['tint', 'pale'][(n - 2 - q.i) % 2]), q.x, y, q.w, 9);
          if (q.tail) P.text('n-name', m, y + 4.5, 7.4, 'end');
          else {
            if (asks(l, 'name')) { t = Math.min(q.w - 2, 18); P.rule(m - t / 2, y + (two ? 4.4 : 6.6), t); } else P.text('n-name', m, y + (two ? 3.1 : 4.5), 8.4, l.name);
            if (asks(l, 'say')) { t = Math.min(q.w - 2, 30); P.rule(m - t / 2, y + 7.9, t); } else if (l.say) P.text('n-note', m, y + 6.2, 7.6, l.say);
          }
          if (sizes && asks(l, 'bytes') && !q.tail) P.rule(m - 6, y + 14.3, 12); else if (sizes && q.n) P.text('n-note', m, y + 11.5, 7.6, q.w < 12 ? String(q.n) : bytesOf(q.n));
          if (q.core && !it.scale) {                  // a tear: this bar is not to scale
            t = q.x + q.w - 5;
            P.path('n-back', ['M', t - 0.8, y - 0.3, 'L', t + 0.6, y + 3, 'L', t - 0.8, y + 6, 'L', t + 0.6, y + 9.3, 'L', t + 2, y + 9.3, 'L', t + 0.6, y + 6, 'L', t + 2, y + 3, 'L', t + 0.6, y - 0.3, 'Z']);
            [0, 1.4].forEach(function (o) { P.path('n-tear', ['M', t - 0.8 + o, y - 0.3, 'L', t + 0.6 + o, y + 3, 'L', t - 0.8 + o, y + 6, 'L', t + 0.6 + o, y + 9.3]); });
          }
        });
      }
      if (style === 'nest') nestOf(it).forEach(function (q, k) {
        var l = it.layers[k], x = q[0] + 2, y = q[1] + q[4] / 2, low = q[1] + q[4] / 2 + 2.2, end = q[0] + q[2] - 2;
        P.rect('n-part ' + ['white', 'tint', 'white', 'pale'][k % 4], q[0] + 0.2, q[1] + 0.2, q[2] - 0.4, q[3] - 0.4, k ? 0.8 : 2);
        if (asks(l, 'bytes')) { P.rule(end - 15, low, 15); end -= 17.4; } else if (l.bytes) { P.text('n-note', end, y, 7.8, bytesOf(l.bytes), 'end'); end -= wide(bytesOf(l.bytes), 7.8) + 2.4; }
        if (asks(l, 'name')) { P.rule(x, low, 20); x += 22.4; } else { P.text('n-title', x, y, 8.4, l.name, 'start'); x += wide(l.name, 8.4) + 2.4; }
        if (asks(l, 'say')) P.rule(x, low, end - x); else if (l.say) P.text(k === n - 1 ? 'n-msg' : 'n-name', x, y, k === n - 1 ? 8.6 : 8.2, l.say, 'start');
      });
      else if (style === 'bar') row(0, 0.3, true);
      else for (i = 0; i < n; i += 1) row(n - 1 - i, 0.3 + 10.6 * i, i === n - 1);
      return P.done();
    },
    bits: function (it) {
      var P = pen(it), B = bitsPlan(it), n = it.n, p = or(it.prefix, 0), i, shaded = p > 0 && P.ground(1);   // the prefix is shaded with lines, so that it is seen without its colour
      if (it.weights) for (i = 0; i < n; i += 1) P.text('n-weight', B.x(i) + B.cw / 2, 1.8 + (B.over ? 3.8 : 0), B.big ? 6.2 : 7.6, String(Math.pow(2, (n - 1 - i) % 8)));
      it.rows.forEach(function (r, j) {
        var q = B.rows[j], y = q.cells, v = bitsOf(r, n), m = y + B.ch / 2, k, g, xa, xb, asked = r['ask-number'];
        if (r.name) { if (B.over) P.text('n-name', B.lead, q.name + 1.9, 8, r.name, 'start'); else P.text('n-name', B.lead - 1.6, m, 8.2, r.name, 'end'); }
        for (k = 0; k < n; k += 1) {
          g = gapAt(it, r, k); xa = B.x(k);
          P.rect('n-cell' + (g ? ' open' : ''), xa, y, B.cw, B.ch);
          if (!g && k < p) { P.put('rect', 'n-shade', { x: xa, y: y, width: B.cw, height: B.ch, fill: shaded }); P.rect('n-ft', xa + B.cw / 2 - 1.25, m - 1.7, 2.5, 3.4, 0.4); }
          if (!g) P.text(r.pen ? 'n-hand' : 'n-bit', xa + B.cw / 2, m, r.pen ? (B.big ? 9 : 11) : B.big ? 8.6 : 11, v.charAt(k));
        }
        if (B.edge !== null) P.line('n-edge', B.edge, y - 0.8, B.edge, y + B.ch + 0.8);
        if (!B.big) {
          xa = B.x(n - 1) + B.cw + 1.6;
          if (asked === true) { P.text('n-name', xa, m, 9, '=', 'start'); P.box(xa + 8.3, m, 11, 5.4); } else if (r.number === true) P.text('n-name', xa, m, 9.6, '= ' + parseInt(v, 2), 'start');
        } else if (q.foot) {
          m = y + B.ch + 1 + (q.foot - 1) / 2;
          for (k = 0; k < 4; k += 1) {
            xa = B.x(k * 8); xb = B.x(k * 8 + 7) + B.cw;
            if (asked === true || (Array.isArray(asked) && has(asked, k))) P.box((xa + xb) / 2, m, 13, 4.8); else P.text('n-bit', (xa + xb) / 2, m, 9.4, String(parseInt(v.slice(k * 8, k * 8 + 8), 2)));
            if (k < 3) P.text('n-bit', xb + B.cut / 2, m, 9.4, '.');
          }
        }
      });
      if (p > 0 && p < n) list(it.names).forEach(function (s, k) {
        var xa = k ? B.x(p) + 0.5 : B.x(0), xb = k ? B.x(n - 1) + B.cw : B.x(p - 1) + B.cw - 0.5, y = B.under + 0.5, w = Math.min(xb - xa - 1, 30);
        P.path('n-brace', ['M', xa, y - 0.9, 'L', xa, y, 'L', xb, y, 'L', xb, y - 0.9]);
        if (s) P.text('n-title', (xa + xb) / 2, B.under + 3, 7.8, s); else P.rule((xa + xb - w) / 2, B.under + 5.1, w);
      });
      return P.done();
    },
    nest: function (it) {
      var P = pen(it), q = nestPlan(it), v;
      P.rect('n-wall', 0.15, 0.15, q.w - 0.3, q.h - 0.3, 0.7);
      for (v = q.first; v < q.first + it.n; v += 1) letterbox(P, it, q, v, has(it.mark || [], v) ? ' on' : '');
      thickEdges(P, it, q);
      return P.done();
    },
    minutes: function (it) {
      var P = pen(it), M = minutesPlan(it), floor = M.foot + 0.6;
      if (!M.celled) M.scale.forEach(function (p) { P.line('n-hair', M.x(p[0]), M.top, M.x(p[0]), floor); });
      M.rule.forEach(function (p) { var x = M.x(p[0]) + M.mid; P.line('n-rule on', x, M.top - 0.5, x, floor); P.text('n-title', M.over(p), 2, 7.8, p[1]); });
      M.rows.forEach(function (r, i) {
        var a = M.y(i) + 0.65, b = M.y(i) + M.row - 0.65, m = (a + b) / 2;
        if (r.name) P.text('n-name', 0, m, 8.2, r.name, 'start');
        r.bars.forEach(function (s) {
          var x0, x1, neck;
          if (s.ask === true) { P.rect('n-place', M.head, a, M.end - M.head, b - a, 0.6); return; }
          x0 = M.x(s.from); x1 = M.x(s.to); neck = x1 - (s.lost ? 3.2 : 1.9);
          P.path('n-bar' + (s.on ? ' on' : ''), ['M', x0, a, 'L', neck, a].concat(s.lost ? [] : ['L', x1, m], ['L', neck, b, 'L', x0, b, 'Z']));
          if (s.lost) P.cross('', x1 - 1.3, m, 1.3);
          if (or(s.say, '') !== '') P.text('n-name', (x0 + neck) / 2, m, 7.8, s.say);
        });
        r.cells.forEach(function (v, k) {
          var x = M.x(M.from + k);
          if (v === null) return;
          P.rect('n-bar cell' + (v === 'ask' ? ' open' : ''), x, a - 0.25, M.step, b - a + 0.5);
          if (v !== 'ask') P.text('n-name', x + M.step / 2, m, 8, String(v));
        });
      });
      P.line('n-axis', M.head, floor, M.end, floor);
      M.scale.forEach(function (p) { var x = M.x(p[0]) + M.mid; if (!M.celled) P.line('n-axis', x, floor, x, floor + 1.2); P.text('n-name', x, floor + 3.2, 7.8, p[1]); });
      P.text('n-note', 0, floor + 3.2, 7.8, M.unit, 'start');
      return P.done();
    },
    rounds: function (it) {
      var P = pen(it), R = roundsPlan(it), x, y;
      function copy(a, b, old, bad) {                 // a sheet with a folded corner, or a dot. (a, b) is its upper left corner
        var cls = 'n-copy' + (old ? ' old' : ''), m = R.dot ? [a + 1.55, b + 1.75, 1.3] : [a + 1.4, b + 2, 1.5];
        if (R.dot) P.dot(cls, m[0], m[1], 1.25); else P.path(cls, ['M', a, b, 'L', a + 1.9, b, 'L', a + 2.8, b + 0.9, 'L', a + 2.8, b + 3.9, 'L', a, b + 3.9, 'Z']);
        if (bad) { P.cross(' rim', m[0], m[1], m[2]); P.cross('', m[0], m[1], m[2]); }
      }
      R.rows.forEach(function (q, r) {
        var i, mid = R.y[r] + (R.lines[r] * R.ch - 0.8) / 2, end = R.lead + Math.min(q.n, R.per) * R.cw + 0.8;
        P.text('n-name', 0, R.y[r] + (R.ch - 0.8) / 2, 8.4, R.words[r], 'start');
        for (i = 0; i < q.n; i += 1) copy(R.lead + i % R.per * R.cw, R.y[r] + Math.floor(i / R.per) * R.ch, i < q.n - q.fresh, has(q.bad, i));
        if (has(list(it.ask), r)) P.rule(end, mid + 2.1, 8); else P.text('n-name', end, mid, 9.6, String(q.n), 'start');
      });
      if (it.legend) {
        x = R.lead; y = R.h - 3.9;
        it.legend.forEach(function (t, i) { copy(x, y, !i, false); P.text('n-note', x + 4, y + 1.95, 8, t, 'start'); x += 4 + wide(t, 8) + 5; });
      }
      return P.done();
    },
    medium: function (it) {
      var P = pen(it, [42, 13]), i, x;
      function way(cls, pts) { P.path(cls, run(pts)); }
      function bow(cls, q) { P.path(cls, ['M', q[0][0], q[0][1], 'C', q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]]); }
      function oval(x0, y0, w, hh) { var m = y0 + hh / 2; P.path('n-dot ring', ['M', x0, m, 'A', w / 2, hh / 2, 0, 1, 0, x0 + w, m, 'A', w / 2, hh / 2, 0, 1, 0, x0, m, 'Z']); }
      function jacket(y, hh) { P.path('n-jacket', ['M', 0.2, y, 'L', 13, y, 'L', 13, y + hh, 'L', 0.2, y + hh, 'Z']); [y, y + hh].forEach(function (v) { P.line('n-lm', 0.2, v, 13, v); }); oval(11.7, y, 2.6, hh); }
      function wave(x0, yc, s) { return [[x0, yc + s * 1.15], [x0 + 0.3642 * 3.4, yc + s * 1.15], [x0 + 0.6358 * 3.4, yc - s * 1.15], [x0 + 3.4, yc - s * 1.15]]; }
      function dark(q) { bow('n-strand back', q); bow('n-strand', q); }
      function light(q) { bow('n-strand back', q); bow('n-strand rim', q); bow('n-strand core', q); }
      function arc(r, half) { var k = 4 / 3 * Math.tan(half / 2), a = r * Math.cos(half), b = r * Math.sin(half); return [[3 + a, 6.2 + b], [3 + a + k * b, 6.2 + b - k * a], [3 + a + k * b, 6.2 - b + k * a], [3 + a, 6.2 - b]]; }
      function aerial(v) { P.line('n-mast', v, 12.6, v, 6.2); way('n-mast leg', [[v - 1.9, 12.6], [v, 8.2], [v + 1.9, 12.6]]); P.dot('n-fi', v, 6.2, 0.8); }
      if (it.kind === 'copper') {
        way('n-signal', [[15.5, 3.4], [18.5, 3.4], [18.5, 0.6], [21.5, 0.6], [21.5, 3.4], [24.5, 3.4], [24.5, 0.6], [30.5, 0.6], [30.5, 3.4], [36.5, 3.4], [36.5, 0.6], [39.5, 0.6], [39.5, 3.4], [41.6, 3.4]]);
        jacket(5, 7.6);
        [6.9, 10.7].forEach(function (yc) { for (i = 0; i < 8; i += 1) { x = 13 + i * 3.4; if (i % 2) { dark(wave(x, yc, -1)); light(wave(x, yc, 1)); } else { light(wave(x, yc, -1)); dark(wave(x, yc, 1)); } } });   // the wire that lies on top changes from one crossing to the next
      } else if (it.kind === 'fibre') {
        jacket(2.7, 7.6);
        P.path('n-ft', ['M', 13, 4.5, 'L', 35.4, 4.5, 'L', 35.4, 8.5, 'L', 13, 8.5, 'Z']);
        [4.5, 8.5].forEach(function (y) { P.line('n-lm', 13, y, 35.4, y); });
        oval(34.5, 4.5, 1.8, 4);
        way('n-signal light', [[13.4, 6.5], [15.6, 4.8], [20.4, 8.2], [25.2, 4.8], [30, 8.2], [34.2, 5.2], [35.4, 6.1], [39.6, 6.5]]);
        P.head(' on', 41.8, 6.7, 0.999, 0.04, 2.6);
      } else {
        aerial(3); aerial(39);
        [4, 7.5, 11, 14.5].forEach(function (r) { bow('n-signal wave', arc(r, r < 10.6 ? 32 * Math.PI / 180 : Math.asin(5.6 / r))); });
        [24.5, 28, 31.5].forEach(function (r) { bow('n-signal thin', arc(r, Math.asin(5 / r))); });
        P.rect('n-bricks', 19.4, 0.4, 4, 12.2);
        for (i = 1; i < 5; i += 1) P.line('n-lt', 19.4, 0.4 + i * 2.44, 23.4, 0.4 + i * 2.44);
        for (i = 0; i < 5; i += 1) { x = i % 2 ? 20.9 : 21.9; P.line('n-lt', x, 0.4 + i * 2.44, x, 0.4 + (i + 1) * 2.44); }
      }
      return P.done();
    },
    ports: function (it) {
      var P = pen(it), M = portsPlan(it), x0 = 0.5, grounds = [];
      M.cases.forEach(function (c, number) {
        var v, q, foot = M.over + c.tall, edge;
        function at(i) { return [x0 + 2 + (i - 1) % c.per * 9, M.over + 1.2 + Math.floor((i - 1) / c.per) * 10.4]; }
        function low(y) { return c.rows === 2 && y > M.over + 2; }
        P.rect('n-case', x0, M.over, c.w - 1, c.tall, 1.2);
        c.groups.forEach(function (g, j) {             // the ground of a group goes with its name, so that it is the same in both switches
          var kind = g.name ? M.names.indexOf(g.name) : j;
          inRows(g.ports, c.per).forEach(function (r) {
            var p = at(r[0]), w = (r[1] - r[0] + 1) * 9, down = low(p[1]), line = down ? foot + 1.4 : M.over - 1.4, leg = down ? line - 0.9 : line + 0.9;
            if (kind) P.put('rect', 'n-shade', { x: p[0], y: p[1], width: w, height: 10.4, fill: grounds[kind] || (grounds[kind] = P.ground(kind)) }); else P.rect('n-cell', p[0], p[1], w, 10.4);
            if (!g.name) return;
            P.path('n-brace', run([[p[0] + 0.8, leg], [p[0] + 0.8, line], [p[0] + w - 0.8, line], [p[0] + w - 0.8, leg]]));
            if (wide(g.name, 8.4) <= w) P.text('n-name', p[0] + w / 2, down ? line + 2.3 : line - 2.3, 8.4, g.name);
          });
        });
        for (v = 1; v <= c.n; v += 1) {
          q = at(v); edge = c.plugs[v];
          if (!c.groups.some(function (g) { return has(g.ports, v); })) P.rect('n-cell', q[0], q[1], 9, 10.4);   // eslint-disable-line no-loop-func
          P.rect('n-fw', q[0] + 4.5 - wide(v, 7.8) / 2 - 0.7, q[1] + 0.65, wide(v, 7.8) + 1.4, 2.9, 0.5);
          P.text('n-let thin', q[0] + 4.5, q[1] + 2.1, 7.8, String(v));
          if (edge) { P.line('n-stem', q[0] + 4.5, q[1] + 7, q[0] + 4.5, foot + 4.3); P.shape(edge, q[0] + 4.5, foot + 4 + SHAPES[edge].h * HUNG / 2, HUNG); }
          P.path('n-port' + (edge ? ' on' : ''), run([[0, 0], [5.2, 0], [5.2, 3.7], [3.8, 3.7], [3.8, 4.8], [1.4, 4.8], [1.4, 3.7], [0, 3.7]].map(function (k) { return [q[0] + 1.9 + k[0], q[1] + 4.3 + k[1]]; })).concat('Z'));   // eslint-disable-line no-loop-func
          if (has(c.ask, v)) P.box(q[0] + 4.5, low(q[1]) ? foot + 3.1 : M.over - 3.1, 7.6, 4.8);
        }
        keys(c.mark).forEach(function (k) { q = at(+k); P.dot('n-ring', q[0] + 7.6, q[1] + 4.6, 1.9); P.text('n-let', q[0] + 7.6, q[1] + 4.6, 7.2, String(c.mark[k])); });   // last, because a letter reaches into the next port
        x0 += c.w + M.gap;
        if (number === 0 && M.cases.length === 2) {
          P.line('n-trunk', x0 - M.gap - 1, M.over + 6.4, x0, M.over + 6.4);
          if (it.joined.say) P.text('n-name', x0 - (M.gap + 1) / 2, M.over + 3.8, 8, it.joined.say);
        }
      });
      return P.done();
    },
    checks: function (it) {                           // both forms, the wide one first. site/book.css shows the one that fits the screen
      var C = checksPlan(it), T = uprightPlan(it);
      function form(size, name) { var P = pen(it, null, size); P.svg.setAttribute('class', 'gk ' + name); P.hatch = P.ground(1); return P; }
      function lane(P, x, y, w, hh, i, k) {           // one field of a band, with its number on a clear ground or with an empty box
        var v = C.rest[i][k], room;
        if (k) P.rect('n-lane plain', x, y, w, hh); else P.put('rect', 'n-lane', { x: x, y: y, width: w, height: hh, fill: P.hatch });
        x += w / 2; y += hh / 2;
        if (has(C.asks, C.place(i))) P.box(x, y, 13, 5.8);
        else if (v != null) { room = wide(thousands(v), 10) + 2.4; P.rect('n-fw', x - room / 2, y - 2.5, room, 5, 0.8); P.text('n-name', x, y, 10, thousands(v)); }
      }
      function flat() {
        var P = form(null, 'flat'), i, k;
        for (k = 0; k < 2; k += 1) {
          P.text('n-name', 0, [C.a, C.b][k] + C.band / 2, 8.6, C.names[k], 'start');
          for (i = 0; i <= C.n; i += 1) lane(P, C.x(i), [C.a, C.b][k], C.step, C.band, i, k);
        }
        P.text('n-note', C.x(0), C.a - 2.6, 7.8, C.ends[0], 'start'); P.text('n-note', C.x(C.n) + C.step / 2, C.a - 2.6, 7.8, C.ends[1]);
        it.gates.forEach(function (g, i) {
          var x = C.x(i) + C.step, mid = x + C.gate / 2, at = x - 3.2, foot = C.b + C.band;
          P.rect('n-gate', x, C.a - 1.4, C.gate, foot - C.a + 2.8);
          P.text('n-name', mid, 2, 8.6, g.name); if (g.say) P.text('n-note', mid, 5.7, 7.8, g.say);
          P.line('n-stem', at, C.a, at, C.a - 4.6); P.head('', at, C.a - 6.4, 0, -1, 2.2);      // what it takes out leaves just in front of it: up, and down
          P.line('n-stem', at, foot, at, foot + 4.6); P.head('', at, foot + 6.4, 0, 1, 2.2);
          [C.a - 4.4, foot + 4.4].forEach(function (y, k) { if (has(C.asks, g.name)) P.box(at - 8.9, y, 13, 5.8); else P.text('n-name', at - 1.6, y, 8.6, C.beside(g, k), 'end'); });
        });
        return P.done();
      }
      function upright() {
        var P = form([T.w, T.h], 'tall'), left = [T.side, T.side + T.col + T.gap], mid = T.w / 2;
        P.text('n-note', mid, 1.9, 7.8, C.ends[0]); P.text('n-note', mid, T.h - 1.9, 7.8, C.ends[1]);
        left.forEach(function (x, k) {
          P.text('n-name', x + T.col / 2, 5.9, 8.6, C.names[k]);
          T.fields.forEach(function (y, i) { lane(P, x, y, T.col, i === C.n ? T.last : T.high, i, k); });
        });
        it.gates.forEach(function (g, i) {
          var bar = T.bars[i], y = bar[0] - 2.6;
          P.rect('n-gate', 0, bar[0], T.w, bar[1], 0.8);
          P.text('n-let thin light', mid, bar[0] + 2.8, 8.6, g.name); if (g.say) P.text('n-let thin light', mid, bar[0] + 6.6, 7.8, g.say);
          [[left[0], -1], [left[1] + T.col, 1]].forEach(function (q, k) {                       // the words lie on their arrow
            var x = q[0] + q[1] * T.side / 2;
            P.line('n-stem', q[0], y, q[0] + q[1] * (T.side - 2), y); P.head('', q[0] + q[1] * T.side, y, q[1], 0, 2.2);
            if (has(C.asks, g.name)) P.box(x, y - 4.2, 13, 5.8); else P.text('n-name', x, y - 2.7, 8.6, C.beside(g, k));
          });
        });
        return P.done();
      }
      return [flat(), upright()];
    }
  };
  // One picture with its heading, its frame and its words. watch(frame) is the page's own: it lets a frame that is too narrow slide.
  N.picture = function (it, watch) {
    var fig = h('figure', 'fc1 n1'), frame = h('div', 'fcpic', DRAW[it.p](it)), name = it.cap || { net: 'The map', ladder: 'The messages', wrap: 'The labels', bits: 'The bits', nest: 'The letterboxes', minutes: 'The strip', medium: 'The picture', rounds: 'The rounds', ports: 'The switch', checks: 'The checks' }[it.p];
    if (it.cap) fig.appendChild(h('figcaption', 'fctag', it.cap));
    frame.setAttribute('role', 'group');
    frame.setAttribute('aria-label', name + ', as a picture');
    fig.appendChild(frame);
    fig.appendChild(h('p', 'fcslide', 'Slide the picture sideways to see the rest of it.'));
    if (watch) watch(frame); else frame.tabIndex = 0;
    fig.appendChild(h('details', 'fold fcwords', [h('summary', '', (/[.:,?]|(\S+ ){5}/.test(name) ? 'The picture' : name) + ' in words'), h('ol', '', N.inWords(it).map(function (line) { return h('li', '', line); }))]));
    return fig;
  };
  N.draw = function (b, watch) {
    N.check(b);
    return h('div', 'fcs', b.items.map(function (it) { return N.picture(it, watch); }));
  };

  // ---------- addresses that somebody types ----------
  // An address is a list of whole numbers: four of 8 bits (version 4) or eight of 16 bits (version 6). read4 and read6
  // throw an Error whose words are the hint: what is wrong with the form, and never what the answer is.
  function howMany(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] || String(n); }
  function bare(raw) { return String(raw === null || raw === undefined ? '' : raw).toLowerCase().replace(/\s+/g, ''); }
  function asOne(list) { return list.reduce(function (v, x) { return v * 256 + x; }, 0); }
  function dots(v) { return [24, 16, 8, 0].map(function (k) { return Math.floor(v / Math.pow(2, k)) % 256; }).join('.'); }
  var ALONE = 'Type the address alone, without the / and what stands behind it.';
  N.read4 = function (raw) {
    var t = bare(raw), p = t.split('.'), odd = /[^\d.]/.exec(t);
    need(t.indexOf('/') < 0, ALONE);
    need(t.indexOf(':') < 0, 'That has the form of an address of version 6. This one is of version 4: four numbers with dots between them.');
    need(!odd, 'An address of version 4 is made of digits and dots, and "' + (odd || '') + '" is neither.');
    need(!has(p, '') || p.length === 1, 'A number is missing beside a dot.');
    need(p.length === 4, 'An address of version 4 is four numbers with dots between them. Yours has ' + howMany(p.length) + '.');
    p.forEach(function (x) {
      need(!/^0\d/.test(x), '"' + x + '" begins with a zero that says nothing. Leave it out.');
      need(+x <= 255, 'Each of the four numbers is made of 8 bits, so it goes up to 255. ' + x + ' is too large.');
    });
    return p.map(Number);
  };
  N.read6 = function (raw) {
    var t = bare(raw), halves = t.split('::'), last, both, n;
    function groups(s) { return s === '' ? [] : s.split(':'); }
    need(t.indexOf('/') < 0, ALONE);
    need(t.indexOf(':') >= 0, (/^\d[\d.]*\.[\d.]*$/.test(t) ? 'That has the form of an address of version 4. This one is of version 6. It' : 'An address of version 6') + ' is made of groups with : between them.');
    need(t.indexOf(':::') < 0, 'Three : in a row say nothing. Two of them, ::, stand for a run of groups that are zero.');
    need(halves.length < 3, 'An address may have :: only once. With two of them, nobody could tell how many groups each one stands for.');
    last = /^(.*:)(\d[\d.]*\.[\d.]*)$/.exec(t);                      // the last 32 bits may be written as an address of version 4
    if (last) { last = [last[1], N.read4(last[2])]; halves = (last[0] + (last[1][0] * 256 + last[1][1]).toString(16) + ':' + (last[1][2] * 256 + last[1][3]).toString(16)).split('::'); }
    halves = halves.map(groups); both = halves[0].concat(halves[1] || []); n = both.length;
    need(!has(both, ''), 'A single : stands between two groups, so it is never the first sign or the last one.');
    both.forEach(function (x) {
      var odd = /[^0-9a-f]/.exec(x);
      need(!odd, 'The digits of a group are 0 to 9 and a to f, and "' + (odd || '') + '" is not one of them.');
      need(x.length <= 4, 'A group has four digits at most, and "' + x + '" has ' + howMany(x.length) + '.');
    });
    if (halves.length < 2) need(n === 8, 'An address of version 6 has eight groups. Yours has ' + howMany(n) + (n < 8 ? ', and no :: to stand for the others.' : '.'));
    else need(n < 8, 'An address of version 6 has eight groups. Yours has ' + howMany(n) + ', and :: stands for one more at least.');
    while (halves.length > 1 && halves[0].length + halves[1].length < 8) halves[0].push('0');
    return halves[0].concat(halves[1] || []).map(function (x) { return parseInt(x, 16); });
  };
  N.full6 = function (g) { return g.map(function (x) { return ('000' + x.toString(16)).slice(-4); }).join(':'); };
  N.short6 = function (g) {                           // the form that everybody writes (RFC 5952): :: for the longest run of zeros, the first of two that are as long
    var at = -1, size = 1, i, j, t = g.map(function (x) { return x.toString(16); });
    for (i = 0; i < 8; i = j + 1) {
      for (j = i; j < 8 && g[j] === 0; j += 1);
      if (j - i > size) { at = i; size = j - i; }
    }
    return at < 0 ? t.join(':') : t.slice(0, at).join(':') + '::' + t.slice(at + size).join(':');
  };
  N.net4 = function (s) {                             // a network such as 192.0.2.64/26: its first and its last address, as numbers
    var m = /^([\d.]+)\/(\d{1,2})$/.exec(String(s)), size, first;
    need(m && +m[2] <= 32, '"' + s + '" is not a network of version 4');
    size = Math.pow(2, 32 - m[2]); first = asOne(N.read4(m[1]));
    need(first % size === 0, '"' + s + '" has a 1 behind its prefix, so it is not the name of a network');
    return [first, first + size - 1];
  };
  // what somebody typed, in one form when it can be read: so the answers and the traps of a blank are kept
  N.typed = function (f, raw) {
    try { return f.v6 ? (f.v6 === 'full' ? N.full6 : N.short6)(N.read6(raw)) : N.read4(raw).join('.'); } catch (e) { return bare(raw); }
  };
  // a typed address against the blank that asks for it: { ok, hint }
  N.judgeTyped = function (f, raw) {
    var x, v, home, why, trap, t = f.t || [];
    function no(say) { return { ok: false, hint: say || null }; }
    try { x = f.v6 ? N.read6(raw) : N.read4(raw); } catch (e) { return no(e.message); }
    trap = t.filter(function (o) { return o.v.indexOf('/') < 0 && N.typed(f, o.v) === N.typed(f, raw); })[0];
    if (f.v6) {
      if (N.short6(x) !== N.short6(N.read6(f.a[0]))) return no(trap ? trap.say : f.v6 === 'full' ? 'That is another address. Give each group four digits, with zeros in front, and write out every group that :: stands for.' : 'Written out in full, yours is `' + N.full6(x) + '`. Check it group by group.');
      if (f.v6 === 'short' && bare(raw).length > N.short6(x).length) return no('That is the right address, and there is a shorter way to write it.');
      if (f.v6 === 'full' && bare(raw) !== N.full6(x)) return no('That is the right address. Written out in full, it has eight groups of four digits.');
      return { ok: true, hint: null };
    }
    v = asOne(x);
    if (f.v4 === true) return v === asOne(N.read4(f.a[0])) ? { ok: true, hint: null } : no(trap && trap.say);
    home = [].concat(f.v4['in']).map(N.net4).filter(function (r) { return v >= r[0] && v <= r[1]; })[0];
    if (home) {
      why = f.v4.host && v === home[0] ? 'The first address of a network is the name of the network itself, so no device may have it.'
        : f.v4.host && v === home[1] ? 'The last address of a network reaches every device in it at once, so no single device may have it.'
          : has(f.v4.not || [], dots(v)) ? 'Another device has that address already.' : '';
      return why ? no(trap ? trap.say : why) : { ok: true, hint: null };
    }
    trap = trap || t.filter(function (o) { return o.v.indexOf('/') >= 0 && N.net4(o.v)[0] <= v && v <= N.net4(o.v)[1]; })[0];
    return no(trap ? trap.say : [].concat(f.v4['in']).length > 1 ? 'That address is in none of the networks that are right here.' : 'That address is outside the network. Compare its bits with those of the network, as far as the prefix goes.');
  };
  // for the checks: which addresses a blank takes, as runs from one to another, and an address that brings up the hint of a trap
  N.runs4 = function (f) {
    if (f.v4 === true) return [[f.a[0], f.a[0]]];
    return [].concat(f.v4['in']).map(N.net4).map(function (r) { return f.v4.host ? [dots(r[0] + 1), dots(r[1] - 1)] : r.map(dots); });
  };
  N.caught = function (f, trap) {
    if (trap.v.indexOf('/') < 0) return N.judgeTyped(f, trap.v).hint === trap.say ? trap.v : null;
    var r = N.net4(trap.v), tries = r.slice();
    [].concat(f.v4['in'], f.t.map(function (o) { return o.v; }).filter(function (v) { return v.indexOf('/') >= 0; })).forEach(function (s) { var q = N.net4(s); tries.push(q[0] - 1, q[1] + 1); });
    return tries.filter(function (v) { return v >= r[0] && v <= r[1]; }).map(dots).filter(function (v) { return N.judgeTyped(f, v).hint === trap.say; })[0] || null;
  };

  // ---------- letterboxes that somebody chooses ----------
  // the boxes that a typed line names, each once and in their order. It throws an Error whose words are the hint
  N.chosen = function (it, raw) {
    var q = nestPlan(it), last = q.first + it.n - 1, out = [], v;
    String(or(raw, '')).toLowerCase().replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\[\](){}"'\u2018\u2019\u201c\u201d]/g, ' ').replace(/(\d)\s*(?:to|-|\.{2,}|\u2026)\s*(?=\d)/g, '$1~').split(/[\s,;]+/).forEach(function (x) {
      var m = /^(\d{1,4})(?:~(\d{1,4}))?$/.exec(x), ends;
      if (!x || x === 'and') return;
      need(m, 'Type the numbers of the boxes, such as ' + andList([2, 5, 11].map(function (k) { return String(q.first + k); })) + ', or a run such as ' + N.sample(it) + '.');
      ends = [+m[1], +or(m[2], m[1])].sort(function (a, b) { return a - b; });
      ends.forEach(function (w) { need(w >= q.first && w <= last, 'There is no box ' + w + '. The boxes go from ' + q.first + ' to ' + last + '.'); });
      for (v = ends[0]; v <= ends[1]; v += 1) if (!has(out, v)) out.push(v);
    });
    return out.sort(function (a, b) { return a - b; });
  };
  N.sample = function (it) { var at = nestPlan(it).first; return (at + 2) + ' to ' + (at + 5); };     // never a part whose size is a power of two at its place
  N.spoken = spoken;
  // the chosen boxes against the right ones: { ok, hint }. A hint says how many are wrong, and never which
  N.judgeChosen = function (f, raw) {
    var v, right = f.a.map(Number), over, lost, trap;
    try { v = N.chosen(f.nest, raw); need(v.length, 'Choose at least one box.'); } catch (e) { return { ok: false, hint: e.message }; }
    over = v.filter(function (x) { return !has(right, x); }).length; lost = right.some(function (x) { return !has(v, x); });
    if (!over && !lost) return { ok: true, hint: null };
    trap = (f.t || []).filter(function (t) { return t.v.length === v.length && t.v.every(function (x) { return has(v, +x); }); })[0];
    return { ok: false, hint: trap ? trap.say : !over ? (v.length > 1 ? 'All the boxes that you chose belong here.' : 'The box that you chose belongs here.') + ' Something is still missing.'
      : over === v.length ? (over > 1 ? 'None of the boxes that you chose belongs here.' : 'The box that you chose does not belong here.') : over + ' of the ' + v.length + ' boxes that you chose ' + (over > 1 ? 'do' : 'does') + ' not belong here' + (lost ? ', and something is missing.' : '. The others are right, and none is missing.') };
  };
  // The nest over the line to type in. input: that line, whose own listeners keep what was typed. closed: the answer is out, so each
  // box that was left out gets a tick, and each one too many a cross
  N.boxes = function (blank, input, watch, closed) {
    var it = blank.nest, q = nestPlan(it), last = q.first + it.n - 1, P = pen(it), svg = P.svg, cells = {}, now = [], at = q.first, before = null, mine = false, right = blank.a.map(Number), frame = h('div', 'fcpic'), all = h('div', 'fc1 nbox', frame), say, ring, v;
    function count() { return now.length ? now.length + (now.length > 1 ? ' boxes chosen' : ' box chosen') : 'no box chosen'; }
    function paint() {
      keys(cells).forEach(function (k) { var on = has(now, +k); cells[k].setAttribute('class', 'n-pick' + (on ? ' on' : '')); if (!closed) cells[k].setAttribute('aria-checked', String(on)); });
      if (say) say.textContent = count();
    }
    function read() { try { now = N.chosen(it, input.value); } catch (e) { return; } paint(); }        // half a number on the way to a whole one: the boxes wait
    function tell(list) {
      now = list.slice().sort(function (a, b) { return a - b; }); paint(); mine = true;
      input.value = spoken(now, true); input.dispatchEvent(new root.Event('input', { bubbles: true })); mine = false;
    }
    function between(a, b) { var out = now.slice(), k; for (k = Math.min(a, b); k <= Math.max(a, b); k += 1) if (!has(out, k)) out.push(k); return out; }
    function go(to) { if (to < q.first || to > last) return; cells[at].setAttribute('tabindex', '-1'); at = to; cells[at].setAttribute('tabindex', '0'); }
    function turn(k, run) { go(k); tell(run && before !== null ? between(before, k) : has(now, k) ? now.filter(function (x) { return x !== k; }) : now.concat(k)); before = k; }
    function button(words, act) { var b = h('button', 'btn ghost small', words); b.type = 'button'; b.addEventListener('click', act); return b; }
    P.rect('n-wall', 0.15, 0.15, q.w - 0.3, q.h - 0.3, 0.7);
    for (v = q.first; v <= last; v += 1) {
      P.to = null; P.to = cells[v] = P.put('g', 'n-pick', closed ? {} : { role: 'checkbox', 'aria-checked': 'false', 'aria-label': 'box ' + v, 'data-box': String(v), tabindex: v === at ? '0' : '-1' });
      P.rect('n-hit', q.at(v)[0], q.at(v)[1], q.bw, q.bh); letterbox(P, it, q, v, '');
    }
    P.to = null; thickEdges(P, it, q);
    if (!closed) {                                    // the ring round the box that the keys stand on: over everything, so that no neighbour covers it
      ring = P.to = P.put('g', 'n-focus', { 'aria-hidden': 'true' });
      P.rect('n-gap', 0, 0, q.bw, q.bh, 0.7); P.rect('n-line', 0, 0, q.bw, q.bh, 0.7); P.to = null;
      svg.addEventListener('focusin', function () { var p = q.at(at); ring.setAttribute('transform', 'translate(' + f(p[0]) + ' ' + f(p[1]) + ')'); ring.setAttribute('class', 'n-focus' + (cells[at].matches(':focus-visible') ? ' here' : '')); });
      svg.addEventListener('focusout', function () { ring.setAttribute('class', 'n-focus'); });
    }
    try { now = N.chosen(it, input.value); } catch (e) { now = []; }
    if (closed) {
      right.concat(now).forEach(function (x) {
        var p = q.at(x), r = p[0] + q.bw - 2.8, y = p[1] + 3.75;
        if (!has(now, x)) { P.rect('n-miss', p[0] + 0.55, p[1] + 0.55, q.bw - 1.1, q.bh - 1.1, 0.35); P.path('n-yes', ['M', r, y + 0.1, 'L', r + 0.5, y + 0.8, 'L', r + 1.4, y - 0.8]); }
        if (!has(right, x)) P.path('n-no', ['M', r, y - 0.7, 'L', r + 1.4, y + 0.7, 'M', r, y + 0.7, 'L', r + 1.4, y - 0.7]);
      });
      svg.setAttribute('aria-label', N.label(it) + '. ' + (now.length ? 'You chose ' + spoken(now) : 'You chose no box') + '. Right: ' + spoken(right) + '.');
      v = [right.some(function (x) { return !has(now, x); }) ? 'A tick: this box belongs here too.' : '', now.some(function (x) { return !has(right, x); }) ? 'A cross: this box does not belong here.' : ''].filter(Boolean).join(' ');
      if (now.length && v) all.appendChild(h('p', 'nbkey', v));
    } else {
      svg.setAttribute('role', 'group');
      svg.setAttribute('aria-label', N.label(it) + ', to choose from. The arrow keys move, and the space bar chooses.');
      svg.addEventListener('click', function (e) { var g = e.target.closest('[data-box]'); if (g) { turn(+g.getAttribute('data-box'), e.shiftKey); cells[at].focus(); } });
      svg.addEventListener('keydown', function (e) {
        var step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: q.high, ArrowLeft: -q.high, Home: q.first - at, End: last - at }[e.key];
        if (e.ctrlKey || e.altKey || e.metaKey || (step == null && e.key !== ' ')) return;
        e.preventDefault();
        if (step == null) turn(at, e.shiftKey); else { go(at + step); cells[at].focus(); }
      });
      say = h('span', 'nbsay'); say.setAttribute('role', 'status');
      all.appendChild(h('p', 'fcslide', 'Slide the boxes sideways to see the rest of them.'));
      all.appendChild(h('div', 'nbbar', [button('Fill in between', function () { if (now.length > 1) tell(between(now[0], now[now.length - 1])); }), button('Clear', function () { before = null; tell([]); }), say]));
      input.addEventListener('input', function () { if (!mine) { before = null; read(); } });
    }
    paint();
    frame.appendChild(P.done());
    if (!closed) svg.style.minWidth = Math.ceil((q.w + 2 * EDGE) * Math.max(FLOOR, 24.2 / q.bh)) + 'px';    // a box to tap is never less than 24 px high
    if (watch) watch(frame);
    return all;
  };

  if (node) module.exports = N; else root.SSBD_NETWORK = N;
})(typeof window !== 'undefined' ? window : this);
