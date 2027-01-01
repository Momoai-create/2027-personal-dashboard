#!/usr/bin/env python3
"""Create an isolated copy of the bundled single-file planner. Python 3.9+, no packages."""

import argparse
import json
import secrets
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
MARKER = '<script type="application/json" id="planner-config">{}</script>'
SEASONS = ("auto", "spring", "summer", "autumn", "winter")
PERIODS = ("auto", "morning", "day", "evening", "night")


def english_version(html):
    """Set the default language before the first render, even for file URLs."""
    if '<html lang="zh-CN">' not in html or '<title>2027 个人看板</title>' not in html:
        raise ValueError("Missing bilingual template. Rebuild index.html first.")
    return (html.replace('<html lang="zh-CN">', '<html lang="en">', 1)
                .replace('<title>2027 个人看板</title>', '<title>2027 Personal Dashboard</title>', 1))


def render(options, template=None):
    """Modify only the inert JSON block, leaving the program and styles unchanged."""
    text = template if template is not None else (BASE / "index.html").read_text(encoding="utf-8")
    if text.count(MARKER) != 1:
        raise ValueError("找不到唯一的空白配置。请使用与脚本同版本的原始 index.html。")
    payload = json.dumps(options, ensure_ascii=False, separators=(",", ":"))
    # A user-entered closing script tag must remain data even in the HTML parser.
    payload = payload.replace("&", r"\u0026").replace("<", r"\u003c").replace(">", r"\u003e")
    return text.replace(MARKER, MARKER.replace("{}", payload), 1)


def main():
    parser = argparse.ArgumentParser(description="生成独立的 2027 个人看板 HTML。 Create a standalone dashboard without overwriting existing files.")
    parser.add_argument("--lang", choices=("zh", "en"), default="zh", help="界面语言 / Interface language")
    parser.add_argument("--output", required=True, type=Path, help="新文件 / New HTML path")
    parser.add_argument("--name", default="name", help="昵称 / Nickname (default name)")
    parser.add_argument("--avatar", choices=("ask", "female", "male"), default="ask", help="角色 / Choose a hiker on first launch by default")
    parser.add_argument("--season", choices=SEASONS, default="auto")
    parser.add_argument("--period", choices=PERIODS, default="auto")
    parser.add_argument("--outfit", choices=SEASONS, default="auto", help="穿搭 / Outfit (matches season by default)")
    parser.add_argument("--word", default="", help="年度关键词 / Word of the year")
    parser.add_argument("--year", type=int, help="固定年份 / Set the planning year")
    parser.add_argument("--no-motion", action="store_true", help="关闭动画 / Disable motion")
    args = parser.parse_args()
    destination = args.output.expanduser()
    if destination.suffix.lower() not in (".html", ".htm"):
        parser.error("--output 需要 .html 或 .htm 扩展名。")
    if args.year is not None and not 1900 <= args.year <= 2199:
        parser.error("计划年份应在 1900 至 2199 之间。")
    name, word = args.name.strip(), args.word.strip()
    for title, value, limit in (("昵称", name, 24), ("关键词", word, 20)):
        if (not value and title == "昵称") or len(value.encode("utf-16-le")) > 2 * limit:
            parser.error(f"请检查{title}，最多 {limit} 个字符，昵称不能为空。")
        if any(ord(c) < 32 for c in value):
            parser.error(f"{title}中不能有控制字符。")
    options = dict(profile=secrets.token_hex(12), name=name,
                   avatar=None if args.avatar == "ask" else args.avatar,
                   season=args.season, period=args.period, motion=not args.no_motion,
                   year=args.year, word=word)
    if args.avatar != "male":
        options["outfit"] = args.outfit
    if args.avatar != "female":
        options["maleOutfit"] = args.outfit
    try:
        html = render(options)
        if args.lang == 'en':
            html = english_version(html)
        destination.parent.mkdir(parents=True, exist_ok=True)
        with destination.open("x", encoding="utf-8", newline="\n") as out:
            out.write(html)
    except FileExistsError:
        parser.error("目标已存在，请另选文件名。原文件已保留。")
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    print(destination.resolve())


if __name__ == "__main__":
    main()
