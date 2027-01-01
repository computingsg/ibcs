// What typeset/network.typ makes of the pictures in tools/network-samples.json: the size of each in mm, and the flaws that it
// finds in the planted faults. tools/check-site.js compares both with site/network.js, so that a page and its marking
// draw one picture. After a change in typeset/network.typ or in the samples, write the file again, from books/:
//   typst eval --root . --font-path typeset/fonts/ttf --ignore-system-fonts 'query(<sizes>).first().value' --in tools/network-sizes.typ > tools/network-sizes.json
#import "/typeset/network.typ": net-item-flaws, net-item-size
#let D = json("/tools/network-samples.json")
#let of(all, f) = all.pairs().map(((k, it)) => (k, f(it))).to-dict()
#metadata((sizes: of(D.samples, net-item-size), flaws: of(D.faults, net-item-flaws), sound: D.samples.values().map(it => net-item-flaws(it).len()).sum())) <sizes>
