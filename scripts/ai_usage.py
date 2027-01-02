#!/usr/bin/env python3
"""Export selected quota percentages only. Python 3.9+, no extra dependencies.

Codex    python3 scripts/ai_usage.py  [--once] [--output PATH]
Claude   python3 /absolute/path/to/ai_usage.py --claude   (statusLine command)
"""

import argparse
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time
from contextlib import contextmanager

FORMAT = "dashboard-usage-v1"
DEFAULT = Path.home() / "dashboard-usage.json"
INTERVAL = 60
UNRELATED = "目标文件不是有效的看板额度文件，请用 --output 另选路径。"


class UsageError(Exception):
    """Safe diagnostic, never copied from an upstream message."""


def as_object(value):
    return value if isinstance(value, dict) else {}


def positive_int(value):
    return type(value) is int and 0 < value <= 2**53 - 1


def window(minutes, used, resets):
    if not positive_int(minutes) or type(used) not in (int, float) or not 0 <= used <= 100:
        return None
    result = {"minutes": minutes, "usedPercent": used}
    if resets is not None:
        if not positive_int(resets):
            return None
        result["resetsAt"] = resets
    return result


def codex_windows(result):
    buckets = as_object(result.get("rateLimitsByLimitId"))
    quota = as_object(buckets.get("codex")) or as_object(result.get("rateLimits"))
    if quota.get("limitId") not in (None, "codex"):
        return []
    windows = []
    for name in ("primary", "secondary"):
        w = as_object(quota.get(name))
        item = window(w.get("windowDurationMins"), w.get("usedPercent"), w.get("resetsAt"))
        if item:
            windows.append(item)
    return windows


def claude_windows(payload):
    quota = as_object(as_object(payload).get("rate_limits"))
    windows = []
    for name, minutes in (("five_hour", 300), ("seven_day", 10080)):
        w = as_object(quota.get(name))
        item = window(minutes, w.get("used_percentage"), w.get("resets_at"))
        if item:
            windows.append(item)
    return windows


def stop_server(proc):
    # The npm launcher may start a child that also owns the stdio pipes.
    if os.name == "nt":
        if proc.poll() is None:
            try:
                subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"],
                               capture_output=True, timeout=3)
            except (OSError, subprocess.TimeoutExpired):
                pass
            if proc.poll() is None:
                proc.kill()
    else:
        try:
            os.killpg(proc.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass


def query_codex(command, timeout=20):
    """Run one official app-server handshake, with no thread or model requests."""
    no_result = "Codex 未返回额度，请检查 CLI 版本、登录状态和网络。"
    proc = subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                            stderr=subprocess.DEVNULL, start_new_session=os.name != "nt")
    timer = threading.Timer(timeout, stop_server, args=(proc,))
    timer.daemon = True

    def send(message):
        proc.stdin.write((json.dumps(message) + "\n").encode())
        proc.stdin.flush()

    def receive(seq):
        for line in proc.stdout:
            reply = as_object(json.loads(line))
            if reply.get("id") == seq and "method" not in reply:
                if "error" in reply or not isinstance(reply.get("result"), dict):
                    break
                return reply["result"]
        raise UsageError(no_result)

    timer.start()
    try:
        client = {"name": "personal_dashboard", "title": "Personal Dashboard", "version": "1.0"}
        send({"id": 1, "method": "initialize", "params": {"clientInfo": client}})
        receive(1)
        send({"method": "initialized", "params": {}})
        send({"id": 2, "method": "account/rateLimits/read"})
        return codex_windows(receive(2))
    except (OSError, ValueError, RecursionError):
        raise UsageError(no_result) from None
    finally:
        timer.cancel()
        timer.join()
        try:
            proc.stdin.close()
        except OSError:
            pass
        try:
            proc.wait(timeout=1)
        except subprocess.TimeoutExpired:
            stop_server(proc)
            proc.wait(timeout=3)
        proc.stdout.close()


def valid_snapshot(data):
    if set(as_object(data)) != {"format", "providers"} or data["format"] != FORMAT:
        return False
    providers = data["providers"]
    if not isinstance(providers, dict) or set(providers) - {"codex", "claude"}:
        return False
    for entry in providers.values():
        if set(as_object(entry)) != {"updatedAt", "windows"} or not positive_int(entry["updatedAt"]):
            return False
        rows = entry["windows"]
        if not isinstance(rows, list) or not 1 <= len(rows) <= 2:
            return False
        for w in rows:
            if not isinstance(w, dict) or w != window(w.get("minutes"), w.get("usedPercent"), w.get("resetsAt")):
                return False
    return True


@contextmanager
def writer_lock(path):
    # Lock a stable sibling because the actual snapshot is replaced atomically.
    lock = path.with_name("." + path.name + ".lock")
    with lock.open("a+b") as handle:
        if os.name == "nt":
            import msvcrt
            handle.seek(0)
            msvcrt.locking(handle.fileno(), msvcrt.LK_LOCK, 1)
        else:
            import fcntl
            fcntl.flock(handle, fcntl.LOCK_EX)
        yield  # Closing the handle releases the lock on both platforms.


def update(path, source, windows):
    if not windows:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with writer_lock(path):
        data = {"format": FORMAT, "providers": {}}
        if path.is_symlink():
            raise UsageError(UNRELATED)
        if path.exists():
            if not path.is_file() or path.stat().st_size > 8192:
                raise UsageError(UNRELATED)
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except (ValueError, RecursionError):
                raise UsageError(UNRELATED) from None
            if not valid_snapshot(data):
                raise UsageError(UNRELATED)
        data["providers"][source] = {"updatedAt": int(time.time()), "windows": windows}
        if not valid_snapshot(data):
            raise UsageError("额度数据无效，原文件已保留。")
        tmp = tempfile.NamedTemporaryFile(dir=path.parent, mode="w", encoding="utf-8", delete=False)
        try:
            with tmp:
                json.dump(data, tmp, separators=(",", ":"), allow_nan=False)
                tmp.write("\n")
            os.replace(tmp.name, path)
        finally:
            Path(tmp.name).unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description="将 AI 额度写入本地看板文件。按 Ctrl+C 停止。")
    parser.add_argument("--output", type=Path, default=DEFAULT, help="默认 ~/dashboard-usage.json")
    parser.add_argument("--once", action="store_true", help="只查询一次 Codex")
    parser.add_argument("--claude", action="store_true", help="从 Claude Code statusLine 读取一次")
    args = parser.parse_args()
    path = args.output.expanduser().absolute()
    if args.claude:
        try:
            rows = claude_windows(json.load(sys.stdin.buffer))
        except (ValueError, RecursionError):
            raise UsageError("Claude Code 状态栏数据无法读取。") from None
        update(path, "claude", rows)
        labels = {300: "5h", 10080: "7d"}
        parts = [f'{labels[w["minutes"]]} {w["usedPercent"]}% used' for w in rows]
        print("Claude Code | " + (" | ".join(parts) or "No quota data"))
        return 0
    executable = shutil.which("codex")
    if not executable:
        raise UsageError("未找到 Codex CLI。请先安装 Codex CLI 并登录。")
    print(f"看板额度文件  {path}", flush=True)
    if not args.once:
        print("每 60 秒刷新 Codex 额度。按 Ctrl+C 停止。", flush=True)
    while True:
        start = time.monotonic()
        try:
            rows = query_codex([executable, "app-server"])
            if not rows:
                raise UsageError("当前 Codex 账号未提供额度窗口。")
        except UsageError as exc:
            if args.once:
                raise
            print(str(exc) + " 稍后重试。", file=sys.stderr, flush=True)
        else:
            update(path, "codex", rows)
            print(time.strftime("%H:%M:%S ") + "Codex 额度已更新。", flush=True)
            if args.once:
                return 0
        time.sleep(max(0, INTERVAL - (time.monotonic() - start)))


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(0)
    except UsageError as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
    except (OSError, subprocess.SubprocessError):
        print("无法启动助手或更新本地文件，请检查程序和输出目录。", file=sys.stderr)
        sys.exit(1)
