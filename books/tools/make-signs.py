#!/usr/bin/env python3
# Draws the three signs for sets, union (U+222A), intersection (U+2229) and subset or equal (U+2286), as a small font of
# our own, because Fira Sans does not have them. Everything is made of straight lines and quarter circles, in two weights:
#   books/typeset/fonts/ttf/SSBDSigns-Regular.ttf and -Bold.ttf   for the books (not in the repository: build.sh runs this)
#   books/site/fonts/ssbd-signs-400.woff2 and -700.woff2          for the site, the same three signs
#   pip install fonttools brotli
#   python3 books/tools/make-signs.py
# They stand on the line of the text and are as high as a capital letter of Fira Sans (689 of 1,000 units), and their
# strokes are as thick as those of its plus and minus (77 units, in bold 120). Drawn for this workbook and shared like its
# pages, under CC BY-NC-SA 4.0. The dates inside the files are fixed, so the same program always writes the same bytes.
import pathlib

try:
    import brotli  # noqa: F401  (the files for the site need it)
    from fontTools.fontBuilder import FontBuilder
    from fontTools.misc.transform import Transform
    from fontTools.pens.cu2quPen import Cu2QuPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.pens.ttGlyphPen import TTGlyphPen
except ImportError:
    raise SystemExit('The signs for sets need two packages: pip install fonttools brotli')

books = pathlib.Path(__file__).resolve().parent.parent
CAP = 689        # the height of a capital letter
PEN = 77         # the thickness of a stroke: font() sets it for each weight
SIDE = 62        # the white on each side of a sign
K = 0.5522847    # a quarter circle as one curve


def ring(pen, left, right, top, bottom):
    """A U of one stroke: two straight sides and half a circle below. Outside and inside edge in one outline."""
    middle = (left + right) / 2
    outer, inner = (right - left) / 2, (right - left) / 2 - PEN
    y = bottom + outer                                    # where the straight sides end and the half circle starts
    pen.moveTo((left, top))
    pen.lineTo((left + PEN, top))
    pen.lineTo((left + PEN, y))
    pen.curveTo((middle - inner, y - K * inner), (middle - K * inner, y - inner), (middle, y - inner))
    pen.curveTo((middle + K * inner, y - inner), (middle + inner, y - K * inner), (right - PEN, y))
    pen.lineTo((right - PEN, top))
    pen.lineTo((right, top))
    pen.lineTo((right, y))
    pen.curveTo((middle + outer, y - K * outer), (middle + K * outer, y - outer), (middle, y - outer))
    pen.curveTo((middle - K * outer, y - outer), (middle - outer, y - K * outer), (left, y))
    pen.closePath()


def bar(pen, left, right, bottom):
    pen.moveTo((left, bottom))
    pen.lineTo((left, bottom + PEN))
    pen.lineTo((right, bottom + PEN))
    pen.lineTo((right, bottom))
    pen.closePath()


def drawn(draw):
    glyph = TTGlyphPen(None)
    draw(Cu2QuPen(glyph, max_err=0.5, reverse_direction=False))
    return glyph.glyph()


WIDE = 520                                                # how wide the two cups are
union = lambda pen: ring(pen, SIDE, SIDE + WIDE, CAP, 0)
# the same cup, turned upside down
intersection = lambda pen: ring(TransformPen(pen, Transform(-1, 0, 0, -1, 2 * SIDE + WIDE, CAP)), SIDE, SIDE + WIDE, CAP, 0)


def subset(pen):
    """The cup on its side, open to the right, over a bar."""
    low, high = 2 * PEN, CAP                              # one stroke of white between the cup and the bar
    size = high - low
    # the cup (x, y) goes to (y, x): its opening, which was at the top, is then at the right
    on_side = Transform(0, 1, 1, 0, SIDE, low)
    ring(TransformPen(pen, on_side), 0, size, WIDE - 20, 0)
    bar(pen, SIDE, SIDE + WIDE - 20, 0)


SIGNS = [('union', 0x222A, union, 2 * SIDE + WIDE), ('intersection', 0x2229, intersection, 2 * SIDE + WIDE), ('reflexsubset', 0x2286, subset, 2 * SIDE + WIDE - 20)]


def empty(pen):
    bar(pen, SIDE, SIDE + 300, 0)


def font(style, weight, stroke):
    global PEN
    PEN = stroke
    names = ['.notdef', 'space'] + [name for name, *_ in SIGNS]
    made = FontBuilder(1000, isTTF=True)
    made.setupGlyphOrder(names)
    made.setupCharacterMap({0x20: 'space', **{code: name for name, code, *_ in SIGNS}})
    blank = TTGlyphPen(None).glyph()
    made.setupGlyf({'.notdef': drawn(empty), 'space': blank, **{name: drawn(draw) for name, _, draw, _ in SIGNS}})
    widths = {'.notdef': 424, 'space': 265, **{name: wide for name, _, _, wide in SIGNS}}
    made.setupHorizontalMetrics({name: (widths[name], made.font['glyf'][name].xMin if made.font['glyf'][name].numberOfContours else 0) for name in names})
    made.setupHorizontalHeader(ascent=935, descent=-265)  # as in Fira Sans, so a line with a sign is as high as the others
    made.setupNameTable({
        'copyright': 'Drawn for the workbook Same Same But Different, computing.sg', 'familyName': 'SSBD Signs', 'styleName': style,
        'uniqueFontIdentifier': f'SSBD Signs {style} 1.0', 'fullName': f'SSBD Signs {style}', 'version': 'Version 1.0', 'psName': f'SSBDSigns-{style}',
        'licenseDescription': 'CC BY-NC-SA 4.0', 'licenseInfoURL': 'https://creativecommons.org/licenses/by-nc-sa/4.0/'})
    made.setupOS2(sTypoAscender=935, sTypoDescender=-265, sTypoLineGap=0, usWinAscent=935, usWinDescent=265, sCapHeight=CAP, sxHeight=527, usWeightClass=weight, fsSelection=0x20 if weight == 700 else 0x40)
    made.setupPost()
    made.font['head'].macStyle = 1 if weight == 700 else 0
    made.font['head'].created = made.font['head'].modified = 3881865600     # 3 January 2027, in the count of font files
    made.font.recalcTimestamp = False
    return made.font


for style, weight, stroke in (('Regular', 400, 77), ('Bold', 700, 120)):
    ttf, woff = books / f'typeset/fonts/ttf/SSBDSigns-{style}.ttf', books / f'site/fonts/ssbd-signs-{weight}.woff2'
    ttf.parent.mkdir(parents=True, exist_ok=True)
    font(style, weight, stroke).save(ttf)
    web = font(style, weight, stroke)
    web.flavor = 'woff2'
    web.save(woff)
    print(f'{ttf.name}: {ttf.stat().st_size:,} bytes, {woff.name}: {woff.stat().st_size:,} bytes, with the signs', ' '.join(chr(code) for _, code, *_ in SIGNS))
