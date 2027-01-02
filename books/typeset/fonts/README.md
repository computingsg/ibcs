# Fonts

The books are set in five open typefaces. All are under the SIL Open Font License 1.1.

| Job | Typeface | Files |
| --- | --- | --- |
| Reading text | Fira Sans | Regular, Medium, SemiBold, Bold |
| Labels, tags and tables | Fira Sans Condensed | Regular, Medium, SemiBold, Bold |
| Door plates, block numbers, page numbers | Fira Sans Extra Condensed | SemiBold, ExtraBold, Black |
| Code | Fira Mono | Regular, Bold |
| A learner's writing | Shantell Sans | the variable font, used at a light weight |

The font files are not kept in this repository. `sh books/tools/get-fonts.sh` downloads them into `ttf/` here,
from one fixed commit of github.com/google/fonts, and checks every file against its checksum.
The licence texts are downloaded with them.

Fira Sans has no signs for union, intersection and subset. `python3 books/tools/make-signs.py` draws the three in the same
weights, as the small font SSBD Signs, and puts it into `ttf/` too. It is our own, under CC BY-NC-SA 4.0 like the pages.

Code is set without ligatures, so `!=` and `<=` print the way they are typed.
