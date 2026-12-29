#!/bin/sh
# Builds the two samples from their sources.
#   sh books/tools/build.sh
# Needs: Node, Python 3, a JDK (for the Java run), Typst 0.15, curl and sha256sum.
set -e
cd "$(dirname "$0")/.."

node tools/check.js                     # the blueprint against the syllabus map and the rules of a flat
python3 code/make_sample_data.py        # runs the printed Python and Java
python3 code/make_a1_0304_data.py       # checks the numbers of flat A1.3.4 against its model
sh tools/get-fonts.sh                   # the open fonts, checked by checksum

typst compile --root typeset --font-path typeset/fonts/ttf --ignore-system-fonts \
  typeset/sample.typ sample/same-same-but-different-sample-pages.pdf
echo "Built books/sample/same-same-but-different-sample-pages.pdf"

typst compile --root typeset --font-path typeset/fonts/ttf --ignore-system-fonts \
  typeset/sample-a1.typ sample/same-same-but-different-sample-flat-a1-0304.pdf
echo "Built books/sample/same-same-but-different-sample-flat-a1-0304.pdf"
