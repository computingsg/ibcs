"""Works out again what the labs of the site show. tools/check-labs.js sends a list of [door, [setting, ...]] on the
standard input, and gets back, for each door, what run(setting) of tools/labs/<door with _>.py gives.

Each of those files has run(s) in its own words: it does not follow the script of the lab line by line. Where the book
has a program or a model in books/code, run(s) uses it. kit.chance(seed) gives the luck that site/labkit.js gives."""
import importlib.util
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE / 'labs'), str(HERE), str(HERE.parent / 'code')]


def load(door):
    spec = importlib.util.spec_from_file_location('lab_' + door.replace('-', '_'), HERE / 'labs' / (door.replace('-', '_') + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


if __name__ == '__main__':
    print(json.dumps([[load(door).run(s) for s in settings] for door, settings in json.load(sys.stdin)]))
