# Check your AI usage

[Back to the project](../README.en.md)　·　[简体中文](ai-usage.md)　·　[Open the dashboard](https://momoai-create.github.io/2027-personal-dashboard/?lang=en)

**AI usage** is off by default. When enabled, it shows the percentage of your Codex and Claude Code quota used in each period, along with reset times when available. For example, 30% on a five-hour limit means you’ve used 30% of that allowance. The conversation’s context window is a separate measure.

The dashboard reads a local JSON file you select. If you already have `limits` data from [Token Monitor](https://github.com/Javis603/token-monitor), you can import it directly. Otherwise, follow the instructions for your tool below. **Keep API keys, credentials and conversation logs out of the dashboard.**

## Connect the file

1. Turn on **Settings → AI usage**. Select **Connect file** and choose `dashboard-usage.json` or a compatible Token Monitor file.
2. Check the service name, percentage used and last update time. Both tools can write to the same file.
3. Turn off **AI usage** to stop reading. The browser remembers the switch. Select the file again after reloading or reopening the page.

With a connected file, desktop versions of Chrome and Edge that support the [file picker](https://developer.mozilla.org/en-US/docs/Web/API/Window/showOpenFilePicker) read the file every 10 seconds while the tab is visible. **Numbers change only when the source updates the file.** Other browsers and manual imports show a single snapshot. Import again for fresh data.

## Create a quota file

[Download ai_usage.py](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/ai_usage.py) or use [scripts/ai_usage.py](../scripts/ai_usage.py) from this repository. The helper uses only the Python 3.9+ standard library. It creates `dashboard-usage.json` in your home folder when it first receives valid quota data.

### Codex

Install the Codex CLI and sign in with a ChatGPT account that supports quota queries. Open a terminal in the folder containing the download and run the following command.

```sh
python3 ai_usage.py
```

From the repository root, run `python3 scripts/ai_usage.py` instead. On Windows with the Python launcher installed, you can replace `python3` with `py -3`. The helper prints the file path. Connect that file in the dashboard after the first successful query. Leave the terminal open for updates every 60 seconds. Press `Ctrl+C` to stop polling. The switch in the dashboard only controls file reading.

Add `--once` for a single query. This example also uses `--output` to save the file in the current directory.

```sh
python3 ai_usage.py --once --output ./dashboard-usage.json
```

The helper calls [`account/rateLimits/read` on Codex App Server](https://developers.openai.com/codex/app-server/). Your account determines the quota periods. If the file never appears, check that `codex` runs in the terminal, the CLI is signed in, the computer is online and the account reports quota data.

### Claude Code

Claude Code sends data to the helper when it refreshes its status line. The helper updates the five-hour and seven-day limits when the [Claude Code status line](https://code.claude.com/docs/en/statusline) supplies `rate_limits.five_hour` or `rate_limits.seven_day`. In a new session, wait for the first response.

**Back up `~/.claude/settings.json` and keep your existing settings.** If you have no `statusLine` entry, merge just that field into the top level of your settings. Replace the example path with the absolute path to the helper. You can use the entire example if the file does not exist yet.

```json
{
  "statusLine": {
    "type": "command",
    "command": "python3 \"/Users/yourname/Downloads/ai_usage.py\" --claude"
  }
}
```

Already have a custom status line? Keep its existing command. For a shell script that reads standard input with `input=$(cat)`, insert the following line immediately after that read. Match the variable name and script path to your setup. This passes the same input to the helper and leaves your existing script in charge of the display.

```sh
printf '%s' "$input" | python3 "/Users/yourname/Downloads/ai_usage.py" --claude >/dev/null
```

Running `--claude` on its own in a terminal will wait for standard input from Claude Code. If you set `--output` for Codex, add `--output` with the same absolute file path to the Claude command. To stop writing updates, remove the added field or script line.

## Use a Token Monitor file

[Token Monitor](https://github.com/Javis603/token-monitor) inspired this panel. For data in its [documented quota format](https://github.com/Javis603/token-monitor/blob/main/docs/API.md#quota-windows), you can save the `limits` object alone or keep the outer `{"limits": …}` wrapper. Keep just the quota section where possible. This example uses sample values.

```json
{
  "limits": {
    "updatedAt": "2027-01-01T09:00:00Z",
    "providers": [{
      "provider": "codex",
      "status": "ok",
      "windows": [{
        "kind": "session",
        "usedPercent": 30,
        "resetsAt": "2027-01-01T12:00:00Z"
      }]
    }]
  }
}
```

The dashboard shows only `codex` and `claude` entries with `status` set to `ok`. It takes the newest valid entry per service. Set `updatedAt` on each service or on `limits`. Use ISO timestamps with a time zone or Unix seconds. Supported `kind` values are `session`, `daily`, `weekly` and `billing`. Supply `usedPercent` or `remainingPercent` from 0 to 100. The `resetsAt` field is optional.

Keep your quota file separate from dashboard backups. The helper saves service names, periods, percentages used, update times and available reset times. It preserves the other service’s last reading, so check each timestamp separately.
