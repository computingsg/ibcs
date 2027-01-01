"""After a build: puts back every PDF whose pages did not change, and gives a new date to every PDF whose pages did.
    python3 books/tools/editions.py
Typst writes the time into each PDF, so a build changes every file even when no page has changed. This script compares
each PDF with the committed one, page by page as pictures, and then its links and its bookmarks.
  nothing changed                 the committed file is put back
  links or bookmarks only         the new file stays, with its old date: a printed copy is still up to date
  a page changed, or a new PDF    the PDF gets today's date in booklets/editions.json and is built once more. The date
                                  stands on the cover, at the foot of the pages and beside the link on the site
The dates and the numbers of pages in index.html and in site/data/index.json are brought into line.
Needs typst, pdftoppm (poppler), Pillow and pypdf."""
import concurrent.futures
import datetime
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import zoneinfo

from PIL import Image, ImageChops
from pypdf import PdfReader

books = pathlib.Path(__file__).resolve().parent.parent
repo = books.parent
LIST = books / 'booklets' / 'editions.json'
MONTHS = 'January February March April May June July August September October November December'.split()


def file_of(name):
    """The PDF and the source of an edition. The sample is the only one that is not a booklet."""
    if name == 'sample-pages':
        return f'sample/same-same-but-different-{name}.pdf', 'typeset/sample.typ'
    return f'booklets/same-same-but-different-{name}.pdf', f'typeset/{name}.typ'


def pages(pdf, folder):
    subprocess.run(['pdftoppm', '-r', '100', '-png', str(pdf), str(pathlib.Path(folder) / 'p')], check=True)
    return sorted(pathlib.Path(folder).glob('p-*.png'))


def differ(a, b):
    """The numbers of the pages that differ, or None when the page counts differ."""
    if len(a) != len(b):
        return None
    out = []
    for n, (x, y) in enumerate(zip(a, b), 1):
        ix, iy = Image.open(x).convert('L'), Image.open(y).convert('L')
        if ix.size != iy.size or ImageChops.difference(ix, iy).point(lambda v: 255 if v > 24 else 0).getbbox():
            out.append(n)
    return out


def links(pdf):
    """Every link and every bookmark of a PDF, each with its page."""
    r = PdfReader(str(pdf))
    out = []

    def walk(items, depth):
        for it in items:
            if isinstance(it, list):
                walk(it, depth + 1)
            else:
                out.append((depth, it.title, r.get_destination_page_number(it)))
    walk(r.outline, 0)
    for n, p in enumerate(r.pages):
        for a in p.get('/Annots') or []:
            a = a.get_object()
            out.append((n, str((a.get('/A') or {}).get('/URI')), [round(float(v)) for v in a['/Rect']]))
    return out


def committed(path):
    """The bytes of a file as it was last committed, or None."""
    got = subprocess.run(['git', 'show', 'HEAD:books/' + path], cwd=repo, capture_output=True)
    return got.stdout if got.returncode == 0 else None


def in_words(date):
    y, m, d = map(int, date.split('-'))
    return f'{d} {MONTHS[m - 1]} {y}'


data = json.loads(LIST.read_text(encoding='utf-8'))
dates = data['editions']
before_list = committed('booklets/editions.json')
old_dates = json.loads(before_list)['editions'] if before_list else dict(dates)
today = datetime.datetime.now(zoneinfo.ZoneInfo('Asia/Singapore')).date().isoformat()


def compare(name):
    """What a build did to an edition: 'new', 'same', 'links', or the words that say which pages changed."""
    path, _ = file_of(name)
    was = committed(path)
    if was is None:
        return 'new'
    if was == (books / path).read_bytes():
        return 'untouched'
    with tempfile.TemporaryDirectory() as old, tempfile.TemporaryDirectory() as new:
        file = pathlib.Path(old) / 'before.pdf'
        file.write_bytes(was)
        d = differ(pages(file, old), pages(books / path, new))
        same_links = links(file) == links(books / path)
    if d is None:
        return 'has a different number of pages'
    if d == []:
        return 'same' if same_links else 'links'
    every = len(d) > 12 and len(d) >= len(PdfReader(str(books / path)).pages) - 1
    return 'changed on ' + ('every page' if every else 'page ' + ', '.join(map(str, d)))


def build(name):
    path, source = file_of(name)
    return subprocess.run(['typst', 'compile', '--root', str(books), '--font-path', str(books / 'typeset/fonts/ttf'), '--ignore-system-fonts', str(books / source), str(books / path)]).returncode


for name in dates:
    if not (books / file_of(name)[0]).exists():
        sys.exit(f'{file_of(name)[0]} is not built')
again = []
with concurrent.futures.ThreadPoolExecutor(4) as four:
    for name, what in zip(dates, four.map(compare, dates)):
        path, _ = file_of(name)
        if what == 'same':
            subprocess.run(['git', 'checkout', '--', 'books/' + path], cwd=repo, check=True)
            print(path, 'has the same pages as before: put back')
        elif what == 'links':
            print(path, 'has the same pages as before, with other links or bookmarks')
        elif what == 'new':
            print(path, 'is new')
            if dates[name] != today:
                again.append(name)
        elif what != 'untouched':
            print(path, what)
            if dates[name] <= old_dates.get(name, ''):
                again.append(name)
    for name in again:
        dates[name] = today
    if again:
        LIST.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    for name, failed in zip(again, list(four.map(build, again))):
        if failed:
            sys.exit(file_of(name)[0] + ' did not build')
        print('Built books/' + file_of(name)[0], 'again, with the date of', in_words(today))

# the two places on the site that show the date and the number of pages of a PDF
page = books / 'index.html'
html = page.read_text(encoding='utf-8')
index_file = books / 'site/data/index.json'
index = json.loads(index_file.read_text(encoding='utf-8'))
for name, date in dates.items():
    path, _ = file_of(name)
    count = len(PdfReader(str(books / path)).pages)
    html = re.sub(r'(<a href="' + re.escape(path) + r'">[^<]*</a>: )\d+ pages(, \d+ [A-Z][a-z]+ \d{4})?', lambda m: f'{m[1]}{count} pages, {in_words(date)}', html)
    for b in index.get('booklets', {}).values():
        if b['file'] == path:
            b['date'], b['pages'] = date, count
if html != page.read_text(encoding='utf-8'):
    page.write_text(html, encoding='utf-8')
    print('index.html: the dates and pages of the booklets')
text = json.dumps(index, ensure_ascii=False, indent=1) + '\n'
if text != index_file.read_text(encoding='utf-8'):
    index_file.write_text(text, encoding='utf-8')
    print('site/data/index.json: the dates and pages of the booklets')
