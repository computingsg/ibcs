"""Follows every link of the booklets and of the sample, on paper and on the site.
    python3 books/tools/check-links.py
  in each PDF       a bookmark and a line of the cover for every unit and every problem set that blueprint/places.json puts there,
                    under its address and its title, on the page where it starts; a code to scan that opens its own page
                    on the site; no other address on the web but that of a licence
  on the site       index.json names the file, its number of pages, its units and its problem sets, and the data of each of
                    them names the page where it starts
  on both           the date at the foot of the pages, on the cover and beside the link is the one in booklets/editions.json
Needs pypdf."""
import concurrent.futures
import json
import pathlib
import re
import sys

from pypdf import PdfReader

books = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://computing.sg/ibcs/books/'
# the one address elsewhere: the licence of the six real lines in the problem set A3.2, which asks for this link
LICENCE = {'https://data.gov.sg/open-data-licence': 'A3.2'}
MONTHS = 'January February March April May June July August September October November December'.split()
read = lambda path: json.loads((books / path).read_text(encoding='utf-8'))
index = read('site/data/index.json')
dates = read('booklets/editions.json')['editions']
places = read('blueprint/places.json')
titles = {f['code']: f['title'] for f in read('blueprint/flats.json')['flats']}
plans = {p['code']: p for p in map(read, sorted('blueprint/parties/' + f.name for f in (books / 'blueprint/parties').glob('*.json')))}
# a problem set may be written before its level is out: it is printed when units of its level are on the site
plans = {code: p for code, p in plans.items() if any(u['code'].rsplit('.', 1)[0] == code for u in index['open'])}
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


def contents(name):
    """The PDF of an edition, with the units and the problem sets that stand in it."""
    block = re.fullmatch(r'blk-(\d)-level-(\d)', name)
    if name == 'sample-pages':
        return f'sample/same-same-but-different-{name}.pdf', ['B2.4.2'], []
    if not block and name != 'playground':
        sys.exit(f'booklets/editions.json: {name} is not a name of a booklet')
    here = (lambda p: [p.get('block'), p.get('level')] == [int(block[1]), int(block[2])]) if block else (lambda p: 'playground' in p)
    return f'booklets/same-same-but-different-{name}.pdf', [c for c, p in places['units'].items() if here(p)], [c for c, p in places['problems'].items() if here(p) and c in plans]


def label(code):
    """The words of a bookmark: the address inside the booklet and the title."""
    p, title = places['units'].get(code) or places['problems'][code], titles.get(code) or plans[code]['title']
    if 'playground' in p:
        return f"Problems {title}" if code in plans else f"Playground {p['playground']} {title}"
    return f"#{p['level']:02d}-{p['flat']:02d} {title}"


def check(name):
    """Checks one edition, and gives back the line to print and the faults."""
    faults.clear()
    file, units, sets = contents(name)
    if not (books / file).exists():
        # a booklet whose pages are written and which is not out yet: then the site must not name it
        if file in html or any(b['file'] == file for b in index['booklets'].values()):
            fault(file, 'is listed on the site, and there is no such file')
        return f'{name}: written, and not out yet', list(faults)
    booklet = file.startswith('booklets/')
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
    if not listed:
        fault('index.html does not list', file)
    # what starts where
    starts = {}
    for code in units + sets:
        at = [p for depth, t, p in marks if depth == 0 and t == label(code)]
        if len(at) != 1:
            fault(file, 'has', len(at), 'bookmarks', f'"{label(code)}"')
            continue
        starts[code] = at[0]
    # the code of each unit opens its own page on the site, and stands on the unit's first page (a set's on its second)
    for n, uri, _ in all_links:
        if uri is None:
            continue
        code = uri[len(SITE) + 3:] if uri.startswith(SITE + '?u=') else None
        if uri == SITE or starts.get(LICENCE.get(uri)) == n:
            continue
        if code not in starts:
            fault(file, 'page', n, 'opens', uri)
        elif not starts[code] <= n <= starts[code] + (1 if code in sets else 0):
            fault(file, 'page', n, 'opens', uri, 'but that starts on page', starts[code])
    opened = {uri[len(SITE) + 3:] for _, uri, _ in all_links if uri and uri.startswith(SITE + '?u=')}
    for code in starts:
        if code not in opened:
            fault(file, 'has no link to', SITE + '?u=' + code)
    # the contents on the cover: each line opens the page whose number stands at its end
    if booklet:
        inside = [to for n, _, to in all_links if n == 1 and to]
        for code, p in starts.items():
            if p not in inside:
                fault(file, 'the cover has no link to page', p, 'for', code)
        keys = [p for depth, t, p in marks if t == 'For teachers: key plans']
        if set(inside) != set(starts.values()) | set(keys):
            fault(file, 'the cover opens pages', sorted(set(inside)), 'and the bookmarks', sorted(set(starts.values()) | set(keys)))
    # the site's data
    entry = next((b for b in index['booklets'].values() if b['file'] == file), None)
    if booklet and not entry:
        fault('index.json does not list', file)
    if entry:
        sections = list(dict.fromkeys(c.rsplit('.', 1)[0] for c in units))
        if [entry['pages'], entry['date'], entry['units'], entry['problems']] != [count, dates[name], sections, sets]:
            fault('index.json says', entry, 'and the booklet has', count, 'pages of', dates[name], 'with the units of', sections, 'and the problem sets', sets)
        for code, p in starts.items():
            parts = code.split('.')
            data = books / 'site/data' / (parts[0].lower() + '-' + ''.join(x.zfill(2) for x in parts[1:]) + '.json')
            if data.exists() and json.loads(data.read_text(encoding='utf-8'))['at'][0] != p:
                fault(data.name, 'does not say that', code, 'starts on page', p)
    return f'{file}: {count} pages of {date}, {len(marks)} bookmarks, {len(all_links)} links', list(faults)


if __name__ == '__main__':
    found = []
    with concurrent.futures.ProcessPoolExecutor(4) as four:
        for line, wrong in four.map(check, dates):
            print(line)
            found += wrong
    if found:
        sys.exit('\n'.join(['FAULTS'] + found))
    print('Every bookmark, code, line of a cover and date agrees with the site.')
