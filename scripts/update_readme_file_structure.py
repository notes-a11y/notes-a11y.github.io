#!/usr/bin/env python3
"""Update the generated Markdown file structure in README.md."""

from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
README = ROOT / "README.md"
START_MARKER = "<!-- markdown-file-structure:start -->"
END_MARKER = "<!-- markdown-file-structure:end -->"


def build_tree(directory):
    items = []
    for entry in sorted(directory.iterdir(), key=lambda path: path.name.casefold()):
        if entry.name.startswith(".") or entry.is_symlink():
            continue

        if entry.is_dir():
            children = build_tree(entry)
            if children:
                items.append({"name": entry.name, "type": "directory", "children": children})
        elif (
            entry.is_file()
            and entry.suffix.lower() == ".md"
            and entry.resolve() != README.resolve()
        ):
            items.append(
                {
                    "name": entry.stem,
                    "type": "file",
                    "path": entry.relative_to(ROOT).as_posix(),
                }
            )

    return items


def render_tree(items, depth=0):
    lines = []
    indent = "  " * depth

    for item in items:
        if item["type"] == "directory":
            lines.append(f"{indent}- {item['name']}/")
            lines.extend(render_tree(item["children"], depth + 1))
        else:
            lines.append(f"{indent}- [{item['name']}](./{item['path']})")

    return lines


def update_readme(tree):
    content = README.read_text(encoding="utf-8")
    section = "\n".join(
        [
            "## File Structure",
            "",
            START_MARKER,
            "\n".join(render_tree(tree)),
            END_MARKER,
        ]
    )

    if START_MARKER in content and END_MARKER in content:
        start = content.index(START_MARKER)
        end = content.index(END_MARKER, start) + len(END_MARKER)
        heading_start = content.rfind("\n## File Structure\n", 0, start)
        block_start = heading_start + 1 if heading_start != -1 else start
        content = content[:block_start] + section + content[end:]
    else:
        content = content.rstrip() + "\n\n" + section + "\n"

    README.write_text(content, encoding="utf-8")


def main():
    tree = build_tree(ROOT)
    update_readme(tree)
    print(f"Updated Markdown file structure in {README.name}")


if __name__ == "__main__":
    main()
