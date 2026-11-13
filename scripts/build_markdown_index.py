#!/usr/bin/env python3
"""Build the nested JSON navigation tree for the Markdown viewer."""

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
NOTES = ROOT / "notes"
OUTPUT = ROOT / "markdown-index.json"


def build_tree(directory):
    items = []
    for entry in sorted(directory.iterdir(), key=lambda path: path.name.casefold()):
        if entry.name.startswith(".") or entry.is_symlink():
            continue

        if entry.is_dir():
            children = build_tree(entry)
            if children:
                items.append(
                    {"name": entry.name, "type": "directory", "children": children}
                )
        elif entry.is_file() and entry.suffix.lower() == ".md":
            items.append(
                {
                    "name": entry.stem,
                    "type": "file",
                    "path": entry.relative_to(ROOT).as_posix(),
                }
            )

    return items


def main():
    tree = build_tree(NOTES)
    OUTPUT.write_text(
        json.dumps(tree, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(tree)} top-level entries to {OUTPUT.name}")


if __name__ == "__main__":
    main()
