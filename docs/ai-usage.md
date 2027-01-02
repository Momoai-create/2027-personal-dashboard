# 在个人看板里查看 AI 额度

[返回项目](../README.md)　·　[English](ai-usage.en.md)　·　[打开看板](https://momoai-create.github.io/2027-personal-dashboard/)

「AI 额度」默认关闭。打开后，你可以查看 Codex 和 Claude Code 各个周期的已用比例，以及服务提供的重置时间。比如，5 小时额度已用 30%，表示这个周期还剩 70%。对话的上下文长度另算。

看板从你选择的本地 JSON 文件读取数据。已经有 [Token Monitor](https://github.com/Javis603/token-monitor) 的 `limits` 数据，可以直接导入。否则，按下方说明为你使用的工具生成额度文件。**无需向网页提供 API 密钥、登录凭据或聊天记录。**

## 把文件连到看板

1. 在「设置 → AI 额度」打开开关，点「连接文件」。选择 `dashboard-usage.json` 或符合下文格式的 Token Monitor 文件。
2. 查看服务名称、已用比例和更新时间。如果你同时使用两个工具，可以让它们写入同一个额度文件。
3. 想停止读取，关闭「AI 额度」。浏览器会记住开关状态。刷新或重新打开页面后，需要重新选择文件。

在支持[文件选择器](https://developer.mozilla.org/en-US/docs/Web/API/Window/showOpenFilePicker)的桌面版 Chrome 或 Edge 中，页面可见时，看板每 10 秒重读一次连接的文件。**数据多久变化，取决于写入文件的工具。** 其他浏览器或手动导入只显示当次快照，想看新数据时请重新导入。

## 生成额度文件

[下载 ai_usage.py](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/ai_usage.py) 或使用仓库里的 [scripts/ai_usage.py](../scripts/ai_usage.py)。脚本需要 Python 3.9 或更高版本，无需安装其他 Python 包。默认文件是用户主目录下的 `dashboard-usage.json`。首次拿到有效额度后才会生成文件。

### Codex

先在电脑上安装 Codex CLI，并用支持额度查询的 ChatGPT 账号登录。在下载脚本的目录打开终端，运行下面的命令。

```sh
python3 ai_usage.py
```

如果在仓库根目录运行，请用 `python3 scripts/ai_usage.py`。Windows 上装了 Python 启动器的用户可把 `python3` 换成 `py -3`。脚本会打印文件路径，首次查询成功后就能在看板里连接这个文件。保持终端运行，脚本每 60 秒查询一次。按 `Ctrl+C` 停止查询。关闭网页里的开关不会停止终端进程。

只想查一次，可以加 `--once`。下面的例子还用 `--output` 把文件保存在当前目录。

```sh
python3 ai_usage.py --once --output ./dashboard-usage.json
```

脚本通过 [Codex App Server 的 `account/rateLimits/read`](https://developers.openai.com/codex/app-server/) 读取额度。周期以账号返回的数据为准。如果一直没有文件，检查终端能否运行 `codex`、CLI 是否已登录、网络是否可用，以及当前账号是否返回额度。

### Claude Code

Claude Code 在刷新状态栏时把数据交给脚本。只有 [Claude Code 状态栏](https://code.claude.com/docs/en/statusline) 返回 `rate_limits.five_hour` 或 `rate_limits.seven_day` 时，脚本才会更新对应的 5 小时或 7 天额度。新会话通常要等到第一条回复之后才有数据。

**先备份 `~/.claude/settings.json`，保留原有配置。** 如果还没有 `statusLine`，把下面的 `statusLine` 字段合并到现有 JSON 的最外层。将示例路径替换成脚本的绝对路径。若文件原本不存在，可以直接使用整个示例。

```json
{
  "statusLine": {
    "type": "command",
    "command": "python3 \"/Users/yourname/Downloads/ai_usage.py\" --claude"
  }
}
```

如果已经有自定义状态栏，保留原来的 `statusLine` 命令。假设它调用的 shell 脚本已用 `input=$(cat)` 读取标准输入，在那一行之后加入下面这行即可。把 `input` 改成原脚本的变量名，路径改成实际路径。脚本会复用这份输入，原来的状态栏继续负责显示。

```sh
printf '%s' "$input" | python3 "/Users/yourname/Downloads/ai_usage.py" --claude >/dev/null
```

`--claude` 需要 Claude Code 提供的标准输入。在空终端直接运行会等待输入。若已为 Codex 指定了 `--output`，给 Claude 命令也加上指向同一文件的绝对路径。要停止写入，请撤销新增的状态栏字段或脚本行。

## 使用 Token Monitor 的文件

额度面板的设计参考了 [Token Monitor](https://github.com/Javis603/token-monitor)。如果已有符合其 [API 文档](https://github.com/Javis603/token-monitor/blob/main/docs/API.md#quota-windows) 的数据，可以单独保存 `limits` 对象，也可以保留外层的 `{"limits": …}`。建议只保留额度部分，以下为格式示例。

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

看板仅显示 `status` 为 `ok` 的 `codex` 和 `claude`。同一服务出现多次时，取最新的有效记录。每个服务或外层 `limits` 需要有 `updatedAt`。时间可用带时区的 ISO 日期或 Unix 秒。`kind` 支持 `session`、`daily`、`weekly`、`billing`，百分比可用 `usedPercent` 或 `remainingPercent`，范围为 0 到 100。`resetsAt` 可以省略。

请为额度文件和手帐备份分别命名。上面的本地脚本只保存服务名、周期、已用比例、更新时间和可用的重置时间。它会保留另一项服务的上次读数，所以判断数据是否最新时，请分别查看两项的更新时间。
