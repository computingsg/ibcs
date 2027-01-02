"""Reads every booklet and the sample as a printer and a reader get them.
    python3 books/tools/check-booklets.py
  the paper      every page is A4 and stands upright
  the type       every font is in the file, and it is one of the five families that tools/get-fonts.sh fetches or our own
                 signs for sets. Typst's own font may supply the few signs in SIGNS, which Fira does not have, and no other
  the words      the sentence that the work is independent of the IB, in the small print; no IB name in a title; no long dash
  for a reader   the file names its title and its language, and its parts are tagged for a screen reader
Needs pypdf, and pdffonts and pdftotext from Poppler."""
import concurrent.futures
import pathlib
import re
import subprocess
import sys

from pypdf import PdfReader

books = pathlib.Path(__file__).resolve().parent.parent
FAMILIES = ('FiraSans-', 'FiraSansCondensed-', 'FiraSansExtraCondensed-', 'FiraMono-', 'ShantellSans-', 'SSBDSigns-')
SIGNS = '⋮★'
INDEPENDENT = 'This work has been developed independently from and is not endorsed by the International Baccalaureate (IB).'
A4 = (595.28, 841.89)


def run(*command):
    return subprocess.run(command, capture_output=True, text=True, check=True).stdout


def signs_in(pdf):
    """the signs that each page takes from a font outside the families: {sign: first page}"""
    found = {}
    for n, page in enumerate(pdf.pages, 1):
        for font in (page['/Resources'].get('/Font') or {}).values():
            font = font.get_object()
            if font['/BaseFont'].split('+')[-1].startswith(FAMILIES) or '/ToUnicode' not in font:
                continue
            table = font['/ToUnicode'].get_object().get_data().decode('latin-1')
            for block in re.findall(r'beginbfchar(.*?)endbfchar', table, re.S):
                for code in re.findall(r'<[0-9A-Fa-f]+>\s*<([0-9A-Fa-f]+)>', block):
                    found.setdefault(bytes.fromhex(code).decode('utf-16-be'), n)
            if 'beginbfrange' in table:
                found.setdefault('a whole range of signs', n)
    return found


def faults_of(path):
    """(number of pages, number of fonts, list of faults) of one PDF"""
    faults = []
    pdf = PdfReader(path)
    for n, page in enumerate(pdf.pages, 1):
        box = [float(x) for x in page.mediabox]
        if any(abs(a - b) > 0.5 for a, b in zip((box[2] - box[0], box[3] - box[1]), A4)) or page.rotation:
            faults.append(f'page {n} is not an upright A4 page')
    fonts = [line.split() for line in run('pdffonts', str(path)).splitlines()[2:]]
    for name, *rest in fonts:
        family = name.split('+')[-1]
        if not family.startswith((*FAMILIES, 'LibertinusSerif-')):
            faults.append(f'the font {family} is not one of ours')
        # the last five columns: in the file, cut down to the signs used, with a table of Unicode, and the two numbers of the object
        if rest[-5] != 'yes':
            faults.append(f'the font {family} is not in the file')
    if not fonts:
        faults.append('no font found')
    faults += [f'the sign {sign} on page {n} is not in our fonts' for sign, n in signs_in(pdf).items() if sign not in SIGNS]
    pages = run('pdftotext', '-enc', 'UTF-8', str(path), '-').split('\f')
    if not any(INDEPENDENT in re.sub(r'\s+', ' ', p) for p in pages):
        faults.append('the sentence that the work is independent of the IB is missing')
    for n, text in enumerate(pages, 1):
        for dash in re.finditer(r'.{0,30}[\u2012-\u2015].{0,30}', text):
            faults.append(f'a long dash on page {n}: {dash.group(0).strip()}')
    title = (pdf.metadata and pdf.metadata.title) or ''
    if not title:
        faults.append('the file has no title')
    if re.search(r'\bIB\b|baccalaureate', title + ' ' + path.stem, re.I):
        faults.append(f'an IB name in the title: {title}')
    root = pdf.trailer['/Root']
    if not str(root.get('/Lang', '')).startswith('en'):
        faults.append('the file does not name its language')
    if not (root.get('/MarkInfo') or {}).get('/Marked'):
        faults.append('the file is not tagged for a screen reader')
    return len(pdf.pages), len(fonts), faults


if __name__ == '__main__':
    paths = sorted((books / 'booklets').glob('*.pdf')) + sorted((books / 'sample').glob('*.pdf'))
    with concurrent.futures.ProcessPoolExecutor(4) as pool:
        results = list(pool.map(faults_of, paths))
    bad = 0
    for path, (_, _, faults) in zip(paths, results):
        for fault in faults:
            bad += 1
            print(f'  {path.name}: {fault}')
    if bad or not paths:
        sys.exit(f'{bad} faults in {len(paths)} files')
    print(f'The paper, the type and the small print of {len(paths)} files are right: {sum(r[0] for r in results)} pages, all A4, '
          'every font in its file, no long dash, and each one says that it is independent of the IB.')
