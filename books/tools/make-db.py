#!/usr/bin/env python3
"""The rows that typed SQL runs on. A file code/<name>.json that holds a small database becomes site/data/db-<name>.json.

    python3 books/tools/make-db.py            writes the files
    python3 books/tools/make-db.py --check    says which of them is not as code/ has it, and writes nothing

A database has "create" (its tables), "cols" (their columns), and its rows twice: "print" holds those in the book, and
"second" another set, on which the page tries an answer once more. With "from": "cards" a file starts from another database
and adds tables of its own, such as a list of offers, or more rows for a table that is there.
Python's own SQLite takes every row here, with foreign keys on, so a row that breaks a key stops the script.
"""
import json
import pathlib
import sqlite3
import sys

books = pathlib.Path(__file__).resolve().parents[1]
PARTS = ('create', 'cols', 'print', 'second')


def read(name):
    d = json.loads((books / 'code' / f'{name}.json').read_text(encoding='utf-8'))
    base = read(d['from']) if 'from' in d else {'create': [], 'cols': {}, 'print': {}, 'second': {}}
    out = {'create': base['create'] + d.get('create', []), 'cols': {**base['cols'], **d.get('cols', {})}}
    for which in ('print', 'second'):
        mine = d.get(which, {})
        out[which] = {t: base[which].get(t, []) + mine.get(t, []) for t in out['cols']}
    return out


def try_out(name, d):
    """Every table has the columns that the file says, and takes its rows."""
    for which in ('print', 'second'):
        con = sqlite3.connect(':memory:')
        con.execute('PRAGMA foreign_keys = ON')
        for statement in d['create']:
            con.execute(statement)
        made = {t for (t,) in con.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}
        assert made == set(d['cols']), f'{name}: it makes the tables {sorted(made)} and names {sorted(d["cols"])}'
        for t, cols in d['cols'].items():
            assert [c[1] for c in con.execute(f'PRAGMA table_info({t})')] == cols, f'{name}: the columns of {t}'
            for row in d[which][t]:
                con.execute(f'INSERT INTO {t} VALUES ({", ".join("?" * len(row))})', row)
        con.close()
    assert d['print'] != d['second'], f'{name}: the second set of rows is the first one again'


def databases():
    """The names of the files in code/ that hold a database."""
    found = []
    for file in sorted((books / 'code').glob('*.json')):
        d = json.loads(file.read_text(encoding='utf-8'))
        if isinstance(d, dict) and 'print' in d and 'second' in d and ('create' in d or 'from' in d):
            found.append(file.stem)
    return found


def text_of(d):
    return json.dumps({k: d[k] for k in PARTS}, ensure_ascii=False, separators=(',', ':')) + '\n'


if __name__ == '__main__':
    check, names, wrong = '--check' in sys.argv[1:], databases(), []
    for name in names:
        d = read(name)
        try_out(name, d)
        file = books / 'site/data' / f'db-{name}.json'
        if check:
            if not file.exists() or file.read_text(encoding='utf-8') != text_of(d):
                wrong.append(file.name)
        else:
            file.write_text(text_of(d), encoding='utf-8')
    there = {f.name for f in (books / 'site/data').glob('db-*.json')}
    wrong += sorted(there - {f'db-{n}.json' for n in names})
    if wrong:
        sys.exit('not as code/ has it: ' + ', '.join(wrong) + '. Run python3 books/tools/make-db.py, or take away a file that has no source')
    print(f'{len(names)} databases for typed SQL: ' + ', '.join(f'{n} ({sum(len(r) for r in read(n)["print"].values())} rows, {sum(len(r) for r in read(n)["second"].values())} in the second set)' for n in names))
