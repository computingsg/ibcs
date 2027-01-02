// Hash tables for the pages: a row of slots with their numbers, drawn from data. Nothing here knows a right answer: the
// data comes from the script that writes the numbers of a flat, which runs the printed `put` (code/make_b4_0106_data.py).
//
//   #import "../slots.typ": slots                            by name: typeset/lists.typ has another `slots`, for arrays
//   #slots(D.worked.probing)                                 the data: one dictionary for one table
//   #slots((keys: ((), (26, 34), (19,)), kind: "chain"))     or written out: one list of keys for each slot, from slot 0 on
//
// The dictionary. Only `keys` is needed.
//   keys     one list for each slot, from slot 0 on. An empty list is an empty slot: it has a grey ground and nothing in it
//   kind     "probe"     one key at most in a slot, as in linear probing. This is what you get without `kind`
//            "chain"     the keys of a slot under each other, the first on top, each in a box of its own, with an arrow to the next
//   new      (34,)       keys that have just come in: a thick edge and a tint
//   under    ("2": "taken", "4": "free")      a word under a slot. Between the words of two slots side by side stands an arrow
//   ask      "all" or (2, 3)                  slots for the learner to fill in: white, with a line to write on. What `keys` has for
//            them is not drawn. Ask for all slots of a table that the learner fills in, or the page tells which stay empty
//   mark     ("3": "a")                       a letter at the shoulder of a slot
//   rows     2           how many keys there is room for under each other in a chain (as many as the longest list, if it is left out)
//   w        9.6         the width of a slot in mm
//   first    0           the number of the first slot that is drawn, for a part of a long table
// Options of the call: `h: 7` the height of a slot of the kind "probe" in mm, `size: 9.6pt` of the keys, `caption: [ ]` a line under it.
//
// Sizes in mm. Width = w x slots, so 76.8 for 8 slots, 105.6 for 11 and 153.6 for 16. Height = 3.6 for the numbers + the slot,
// + 3.8 for words under it. A slot of the kind "probe" is 7 high, so the table 10.6. One of the kind "chain" is 6.4 x rows + 0.4:
// 6.8 for one key, 13.2 for two, 19.6 for three.
//
// Everything can be read in black and white: an empty slot is grey and has no key, a new key has a thick edge.
#import "theme.typ": *

#let sl-key(key, w, h, size, new: false, c: none, boxed: true) = box(width: w, height: h, radius: 0.9mm, fill: if new { c.tint } else if boxed { white } else { none },
  stroke: if new { 1.9pt + c.deep } else if boxed { 0.8pt + ink } else { none },
  align(center + horizon, text(font: "Fira Sans", stretch: 75%, weight: 700, size: size, str(key))))

#let slots(d, h: 7, size: 9.6pt, caption: none) = context {
  let c = blocks.at(blk.get())
  let get(name, usual) = d.at(name, default: usual)
  let n = d.keys.len()
  let chain = get("kind", "probe") == "chain"
  let (w, first, ask, new) = (get("w", 9.6), get("first", 0), get("ask", ()), get("new", ()))
  let under = get("under", (:))
  let mark = get("mark", (:))
  let asked(i) = ask == "all" or ask.contains(i + first)
  assert(chain or d.keys.all(list => list.len() < 2), message: "with linear probing a slot holds one key at most: " + repr(d.keys))
  let all-keys = d.keys.flatten()
  for key in new { assert(all-keys.contains(key), message: "no key " + str(key) + " in this table") }
  for at in under.keys() + mark.keys() { assert(int(at) >= first and int(at) < first + n, message: "no slot " + at + " in this table") }
  let (top, pad, box-h, air) = (3.6, 1, 4.8, 1.6)
  let rows = calc.max(get("rows", 1), 1, ..d.keys.map(list => list.len()))
  let tall = if chain { 2 * pad + rows * box-h + (rows - 1) * air } else { h }
  let foot = if under.len() > 0 { 3.8 } else { 0 }
  let at(x, y, body) = place(std.top + std.left, dx: x * 1mm, dy: y * 1mm, body)
  let pen = (paint: concrete, thickness: 0.5pt, dash: (0.6pt, 2.2pt))
  let picture = box(width: n * w * 1mm, height: (top + tall + foot) * 1mm, {
    for (i, list) in d.keys.enumerate() {
      let x = i * w
      at(x, 0, box(width: w * 1mm, height: (top - 0.5) * 1mm, align(center + horizon, text(font: "Fira Mono", size: 6.8pt, fill: soft-ink, str(i + first)))))
      let blank = asked(i)
      at(x, top, rect(width: w * 1mm, height: tall * 1mm, inset: 0pt, stroke: 0.9pt + ink, fill: if blank or list.len() > 0 { white } else { wall }))
      if blank {
        for r in range(if chain { rows } else { 1 }) { at(x + 1.2, top + if chain { pad + (r + 1) * box-h + r * air - 0.5 } else { tall - 1.3 }, line(length: (w - 2.4) * 1mm, stroke: pen)) }
      } else if chain {
        for (r, key) in list.enumerate() {
          let y = top + pad + r * (box-h + air)
          at(x + 1.1, y, sl-key(key, (w - 2.2) * 1mm, box-h * 1mm, size - 0.6pt, new: new.contains(key), c: c))
          if r > 0 {
            at(x + w / 2, y - air, line(length: (air - 0.5) * 1mm, angle: 90deg, stroke: 0.9pt + ink))
            at(x + w / 2 - 0.75, y - 1.15, polygon(fill: ink, (0mm, 0mm), (1.5mm, 0mm), (0.75mm, 1.1mm)))
          }
        }
      } else {
        for key in list { at(x + if new.contains(key) { 0.35 } else { 0 }, top + if new.contains(key) { 0.35 } else { 0 }, sl-key(key, (w - if new.contains(key) { 0.7 } else { 0 }) * 1mm, (tall - if new.contains(key) { 0.7 } else { 0 }) * 1mm, size, new: new.contains(key), c: c, boxed: false)) }
      }
      let word = under.at(str(i + first), default: none)
      if word != none {
        let said = text(font: "Fira Sans", stretch: 75%, weight: 600, size: 7.8pt, word)
        at(x, top + tall + 0.5, box(width: w * 1mm, height: 3.3mm, align(center + horizon, said)))
        // the way from one try to the next
        if str(i + first + 1) in under {
          let half = measure(said).width / 2 / 1mm
          let next = measure(text(font: "Fira Sans", stretch: 75%, weight: 600, size: 7.8pt, under.at(str(i + first + 1)))).width / 2 / 1mm
          let (from, to) = (x + w / 2 + half + 0.5, x + 1.5 * w - next - 0.5)
          if to - from > 1.2 {
            at(from, top + tall + 2.25, line(length: (to - from - 0.9) * 1mm, stroke: 0.8pt + soft-ink))
            at(to - 1.1, top + tall + 1.6, polygon(fill: soft-ink, (0mm, 0mm), (1.1mm, 0.65mm), (0mm, 1.3mm)))
          }
        }
      }
    }
    // the letters last, over the edges of the slots beside them
    for i in range(n) {
      let x = i * w
      let letter = mark.at(str(i + first), default: none)
      if letter != none {
        at(x + w - 2.7, top - 2.4, box(width: 3.6mm, height: 3.6mm, radius: 50%, fill: white, stroke: 0.9pt + c.deep, align(center + horizon, text(font: "Fira Sans", weight: 700, size: 6.8pt, fill: c.deep, letter))))
      }
    }
  })
  if caption == none { picture } else { stack(dir: ttb, spacing: 1.6mm, picture, box(width: n * w * 1mm, text(size: 8.6pt, fill: soft-ink, caption))) }
}
