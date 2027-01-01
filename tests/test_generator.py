"""Exercise the planner generator as a standalone CLI against the bundled HTML."""

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "create_planner.py"
TAG = '<script type="application/json" id="planner-config">'


class GeneratorTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name)

    def invoke(self, filename, *args, expected=0):
        result = subprocess.run(
            [sys.executable, str(SCRIPT), "--output", filename, *args],
            cwd=self.folder, capture_output=True, text=True, encoding="utf-8",
        )
        self.assertEqual(result.returncode, expected, result.stderr)
        return self.folder / filename

    def generate(self, filename, *args):
        html = self.invoke(filename, *args).read_text(encoding="utf-8")
        before, payload = html.split(TAG)
        payload, after = payload.split("</script>", 1)
        self.assertIn('<title>2027 Personal Dashboard</title>', before)
        self.assertIn('<html lang="zh-CN">', before)
        self.assertEqual(before + TAG + "{}</script>" + after,
                         (ROOT / "index.html").read_text(encoding="utf-8"))
        self.assertNotRegex(payload, r"[<>&]")
        return json.loads(payload)

    def test_independent_profiles(self):
        first = self.generate("first.html")
        second = self.generate("nested/second.htm")
        for config in (first, second):
            self.assertRegex(config["profile"], r"^[a-z0-9_-]{1,64}$")
            self.assertEqual(config["name"], "name")
            self.assertIsNone(config["avatar"])
            self.assertEqual((config["outfit"], config["maleOutfit"]), ("auto", "auto"))
        self.assertNotEqual(first["profile"], second["profile"])

    def test_english_default_with_original_records(self):
        generated = self.invoke("dashboard.html", "--lang", "en", "--name", "小满", "--word", "Focus")
        page = generated.read_text(encoding="utf-8")
        self.assertIn('<html lang="en">', page)
        self.assertIn('<title>2027 Personal Dashboard</title>', page)
        data = json.loads(page.split(TAG)[1].split("</script>")[0])
        self.assertEqual((data["name"], data["word"]), ("小满", "Focus"))
        self.invoke("unknown.html", "--lang", "XX", expected=2)
        self.assertFalse((self.folder / "unknown.html").exists())

    def test_avatar_outfits(self):
        for avatar, keys in (("female", {"outfit"}), ("male", {"maleOutfit"}),
                             ("ask", {"outfit", "maleOutfit"})):
            for outfit in ("auto", "winter"):
                with self.subTest(avatar=avatar, outfit=outfit):
                    args = [] if outfit == "auto" else ["--outfit", outfit]
                    config = self.generate(f"{avatar}-{outfit}.html", "--avatar", avatar, *args)
                    self.assertEqual(config["avatar"], None if avatar == "ask" else avatar)
                    self.assertEqual(config.keys() & {"outfit", "maleOutfit"}, keys)
                    for key in keys:
                        self.assertEqual(config[key], outfit)

    def test_escaped_input_round_trips(self):
        name, word = "小花</script><script>", "山&海</ScRiPt>"
        config = self.generate("safe.html", "--name", name, "--word", word, "--year", "2027",
                               "--season", "spring", "--period", "night", "--no-motion")
        self.assertEqual((config["name"], config["word"]), (name, word))
        self.assertEqual((config["year"], config["season"], config["period"], config["motion"]),
                         (2027, "spring", "night", False))

    def test_existing_file_is_preserved(self):
        target = self.folder / "existing.html"
        target.write_bytes(b"keep me")
        self.invoke(target.name, expected=2)
        self.assertEqual(target.read_bytes(), b"keep me")

    def test_invalid_arguments_create_no_file(self):
        for args in (("--year", "1899"), ("--year", "2200"), ("--name", "  "),
                     ("--name", "🌲" * 13), ("--word", "花" * 21), ("--word", "a\nb"),
                     ("--avatar", "unknown"), ("--season", "wet"), ("--period", "noon"),
                     ("--outfit", "red")):
            with self.subTest(args=args):
                self.assertFalse(self.invoke("bad.html", *args, expected=2).exists())
        self.assertFalse(self.invoke("bad.txt", expected=2).exists())


if __name__ == "__main__":
    unittest.main()
