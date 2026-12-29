"""Writes the QR code of every flat and every block party that has a plan: typeset/art/qr-<door code>.svg.
Run it after adding a plan to blueprint/maps or blueprint/parties:  python3 books/tools/make-qr.py
It needs the segno package. A code that already exists and is unchanged is left alone.
The address in a code is computing.sg/ibcs/books/?u=<syllabus code>, and it must never change once a book is printed.
The code of a block party is the code of its floor, such as B2.4."""
import io
import json
import pathlib

import segno

books = pathlib.Path(__file__).resolve().parent.parent
for plan in sorted((books / "blueprint" / "maps").glob("*.json")) + sorted((books / "blueprint" / "parties").glob("*.json")):
    flat = json.loads(plan.read_text())
    out = books / "typeset" / "art" / f"qr-{flat['door'].lower()}.svg"
    buffer = io.BytesIO()
    segno.make("https://computing.sg/ibcs/books/?u=" + flat["code"], error="m").save(
        buffer, kind="svg", scale=4, border=0, dark="#1d1d24", xmldecl=True, svgclass="segno", lineclass="qrline")
    new = buffer.getvalue()
    if out.exists() and out.read_bytes() == new:
        print(f"{out.name}: unchanged")
    else:
        existed = out.exists()
        out.write_bytes(new)
        print(f"{out.name}: {'changed' if existed else 'written'}")
