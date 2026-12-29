"""After a build, puts back every PDF in books/sample and books/booklets whose pages look the same as the
committed ones.
Typst writes the time into each PDF, so a rebuild changes the file even when no page has changed.
    python3 books/tools/keep-unchanged.py
Needs pdftoppm (poppler) and Pillow. A PDF that is new, or has a changed page, is left alone and named."""
import pathlib
import subprocess
import sys
import tempfile

from PIL import Image, ImageChops

books = pathlib.Path(__file__).resolve().parent.parent
repo = books.parent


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


changed = subprocess.run(['git', 'status', '--porcelain', '--', 'books/sample', 'books/booklets'], cwd=repo, capture_output=True, text=True).stdout.splitlines()
for line in changed:
    state, path = line[:2], line[3:]
    if not path.endswith('.pdf'):
        continue
    if 'M' not in state:
        print(path, 'is new')
        continue
    with tempfile.TemporaryDirectory() as old, tempfile.TemporaryDirectory() as new:
        before = pathlib.Path(old) / 'before.pdf'
        before.write_bytes(subprocess.run(['git', 'show', 'HEAD:' + path], cwd=repo, capture_output=True, check=True).stdout)
        d = differ(pages(before, old), pages(repo / path, new))
    if d == []:
        subprocess.run(['git', 'checkout', '--', path], cwd=repo, check=True)
        print(path, 'has the same pages as before: put back')
    elif d is None:
        print(path, 'has a different number of pages')
    else:
        print(path, 'changed on page', ', '.join(map(str, d)))
