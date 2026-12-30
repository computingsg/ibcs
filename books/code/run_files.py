"""Runs printed programs that read and write files, each in an empty folder of its own.

    after = run_python(lines, files={'count.txt': '1402\n'})
    afters = run_java_many([(lines, files), ...])        one javac call for all of them, then one run each

`lines` are the lines of a listing as the pages print them. For Java they are the body of a main that says
`throws IOException`, in a file that imports java.io.* and java.util.*, as the page tells the learner.
`files` gives the text of each file that is in the folder before the program starts.

Each result is a dict:
    'out'    the lines that the program printed
    'stop'   None when the program ran to its end. Otherwise what the language said: for Python the last line
             of its message, for Java the line that starts with "Exception in thread", without those words
    'files'  the text of every file in the folder afterwards, by name

    refused = java_refuses_many([lines, ...])            what javac says about each body, [] when it compiles

With --no-java on the command line no Java is run, and the Java calls give back None."""
import pathlib
import shutil
import subprocess
import sys
import tempfile
import textwrap

HEAD = 'import java.io.*;\nimport java.util.*;\n'


def _folder(base, files):
    folder = pathlib.Path(tempfile.mkdtemp(dir=base))
    for name, text in (files or {}).items():
        (folder / name).write_bytes(text.encode('utf-8'))
    return folder


def _after(folder):
    return {p.name: p.read_bytes().decode('utf-8') for p in sorted(folder.iterdir()) if p.is_file()}


def _printed(text):
    return text.rstrip('\n').split('\n') if text.strip('\n') else []


def run_python(lines, files=None, name='bot.py'):
    with tempfile.TemporaryDirectory() as base:
        program = pathlib.Path(base) / name
        program.write_text('\n'.join(lines) + '\n')
        folder = _folder(base, files)
        run = subprocess.run([sys.executable, '-I', str(program)], cwd=folder, capture_output=True, text=True, timeout=20)
        said = [row for row in run.stderr.split('\n') if row.strip()]
        return {'out': _printed(run.stdout), 'stop': said[-1] if run.returncode else None, 'files': _after(folder)}


def _java_ready():
    if '--no-java' in sys.argv:
        return False
    if not shutil.which('javac'):
        sys.exit('No JDK found. Install one, or pass --no-java to skip the Java run.')
    return True


def _class(name, lines, whole):
    if whole:
        return HEAD + 'public class ' + name + ' {\n' + textwrap.indent('\n'.join(lines) + '\n', '    ') + '}\n'
    body = textwrap.indent('\n'.join(lines) + '\n', '        ')
    return HEAD + 'public class ' + name + ' {\n    public static void main(String[] args) throws IOException {\n' + body + '    }\n}\n'


def run_java_many(cases, whole=False):
    """cases: a list of (lines, files). With whole=True each `lines` is a class body with its own main."""
    if not _java_ready():
        print('Java was not run.')
        return None
    with tempfile.TemporaryDirectory() as base:
        source = pathlib.Path(base) / 'source'
        classes = pathlib.Path(base) / 'classes'
        source.mkdir()
        classes.mkdir()
        names = []
        for i, (lines, files) in enumerate(cases):
            names.append('Case%d' % i)
            (source / (names[-1] + '.java')).write_text(_class(names[-1], lines, whole))
        done = subprocess.run(['javac', '-d', str(classes)] + [str(source / (n + '.java')) for n in names], capture_output=True, text=True)
        if done.returncode:
            sys.exit('The Java did not compile:\n' + done.stderr)
        results = []
        for name, (lines, files) in zip(names, cases):
            folder = _folder(base, files)
            run = subprocess.run(['java', '-cp', str(classes), name], cwd=folder, capture_output=True, text=True, timeout=30)
            said = [row for row in run.stderr.split('\n') if row.startswith('Exception in thread')]
            stop = said[0].split('" ', 1)[1] if said else None
            if run.returncode and stop is None:
                sys.exit('Java stopped in a way that was not expected:\n' + run.stderr)
            results.append({'out': _printed(run.stdout), 'stop': stop, 'files': _after(folder)})
        return results


def run_java(lines, files=None, whole=False):
    results = run_java_many([(lines, files)], whole=whole)
    return results[0] if results else None


def java_refuses_many(bodies, whole=False):
    """What javac says about each body by itself: its error messages, or [] when the body compiles."""
    if not _java_ready():
        return None
    out = []
    with tempfile.TemporaryDirectory() as base:
        for i, lines in enumerate(bodies):
            folder = pathlib.Path(base) / str(i)
            folder.mkdir()
            (folder / 'Case.java').write_text(_class('Case', lines, whole))
            done = subprocess.run(['javac', '-d', str(folder), str(folder / 'Case.java')], capture_output=True, text=True)
            out.append([row.split('error: ', 1)[1] for row in done.stderr.split('\n') if 'error: ' in row])
    return out


def listing(path):
    """A file of code as the pages print it: a list of lines."""
    return pathlib.Path(path).read_text().rstrip('\n').split('\n')
