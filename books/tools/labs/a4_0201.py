"""One strange number, step by step on a sheet of paper. site/labs/a4-0201.js picks the numbers that count and works out one
number from them. Here the sheet itself goes through the steps in the order that the setting gives, as in the book's own
program, code/clean_log.py, which also works out the mean and the median."""
import clean_log

WROTE = {3: 8, 4: 11, 5: 4, 7: 10, 9: None, 10: 7}


def cross_out(sheet, s):
    return {**sheet, 12: None}


def fill(sheet, s):
    there = [n for n in sheet.values() if n is not None]
    return {**sheet, 9: {'mean': clean_log.mean, 'median': clean_log.median}[s['fill']](there)}


STEPS = {'no': [fill], 'before': [cross_out, fill], 'after': [fill, cross_out]}


def run(s):
    sheet, counted = {**WROTE, 12: s['twelve']}, None
    for step in STEPS[s['cross']]:
        if step is fill:
            counted = sorted(n for n in sheet.values() if n is not None)
        sheet = step(sheet, s)
    assert sheet[9] == int(sheet[9])           # every setting of the lab comes out even
    return {'counted': counted, 'filled': int(sheet[9]), 'sheet': [None if sheet[f] is None else int(sheet[f]) for f in sorted(sheet)]}
