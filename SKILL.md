---
name: four-seasons-planner
description: Build or customize the bilingual 2027 Personal Dashboard. 生成或定制可离线使用的中英文四季手帐网站，包含四季山景、登山打卡、角色换装与上传、图片取色、角色随季节换色、自选画风和配色、可选 AI 额度、日历、目标、收支和愿景板。适用于想复刻四季手帐、用自己的昵称生成独立 HTML，或按参考图调整此模板的请求。普通日程咨询不需要使用此技能。
---

# 2027 Personal Dashboard

For requests in English, follow [the English instructions](SKILL.en.md), use `--lang en` and refer to [PROMPT.en.md](PROMPT.en.md).

根据请求选择交付方式。用户要成品时，优先用随附模板生成可打开的文件。用户只要提示词时，直接使用 [PROMPT.md](PROMPT.md) 中的完整规格，结合用户的改动要求交付，不必构建网站。

## 生成可用的手帐

本目录的 [index.html](index.html) 已包含字体、插画和全部交互。用 Python 3.9 或更高版本执行 [scripts/create_planner.py](scripts/create_planner.py)。将下例中的 `SKILL_DIR` 换成当前技能所在目录，输出到用户工作区的新文件。

```sh
python3 "SKILL_DIR/scripts/create_planner.py" --output "我的四季手帐.html"
```

缺省时保留昵称 `name`，首次打开由用户自选角色。不要根据姓名推断角色。用户提供了明确偏好时再加选项。下面的命令会生成一份以「从容」为年度关键词的秋日手帐。

```sh
python3 "SKILL_DIR/scripts/create_planner.py" --output "小满的手帐.html" --name "小满" --avatar female --season autumn --period evening --word "从容"
```

- `--lang zh|en` 默认中文，英文用 `--lang en`。首次打开和设置里都可以切换语言，使用同一份记录。
- `--avatar ask|female|male`。指定角色可直接进入首页，之后在衣柜中更换。
- `--season` 和 `--outfit` 均接受 `auto|spring|summer|autumn|winter`。不传 `--season` 时山景随日期切换。不传 `--outfit` 时服装跟随山景季节。想在冬天穿秋装，用 `--season winter --outfit autumn`。
- `--period auto|morning|day|evening|night` 控制光线。默认跟随设备时间。
- `--name` 最多 24 个字符，`--word` 最多 20 个字符。`--year` 可固定 1900 至 2199 的计划年份。默认在 12 月开始规划下一年。`--no-motion` 关闭动画。

用原来的浏览器再次打开同一个文件，可以继续之前的记录。脚本每次生成独立的存储空间，拒绝覆盖已有文件。如果用户只想更换已有手帐的昵称、衣服或季节，优先在该手帐内修改。迁移时用「数据与备份」导出含照片的 JSON，在新文件里核对后再导入。导入会覆盖目标手帐。

## 自选角色与配色

用户想用自己的图片时，首次打开可点「上传角色」。已有看板直接点登山者或电脑侧栏的调色盘。支持 20 MB 以内的 PNG、JPG 和 WebP，可调大小、圆形裁剪，识别出纯色背景时可切换去底。上传后默认按图片取色并预览手绘山景。在「画风与配色」里可点「再配一组」、换成「几何山谷」、从四套推荐配色里选一套，或手调天空、山峰、山野和点缀。点「应用」保存。

想给上传的角色换色时，先在取出的主色里选一种，比如外套的蓝色。可以让它随季节变色，也可以自己挑一种固定的替换色。调大范围会把更多相近颜色一起换掉。如果连脸颊也变色了，就调小范围。满意后点「应用」，想用回原图时恢复原色即可。

切回内置角色或「恢复默认」仍会保留「我的角色」里的图片。要删除，点「移除图片」再应用。提醒用户分享卡会展示当前角色，备份包含保留的图片。公开模板不带个人图片。

## 可选的 AI 额度

默认关闭。只有用户想看额度时，才指导他们在自己的电脑上运行助手。已登录 Codex CLI 的用户可以执行 `python3 "SKILL_DIR/scripts/ai_usage.py"`，每 60 秒更新一次，按 Ctrl+C 停止。只想查询一次可加 `--once`。Claude Code 用户可将 `python3 "/绝对路径/scripts/ai_usage.py" --claude` 设为 `statusLine` 命令，有额度数据时随状态栏更新。保留用户已有的状态栏配置。

助手把已用比例、额度周期和时间写入 `~/dashboard-usage.json`。请用户打开「设置」→「AI 额度」，开启「在今天显示 AI 额度」，再从浏览器里选择这个本地文件。「连接文件」会在页面处于前台时每 10 秒检查一次。也可以点「导入快照」只读一次。刷新或重开页面后要重新选文件。不要索要密钥、登录文件或对话记录。没有数据时不估算额度。

## 按参考图改版

需要更改布局或业务逻辑时，先读 [PROMPT.md](PROMPT.md) 对应章节。完整源码位于 [GitHub 仓库](https://github.com/Momoai-create/2027-personal-dashboard)。有源码时修改 `app/planner/`，运行 `npm ci` 和 `npm run check` 重新生成 `index.html`。不要直接修改压缩过的脚本。无源码也能使用以上生成命令。

沿用桌面横向山谷与手机竖向山路。两端用同一套人物、记录和完成率。人物脚底和路径共用坐标系。头等大事、待办、习惯和运动计入登山进度，日程和提醒不计入。角色、季节和时段切换不应重置任务。

## 验收与交付

尽量用干净的浏览器环境测试副本。检查首屏昵称和人物，在 390 像素宽度下滑动底栏。创建两项待办，勾选一项应为 50%，全部勾选应登顶，撤销一项应恢复到 50%。刷新确认记录仍在。测试数据留在副本中。

提供成品 HTML 的链接和实际验证结果。提醒用户数据保存在当前浏览器，换设备前需要导出备份。生成、发布和迁移是不同操作，按用户要求分别处理。
