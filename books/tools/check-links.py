"""Follows every link of the booklets and the samples, on paper and on the site.
    python3 books/tools/check-links.py
  in each PDF       a bookmark and a line of the cover for every flat and for the block party, on the page where it starts;
                    a door code on that page that opens the flat's own address on the site; no other address on the web
  on the site       index.json and the data of each flat name the file, the number of pages and the first and last page
  on both           the date at the foot of the pages, on the cover and beside the link is the one in booklets/editions.json
Needs pypdf."""
import json
import pathlib
import re
import sys

from pypdf import PdfReader

books = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://computing.sg/ibcs/books/'
MONTHS = 'January February March April May June July August September October November December'.split()
index = json.loads((books / 'site/data/index.json').read_text(encoding='utf-8'))
dates = json.loads((books / 'booklets/editions.json').read_text(encoding='utf-8'))['editions']
flats = {f[0]: f for f in index['flats']}
html = (books / 'index.html').read_text(encoding='utf-8')
faults = []


def fault(*words):
    faults.append(' '.join(map(str, words)))


def squeeze(text):
    """Text as a PDF gives it back, without its spaces: typeset words may come out with other gaps."""
    return re.sub(r'\s+', '', text)


def bookmarks(r):
    out = []

    def walk(items, depth):
        for it in items:
            if isinstance(it, list):
                walk(it, depth + 1)
            else:
                out.append((depth, it.title, r.get_destination_page_number(it) + 1))
    walk(r.outline, 0)
    return out


def links(r):
    """For each page, the addresses on the web and the pages of the same PDF that its links open."""
    out = []
    for n, p in enumerate(r.pages, 1):
        for a in p.get('/Annots') or []:
            a = a.get_object()
            act = a.get('/A') or {}
            uri, dest = act.get('/URI'), a.get('/Dest') or act.get('/D')
            if uri is not None:
                out.append((n, str(uri), None))
            elif dest is not None:
                out.append((n, None, r.get_page_number(dest[0].get_object()) + 1))
            else:
                fault('a link on page', n, 'opens nothing')
    return out


def check(name, file, floor=None, only=None):
    r = PdfReader(str(books / file))
    count, marks, all_links = len(r.pages), bookmarks(r), links(r)
    y, m, d = map(int, dates[name].split('-'))
    date = f'{d} {MONTHS[m - 1]} {y}'
    text = [squeeze(p.extract_text()) for p in r.pages]
    # the date: on page 1, and at the foot of every page that has a foot
    if squeeze(date) not in text[0]:
        fault(file, 'page 1 does not say', date)
    feet = [re.findall(r'SameSameButDifferent·[^·]+·[^·]+·(\d{1,2}(?:' + '|'.join(MONTHS) + r')20\d\d)', p) for p in text]
    bare = [n for n, f in enumerate(feet[1:], 2) if f != [squeeze(date)]]
    if bare:
        fault(file, 'pages', bare, 'do not have', date, 'at their foot')
    listed = re.search(r'<a href="' + re.escape(file) + r'">[^<]*</a>: ([^.]*)\.', html)
    if listed and listed[1] != f'{count} pages, {date}':
        fault('index.html says', f'"{listed[1]}"', 'of', file, 'and it has', f'{count} pages, {date}')
    if not listed and index.get('booklets', {}).get(floor):
        fault('index.html does not list', file, 'though its floor is open')
    # what starts where: (code, words of its bookmark)
    starts = {}
    want = only if only else [c for c in flats if c.startswith(floor + '.')]
    for code in want:
        f = flats[code]
        label = f"#{f[1].split('-')[1][:2]}-{f[1].split('-')[1][2:]} {f[2]}"
        at = [p for depth, t, p in marks if depth == 0 and t == label]
        if len(at) != 1:
            fault(file, 'has', len(at), 'bookmarks', f'"{label}"')
            continue
        starts[code] = at[0]
    if floor:
        at = [p for depth, t, p in marks if depth == 0 and t.startswith('Block party')]
        if len(at) != 1:
            fault(file, 'has', len(at), 'bookmarks for its block party')
        else:
            starts[floor] = at[0]
    # the door code of each flat opens its own page on the site, and stands on the flat's first page (a party's on its last)
    for n, uri, _ in all_links:
        if uri is None:
            continue
        code = uri[len(SITE) + 3:] if uri.startswith(SITE + '?u=') else None
        if uri == SITE:
            continue
        if code not in starts:
            fault(file, 'page', n, 'opens', uri)
        elif not starts[code] <= n <= starts[code] + (1 if code == floor else 0):
            fault(file, 'page', n, 'opens', uri, 'but that starts on page', starts[code])
    opened = {uri[len(SITE) + 3:] for _, uri, _ in all_links if uri and uri.startswith(SITE + '?u=')}
    for code in starts:
        if code not in opened:
            fault(file, 'has no link to', SITE + '?u=' + code)
    # the contents on the cover: each line opens the page whose number stands at its end
    if floor:
        inside = [to for n, _, to in all_links if n == 1 and to]
        for code, p in starts.items():
            if p not in inside:
                fault(file, 'the cover has no link to page', p, 'for', code)
        keys = [p for depth, t, p in marks if t == 'For teachers: key plans']
        if set(inside) != set(starts.values()) | set(keys):
            fault(file, 'the cover opens pages', sorted(set(inside)), 'and the bookmarks', sorted(set(starts.values()) | set(keys)))
    # the site's data
    for code, p in starts.items():
        door = flats[code][1] if code in flats else None
        data = books / 'site/data' / ((door or code.replace('.', '-').replace('-', '-0', 1)).lower() + '.json')
        if not data.exists():
            continue
        item = json.loads(data.read_text(encoding='utf-8'))
        b = index.get('booklets', {}).get('.'.join(code.split('.')[:2]))
        if not b or b['file'] != file:
            continue
        if item['at'][0] != p:
            fault(data.name, 'says that', code, 'starts on page', item['at'][0], 'and the booklet has it on page', p)
        if b['pages'] != count or b['date'] != dates[name]:
            fault('index.json says', b, 'and the booklet has', count, 'pages of', dates[name])
    print(f'{file}: {count} pages of {date}, {len(marks)} bookmarks, {len(all_links)} links')
    return starts


for name in dates:
    m = re.fullmatch(r'blk-([ab]\d)-floor-0(\d)', name)
    if m and not (books / f'booklets/same-same-but-different-{name}.pdf').exists():
        # a booklet whose pages are written and which is not out yet: then the site must not name it
        if f'{name}.pdf' in html or f'{m[1].upper()}.{m[2]}' in index['booklets'] and index['booklets'][f'{m[1].upper()}.{m[2]}']['file'].startswith('booklets/'):
            fault(name, 'is listed on the site, and there is no such file')
        else:
            print(f'{name}: written, and not out yet')
    elif m:
        check(name, f'booklets/same-same-but-different-{name}.pdf', floor=f'{m[1].upper()}.{m[2]}')
    else:
        check(name, f'sample/same-same-but-different-{name}.pdf', only={'sample-pages': ['B2.4.2'], 'sample-flat-a1-0304': ['A1.3.4']}[name])
if faults:
    sys.exit('\n'.join(['FAULTS'] + faults))
print('Every bookmark, door code, line of a cover and date agrees with the site.')
