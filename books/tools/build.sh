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

# The plans are read from blueprint/, so the root of every Typst run is the books folder.
build() {
  typst compile --root . --font-path typeset/fonts/ttf --ignore-system-fonts "typeset/$1.typ" "sample/$2.pdf"
  echo "Built books/sample/$2.pdf"
}
build sample same-same-but-different-sample-pages
build sample-a1 same-same-but-different-sample-flat-a1-0304

node tools/check-pages.js typeset/sample.typ   # the pages against the plan: pages, questions, marks, doors, letters
