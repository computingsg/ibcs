#!/usr/bin/env python3
# Makes the web fonts of the workbook's pages on the site, books/site/fonts/*.woff2, from the fonts that
# the books are set in (books/typeset/fonts/ttf, which tools/get-fonts.sh downloads).
# Each file keeps Latin letters, digits, punctuation and the signs that the pages use, and nothing else.
#   pip install fonttools brotli
#   python3 books/tools/make-web-fonts.py
# All three families are under the SIL Open Font License 1.1: see books/site/fonts/LICENSE.txt.
import pathlib
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

books = pathlib.Path(__file__).resolve().parent.parent
src = books / 'typeset/fonts/ttf'
out = books / 'site/fonts'
out.mkdir(parents=True, exist_ok=True)

# Basic Latin, Latin-1, quotes, dots, superscripts and subscripts, arrows, and the signs of arithmetic
KEEP = ('U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2018-201A,U+201C-201E,U+2022,U+2026,U+2032-2033,U+2039-203A,'
        'U+2070,U+2074-2079,U+207F,U+2080-2089,U+2190-2193,U+2212,U+221A,U+2248,U+2260,U+2264-2265')
FILES = [  # (source, web file, layout features to keep)
    ('FiraSans-Regular.ttf', 'fira-sans-400.woff2', 'kern,liga,tnum'),
    ('FiraSans-Bold.ttf', 'fira-sans-700.woff2', 'kern,liga,tnum'),
    ('FiraSansCondensed-Bold.ttf', 'fira-sans-condensed-700.woff2', 'kern,tnum'),
    ('FiraSansExtraCondensed-ExtraBold.ttf', 'fira-sans-extra-condensed-800.woff2', 'kern,tnum'),
    ('FiraMono-Regular.ttf', 'fira-mono-400.woff2', 'zero'),  # zero: a zero with a stroke, for a page where the letter O and the zero meet
    ('ShantellSans-Variable.ttf', 'shantell-sans-500.woff2', 'kern'),
]


def make(source, name, features):
    font = TTFont(src / source)
    if 'fvar' in font:  # the handwriting font has four axes: fix them, so that the file is one plain weight
        font = instancer.instantiateVariableFont(font, {'wght': 500, 'INFM': 0, 'BNCE': 0, 'SPAC': 0})
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = [f for f in features.split(',') if f]
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]  # keep the names and the licence
    options.notdef_outline = True
    options.hinting = False
    options.desubroutinize = True
    s = subset.Subsetter(options)
    s.populate(unicodes=subset.parse_unicodes(KEEP))
    s.subset(font)
    font.flavor = 'woff2'
    font.save(out / name)
    return (out / name).stat().st_size, len(font.getGlyphOrder())


total = 0
for source, name, features in FILES:
    size, glyphs = make(source, name, features)
    total += size
    print(f'{name}: {size:,} bytes, {glyphs} glyphs')
licence = '\n\n'.join(f'===== {family} =====\n\n' + (src / f).read_text(encoding='utf-8').strip()
                      for family, f in [('Fira Sans, Fira Sans Condensed, Fira Sans Extra Condensed', 'OFL-FiraSans.txt'), ('Fira Mono', 'OFL-FiraMono.txt'), ('Shantell Sans', 'OFL-ShantellSans.txt')])
(out / 'LICENSE.txt').write_text('The fonts in this folder are subsets of the fonts below, made by books/tools/make-web-fonts.py.\n'
                                 'Each is under the SIL Open Font License 1.1.\n'
                                 'The two files ssbd-signs-400.woff2 and ssbd-signs-700.woff2 are no subsets. They hold three signs for sets, drawn for this\n'
                                 'workbook by books/tools/make-signs.py, and are shared like its pages, under CC BY-NC-SA 4.0.\n\n' + licence + '\n', encoding='utf-8')
print(f'{len(FILES)} files, {total:,} bytes in all, and LICENSE.txt')
