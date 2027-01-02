#!/usr/bin/env python3
"""Build the offline planner, prompt and installable Skill release assets from a clean template."""

import argparse
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from create_planner import BASE, MARKER, english_version

NAME = "four-seasons-planner"
FILES = ("SKILL.md", "SKILL.en.md", "PROMPT.md", "PROMPT.en.md", "index.html",
         "agents/openai.yaml", "scripts/create_planner.py", "scripts/ai_usage.py",
         "docs/ai-usage.md", "docs/ai-usage.en.md")


def main():
    parser = argparse.ArgumentParser(description="将空白手帐、提示词和 Skill 输出到新目录。")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    html = (BASE / "index.html").read_text(encoding="utf-8")
    if html.count(MARKER) != 1:
        parser.error("未找到空白模板。请先运行 npm run check。")
    english = english_version(html)
    bundle = BytesIO()
    with ZipFile(bundle, "w") as archive:
        for filename in FILES:
            entry = ZipInfo(f"{NAME}/{filename}")
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, (BASE / filename).read_bytes(), compress_type=ZIP_DEFLATED)
    folder = args.output.expanduser()
    if folder.exists():
        parser.error("输出目录已存在，请指定一个新目录。")
    folder.mkdir(parents=True)
    for filename, data in {
        f"{NAME}.html": (BASE / "index.html").read_bytes(),
        f"{NAME}-en.html": english.encode("utf-8"),
        "four-seasons-prompt-en.txt": (BASE / "PROMPT.en.md").read_bytes(),
        "four-seasons-prompt.txt": (BASE / "PROMPT.md").read_bytes(),
        f"{NAME}-skill.zip": bundle.getvalue(),
        f"{NAME}.skill": bundle.getvalue(),
    }.items():
        (folder / filename).write_bytes(data)
        print(folder / filename)


if __name__ == "__main__":
    main()
