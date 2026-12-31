"""Runs printed Python for the scripts that make the page data, each time in a fresh set of names.

    lines = run_python(text)                 must end without an exception; gives back the lines that it prints
    lines, stop = python_until(text)         may stop with an exception: the lines printed before the stop, and what
                                             Python says then, such as "AttributeError: ...", or None at a clean end
    names = python_names(text)               runs the text and gives back its names, to look at objects afterwards

A text is a string, or a list of the lines of a listing."""
import contextlib
import io


def _text(text):
    return text if isinstance(text, str) else '\n'.join(text)


def python_names(text):
    names = {}
    with contextlib.redirect_stdout(io.StringIO()):
        exec(_text(text), names)
    return names


def python_until(text):
    shown = io.StringIO()
    stop = None
    with contextlib.redirect_stdout(shown):
        try:
            exec(_text(text), {})
        except Exception as error:                          # the listing is meant to show this stop
            stop = type(error).__name__ + ': ' + str(error)
    printed = shown.getvalue().rstrip('\n')
    return (printed.split('\n') if printed else []), stop


def run_python(text):
    lines, stop = python_until(text)
    assert stop is None, 'the Python stopped: ' + str(stop)
    return lines
