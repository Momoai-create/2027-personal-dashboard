"""Quota exporter tests. No installed AI tools, credentials or network required."""

from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import ai_usage as u

FAKE = """
import json, sys
request = json.loads(input())
assert request['method'] == 'initialize' and request['params']['clientInfo']['name']
print(json.dumps({'id':request['id'], 'result':{}}), flush=True)
assert json.loads(input())['method'] == 'initialized'
request = json.loads(input())
assert request['method'] == 'account/rateLimits/read'
print(json.dumps({'method':'ignored', 'params':{'email':'do-not-log-me'}}))
print(json.dumps({'id':request['id'], 'result':{
    'rateLimits':{'primary':{'windowDurationMins':300,'usedPercent':0,'resetsAt':1900000000},
                  'secondary':{'windowDurationMins':10080,'usedPercent':41.5},
                  'credits':{'balance':'do-not-log-me'}, 'planType':'do-not-log-me'}
}}), flush=True)
"""

CODEX = [{"minutes": 300, "usedPercent": 0, "resetsAt": 1900000000},
         {"minutes": 10080, "usedPercent": 41.5}]
CLAUDE = [{"minutes": 300, "usedPercent": 27.9},
          {"minutes": 10080, "usedPercent": 100, "resetsAt": 1900000001}]


class UsageTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path = Path(folder.name) / "usage.json"

    def invoke(self, payload):
        return subprocess.run(
            [sys.executable, "-B", str(ROOT / "scripts/ai_usage.py"), "--claude", "--output", str(self.path)],
            input=json.dumps(payload), text=True, capture_output=True, timeout=5,
        )

    def snapshot(self):
        return json.loads(self.path.read_text(encoding="utf-8"))

    def test_codex_protocol_and_cli(self):
        self.assertEqual(u.query_codex([sys.executable, "-c", FAKE]), CODEX)
        with patch.object(sys, "argv", ["ai_usage.py", "--once", "--output", str(self.path)]), \
                patch.object(u.shutil, "which", return_value="FAKE"), \
                patch.object(u, "query_codex", return_value=CODEX) as query:
            self.assertEqual(u.main(), 0)
            query.assert_called_once_with(["FAKE", "app-server"])
        self.assertEqual(self.snapshot()["providers"]["codex"]["windows"], CODEX)

    def test_error_does_not_leak_details_or_hang(self):
        code = "print('{\"id\":1,\"error\":{\"message\":\"do-not-log-me\"}}',flush=True)"
        with self.assertRaises(u.UsageError) as err:
            u.query_codex([sys.executable, "-c", code])
        self.assertNotIn("do-not-log-me", str(err.exception))
        started = time.monotonic()
        with self.assertRaises(u.UsageError):
            u.query_codex([sys.executable, "-c", "import time;time.sleep(25)"], timeout=0.2)
        self.assertLess(time.monotonic() - started, 5)

    def test_claude_only_exports_percentages(self):
        u.update(self.path, "codex", CODEX)
        res = self.invoke({"workspace":{"project_dir":"do-not-log-me"}, "context_window":{"used_percentage":93},
                           "rate_limits":{"five_hour":{"used_percentage":27.9},
                                          "seven_day":{"used_percentage":100, "resets_at":1900000001},
                                          "spend_limit":{"used_usd":123}}})
        self.assertEqual(res.returncode, 0, res.stderr)
        self.assertIn("5h 27.9% used", res.stdout)
        data = self.snapshot()
        self.assertNotIn("do-not-log-me", res.stderr + res.stdout + str(data))
        self.assertTrue(u.valid_snapshot(data))
        self.assertEqual(data["providers"]["codex"]["windows"], CODEX)
        self.assertEqual(data["providers"]["claude"]["windows"], CLAUDE)
        self.assertEqual(data["format"], "dashboard-usage-v1")
        self.assertIsInstance(data["providers"]["claude"]["updatedAt"], int)
        u.update(self.path, "codex", CODEX[:1])
        self.assertEqual(self.snapshot()["providers"]["claude"], data["providers"]["claude"])

    def test_missing_or_invalid_data(self):
        for invalid in (-1, 101, None, "50", True, float("inf"), float("nan")):
            self.assertIsNone(u.window(300, invalid, None))
        for invalid in (-1, 0, 1.2, False, 2**54):
            self.assertIsNone(u.window(invalid, 1, None))
            self.assertIsNone(u.window(60, 2, invalid))
        self.assertEqual(u.codex_windows({"rateLimits":{"primary":None}}), [])
        self.assertEqual(u.claude_windows({"context_window":{"used_percentage":79}}), [])
        self.assertIn("No quota data", self.invoke({}).stdout)
        self.assertFalse(self.path.exists())

    def test_prefers_codex_bucket(self):
        bucket = {"primary":{"usedPercent":1, "windowDurationMins":15}}
        self.assertEqual(u.codex_windows({"rateLimitsByLimitId":{"codex":bucket},
                                          "rateLimits":{"limitId":"other"}}),
                         [{"minutes":15, "usedPercent":1}])
        self.assertEqual(u.codex_windows({"rateLimits":{"limitId":"other", **bucket}}), [])

    def test_protects_unrelated_files(self):
        for old in ("private", "{}", "null", '{"format":"dashboard-usage-v1","providers":{},"odd":1}'):
            self.path.write_text(old)
            with self.assertRaises(u.UsageError):
                u.update(self.path, "codex", CODEX)
            self.assertEqual(self.path.read_text(), old)

    def test_concurrent_writes_keep_both_sources(self):
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = [pool.submit(u.update, self.path, provider, data)
                       for provider, data in (("codex", CODEX), ("claude", CLAUDE))]
            for r in results:
                r.result(timeout=5)
        self.assertEqual(set(self.snapshot()["providers"]), {"codex", "claude"})


if __name__ == "__main__":
    unittest.main()
