"""Copies the settings of every plan in blueprint/maps into the register blueprint/settings.json.
Run it after writing or changing a plan:  python3 books/tools/add-settings.py
A setting that the register already has for that flat is left alone. Search the other courses first:
this script records a setting, it does not check that the setting is new."""
import json
import pathlib

books = pathlib.Path(__file__).resolve().parent.parent
path = books / "blueprint" / "settings.json"
register = json.loads(path.read_text())
used = register["used_here"]
added = 0
for plan in sorted((books / "blueprint" / "maps").glob("*.json")):
    flat = json.loads(plan.read_text())
    for setting in flat["settings"]:
        if any(u["flat"] == flat["code"] and setting.startswith(u["setting"]) for u in used):
            continue
        at = next(i for i, u in enumerate(used) if u["flat"] == "the estate")
        used.insert(at, {"flat": flat["code"], "setting": setting})
        added += 1
path.write_text(json.dumps(register, indent=1, ensure_ascii=False) + "\n")
print(f"{added} setting{'' if added == 1 else 's'} added to blueprint/settings.json")
