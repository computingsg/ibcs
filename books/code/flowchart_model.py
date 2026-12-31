"""A flowchart as plain data, and a small machine that walks it.

A chart is a dictionary:
    "n": {id: [column, row, kind, text]}   kind is end, box, io, ask or dot (a connector)
    "e": [[from, to, label, way]]          label is "yes" or "no" on the two arrows that leave an ask
    "run": {id: text}                      only for a box written in plain words: what it does, in the notation below
The page draws the same data with typeset/flowchart.typ, so a picture and its trace cannot disagree.
Columns, rows and ways matter to the drawing only. This file reads the kind, the text and the two ends of each arrow.

Notation in a box
    START   END
    INPUT a, b                 takes the next values that wait
    OUTPUT a, "words"          writes the values on one line, with commas
    name ← value               one on each line of the box
    a question ?               the flow leaves by the arrow labelled with the answer
Values: whole numbers, "words" and names. Signs: + − × ÷ div mod, then = ≠ < ≤ > ≥, then and, or, not. Brackets.
NAME(x) calls a helper that the caller passes in, for a box in plain words. MORE() is built in: is a value still waiting?

    python3 books/code/flowchart_model.py      runs the checks at the foot of this file
"""
import collections
import copy
import re

KINDS = ("end", "box", "io", "ask", "dot")
WORDS = ("and", "or", "not", "mod", "div", "INPUT", "OUTPUT", "START", "END")
_TOKEN = re.compile(r'\s*(?:(?P<num>\d+)|"(?P<str>[^"]*)"|(?P<name>[A-Za-z_][A-Za-z_0-9]*)|(?P<op>←|≠|≤|≥|=|<|>|\+|−|×|÷|\(|\)|,|\?))')


def tokens(text):
    """The words and signs of one box, in order."""
    out, at, text = [], 0, " ".join(text.split())
    while at < len(text):
        m = _TOKEN.match(text, at)
        if not m:
            raise ValueError(f"cannot read {text[at:]!r} in {text!r}")
        at = m.end()
        if m.group("num") is not None:
            out.append(("num", int(m.group("num"))))
        elif m.group("str") is not None:
            out.append(("str", m.group("str")))
        elif m.group("name") is not None:
            word = m.group("name")
            out.append(("op", word) if word in WORDS else ("name", word))
        else:
            out.append(("op", m.group("op")))
    return out


class _Reader:
    """Reads a value from tokens: the usual order of operations, worked out as it reads."""

    def __init__(self, toks, values, calls, box):
        self.t, self.i, self.values, self.calls, self.box = toks, 0, values, calls, box

    def peek(self):
        return self.t[self.i] if self.i < len(self.t) else (None, None)

    def more(self):
        return self.i < len(self.t)

    def take(self, kind, value=None):
        k, v = self.peek()
        if k != kind or (value is not None and v != value):
            raise ValueError(f"box {self.box}: expected {value or kind}, found {v!r}")
        self.i += 1
        return v

    def sign(self, *signs):
        k, v = self.peek()
        if k == "op" and v in signs:
            self.i += 1
            return v
        return None

    def value(self):
        a = self.both()
        while self.sign("or"):
            b = self.both()
            a = self.truth(a) or self.truth(b)
        return a

    def both(self):
        a = self.negated()
        while self.sign("and"):
            b = self.negated()
            a = self.truth(a) and self.truth(b)
        return a

    def negated(self):
        if self.sign("not"):
            return not self.truth(self.negated())
        return self.compared()

    def compared(self):
        a = self.summed()
        s = self.sign("=", "≠", "<", "≤", ">", "≥")
        if not s:
            return a
        b = self.summed()
        if type(a) is not type(b) and not {type(a), type(b)} == {int, float}:
            raise TypeError(f"box {self.box}: cannot compare {a!r} with {b!r}")
        return {"=": a == b, "≠": a != b, "<": a < b, "≤": a <= b, ">": a > b, "≥": a >= b}[s]

    def summed(self):
        a = self.multiplied()
        while True:
            s = self.sign("+", "−")
            if not s:
                return a
            b = self.multiplied()
            a = self.number(a) + self.number(b) if s == "+" else self.number(a) - self.number(b)

    def multiplied(self):
        a = self.signed()
        while True:
            s = self.sign("×", "÷", "div", "mod")
            if not s:
                return a
            x, y = self.number(a), self.number(self.signed())
            if s == "×":
                a = x * y
            elif s == "mod":
                a = x % y
            elif s == "div" or x % y == 0:
                a = x // y
            else:
                a = x / y

    def signed(self):
        if self.sign("−"):
            return -self.number(self.signed())
        return self.atom()

    def atom(self):
        k, v = self.peek()
        if k in ("num", "str"):
            self.i += 1
            return v
        if k == "name":
            self.i += 1
            if self.sign("("):
                args = []
                if not self.sign(")"):
                    args.append(self.value())
                    while self.sign(","):
                        args.append(self.value())
                    self.take("op", ")")
                if v not in self.calls:
                    raise NameError(f"box {self.box}: no helper called {v}")
                return self.calls[v](*args)
            if v not in self.values:
                raise NameError(f"box {self.box}: {v} has no value yet")
            return self.values[v]
        if self.sign("("):
            a = self.value()
            self.take("op", ")")
            return a
        raise ValueError(f"box {self.box}: a value was expected, found {v!r}")

    def number(self, a):
        if type(a) is not int and type(a) is not float:
            raise TypeError(f"box {self.box}: {a!r} is not a number")
        return a

    def truth(self, a):
        if type(a) is not bool:
            raise TypeError(f"box {self.box}: {a!r} is not yes or no")
        return a


def show(value):
    """A value as OUTPUT writes it."""
    if value is True or value is False:
        return "yes" if value else "no"
    return str(value)


def exits(chart, box):
    return [e for e in chart["e"] if e[0] == box]


def start(chart):
    first = [i for i, n in chart["n"].items() if n[2] == "end" and n[3] == "START"]
    assert len(first) == 1, "a chart has one START"
    return first[0]


def twin(chart, dot):
    """The connector with the same letter where the flow goes on."""
    letter = chart["n"][dot][3]
    others = [i for i, n in chart["n"].items() if n[2] == "dot" and n[3] == letter and i != dot and exits(chart, i)]
    assert len(others) == 1, f"connector {letter} needs one place to go on"
    return others[0]


def check(chart):
    """The shape of a chart: one START, an END, every box with the right arrows, and every box on a path from START."""
    nodes = chart["n"]
    for box, n in nodes.items():
        assert n[2] in KINDS, f"box {box}: kind {n[2]}"
        out = exits(chart, box)
        if n[2] == "ask":
            assert sorted(e[2] for e in out) == ["no", "yes"], f"box {box}: an ask needs one yes and one no"
        elif n[2] == "end" and n[3] == "END":
            assert not out, f"box {box}: nothing leaves END"
        elif n[2] == "dot":
            assert len(out) <= 1, f"connector {box}: one way on at most"
            if not out:
                twin(chart, box)
        else:
            assert len(out) == 1 and not out[0][2], f"box {box}: one arrow without a label leaves it"
    for e in chart["e"]:
        assert e[0] in nodes and e[1] in nodes, f"arrow {e[:2]}: both ends must be boxes"
    assert any(n[2] == "end" and n[3] == "END" for n in nodes.values()), "a chart has an END"
    seen, todo = set(), [start(chart)]
    while todo:
        box = todo.pop()
        if box in seen:
            continue
        seen.add(box)
        todo += [e[1] for e in exits(chart, box)]
        if nodes[box][2] == "dot" and not exits(chart, box):
            todo.append(twin(chart, box))
    assert seen == set(nodes), f"no path from START reaches {sorted(set(nodes) - seen)}"
    return True


def run(chart, inputs=(), calls=None, limit=5000):
    """Walks the chart from START. Returns the steps, the outputs, and why it stopped: END, limit or no input."""
    nodes, waiting = chart["n"], list(inputs)
    calls = dict(calls or {})
    calls.setdefault("MORE", lambda: len(waiting) > 0)
    values, steps, outputs, why = {}, [], [], None
    here = start(chart)
    while why is None:
        if len(steps) >= limit:
            why = "limit"
            break
        kind = nodes[here][2]
        text = chart.get("run", {}).get(here, nodes[here][3])
        step = {"box": here, "kind": kind, "said": None, "set": {}, "read": {}, "out": None}
        nxt = None
        if kind == "end":
            if text == "END":
                why = "END"
        elif kind == "dot":
            if not exits(chart, here):
                nxt = twin(chart, here)
        elif kind == "ask":
            r = _Reader(tokens(text), values, calls, here)
            answer = r.truth(r.value())
            r.take("op", "?")
            assert not r.more(), f"box {here}: nothing follows the question mark"
            step["said"] = "yes" if answer else "no"
            nxt = next(e[1] for e in exits(chart, here) if e[2] == step["said"])
        elif kind == "io":
            toks = tokens(text)
            if toks[0] == ("op", "INPUT"):
                names = [v for k, v in toks[1:] if k == "name"]
                assert len(toks) == 2 * len(names) and names, f"box {here}: INPUT takes names with commas between them"
                if len(waiting) < len(names):
                    why = "no input"
                    break
                for name in names:
                    values[name] = step["read"][name] = waiting.pop(0)
            else:
                assert toks[0] == ("op", "OUTPUT"), f"box {here}: INPUT or OUTPUT"
                r = _Reader(toks[1:], values, calls, here)
                items = [r.value()]
                while r.sign(","):
                    items.append(r.value())
                assert not r.more(), f"box {here}: cannot read the end of the OUTPUT"
                step["out"] = ", ".join(show(v) for v in items)
                outputs.append(step["out"])
        else:
            for line in text.split("\n"):
                toks = tokens(line)
                if len(toks) > 1 and toks[1] == ("op", "←"):
                    r = _Reader(toks[2:], values, calls, here)
                    values[toks[0][1]] = step["set"][toks[0][1]] = r.value()
                else:
                    r = _Reader(toks, values, calls, here)
                    r.value()
                assert not r.more(), f"box {here}: cannot read the end of {line!r}"
        steps.append(step)
        if why is None:
            here = nxt if nxt is not None else exits(chart, here)[0][1]
    return {"steps": steps, "outputs": outputs, "ended": why == "END", "why": why, "values": dict(values), "left": waiting}


def path(result):
    """The boxes in the order of the walk."""
    return [s["box"] for s in result["steps"]]


def visits(result):
    """How many times the walk came to each box."""
    return collections.Counter(path(result))


def arrows(result):
    """The arrows that the walk used: (from, answer, to)."""
    s = result["steps"]
    return {(a["box"], a["said"] or "", b["box"]) for a, b in zip(s, s[1:])}


def all_arrows(chart):
    return {(e[0], e[2] or "", e[1]) for e in chart["e"]}


def table(result, head, names):
    """A trace table: one row for the values set before the loop, then one row for each pass that changes a value.

    head is the box where a pass begins. Every row holds the value of every name at the end of the pass,
    also of a name that the pass left alone. An output is written in the row of the pass where it happened.
    When the last question says no and an output follows, it goes in the last row."""
    rows, now = [], {n: "" for n in names}
    changed, outs = False, []

    def close():
        nonlocal changed, outs
        if changed or (outs and not rows):
            rows.append(dict(now, OUTPUT="; ".join(outs)))
        elif outs:
            rows[-1]["OUTPUT"] = "; ".join(x for x in [rows[-1]["OUTPUT"]] + outs if x)
        changed, outs = False, []

    for s in result["steps"]:
        if s["box"] == head:
            close()
        for name, value in list(s["read"].items()) + list(s["set"].items()):
            if name in now:
                now[name] = value
            changed = True
        if s["out"] is not None:
            outs.append(s["out"])
    close()
    return rows


def with_arrow(chart, old, new):
    """A copy of the chart with one arrow changed: old and new are [from, to, label] and more."""
    c = copy.deepcopy(chart)
    found = [i for i, e in enumerate(c["e"]) if e[:3] == list(old[:3])]
    assert len(found) == 1, f"no arrow {old}"
    c["e"][found[0]] = list(new)
    return c


def with_box(chart, box, text):
    """A copy of the chart with new words in one box."""
    c = copy.deepcopy(chart)
    c["n"][box][3] = text
    c.get("run", {}).pop(box, None)
    return c


def without_box(chart, box):
    """A copy of the chart without one box: every arrow that led to it leads to the box after it."""
    c = copy.deepcopy(chart)
    out = exits(c, box)
    assert len(out) == 1, f"box {box}: only a box with one way out can be taken out"
    c["e"] = [[e[0], out[0][1], e[2]] if e[1] == box else e for e in c["e"] if e[0] != box]
    del c["n"][box]
    c.get("run", {}).pop(box, None)
    return c


if __name__ == "__main__":
    count_to = {"n": {"1": [0, 0, "end", "START"], "2": [0, 1, "box", "n ← 0\ntotal ← 0"], "3": [0, 2, "ask", "n < 3 ?"],
                      "4": [0, 3, "box", "n ← n + 1"], "5": [0, 4, "box", "total ← total + n × 2"],
                      "6": [1, 2, "io", "OUTPUT total, \"done\""], "7": [1, 3, "end", "END"]},
                "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", "yes"], ["3", "6", "no"], ["4", "5", ""], ["5", "3", ""], ["6", "7", ""]]}
    assert check(count_to)
    r = run(count_to)
    assert r["ended"] and r["outputs"] == ["12, done"], r["outputs"]
    r0 = r["outputs"]
    assert path(r) == ["1", "2", "3", "4", "5", "3", "4", "5", "3", "4", "5", "3", "6", "7"]
    assert visits(r)["3"] == 4 and arrows(r) == all_arrows(count_to)
    t = table(r, "3", ["n", "total"])
    assert [(x["n"], x["total"], x["OUTPUT"]) for x in t] == [(0, 0, ""), (1, 2, ""), (2, 6, ""), (3, 12, "12, done")], t
    echo = {"n": {"1": [0, 0, "end", "START"], "2": [0, 1, "dot", "A"], "3": [0, 2, "ask", "a form is left ?"], "4": [0, 3, "io", "INPUT x"],
                  "5": [0, 4, "ask", "not (x mod 2 = 0) and x ≥ 3 or x = 0 ?"], "6": [0, 5, "io", "OUTPUT x, x div 2, −x"],
                  "7": [0, 6, "dot", "A"], "8": [1, 2, "end", "END"]},
            "e": [["1", "2", ""], ["2", "3", ""], ["3", "4", "yes"], ["3", "8", "no"], ["4", "5", ""], ["5", "6", "yes"], ["5", "7", "no"], ["6", "7", ""]],
            "run": {"3": "MORE() ?"}}
    assert check(echo)
    r = run(echo, [1, 2, 3, 0, 7])
    assert r["ended"] and r["outputs"] == ["3, 1, -3", "0, 0, 0", "7, 3, -7"], r["outputs"]
    assert run(with_box(echo, "3", "1 = 1 ?"), [5])["why"] == "no input"
    assert run(with_arrow(count_to, ["5", "3", ""], ["5", "4", ""]), limit=300)["why"] == "limit"
    assert run(with_box(count_to, "3", "n < 5 ÷ 2 ?"))["outputs"] == r0, "a whole number can be compared with a number that is not whole"
    assert check(without_box(count_to, "5")) and run(without_box(count_to, "5"))["outputs"] == ["0, done"]
    assert run(without_box(count_to, "4"), limit=300)["why"] == "limit", "without the box that adds 1, the loop never ends"
    try:
        run(with_box(count_to, "3", "n = \"three\" ?"))
        raise RuntimeError("a number was compared with words")
    except TypeError:
        pass
    for wrong in ("n ← 1 +", "n ← y", "n ← 1 2", "n ← \"a\" + 1", "n ← x - 1"):
        try:
            run(with_box(count_to, "4", wrong))
            raise RuntimeError(wrong)
        except (ValueError, TypeError, NameError, AssertionError):
            pass
    print("flowchart_model: the checks pass")
