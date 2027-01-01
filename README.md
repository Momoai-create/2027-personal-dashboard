# 四季手帐 · Four Seasons Planner

早上列好今天要做的事，背上包，从山脚出发。每勾掉一项，登山者就沿着小路往上走一段。最后一项打完勾，山顶的旗子就变了颜色。

**[打开手帐](https://momoai-create.github.io/four-seasons-planner/)**　·　[下载离线版](https://github.com/Momoai-create/four-seasons-planner/releases/latest/download/four-seasons-planner.html)　·　[完整提示词](PROMPT.md)　·　[下载 Skill](https://github.com/Momoai-create/four-seasons-planner/releases/latest/download/four-seasons-planner-skill.zip)

![电脑端，春日傍晚完成两项计划，登山进度为 40%](assets/desktop.png)

第一次打开时，把 `name` 改成自己的昵称，选一个女生或男生角色。想换衣服，点一下山上的小人就行。山景会随日期换季，光线会随时间变化。你也可以把画面留在喜欢的某个时刻，比如春天的傍晚。

![手机端，春日傍晚、夏日午后、秋日清晨、冬日星夜，登山进度从 40% 到登顶](assets/mobile.png)

手机上向上滑能看到今天的计划。底栏向左滑，可以找到月度回顾、日历、年度和愿景板。电脑上这十个页面都在左侧。

**想看小人怎么走？** 在「今天」里加两条待办，勾掉第一条，小人就走到半山腰。再勾掉第二条，就能登顶。头等大事、待办、习惯和运动都会计入进度。日程和提醒只用来安排时间。

## 保存和换设备

手帐从空白开始，截图里的记录仅供演示。记录和照片保存在当前浏览器中，手帐不会把它们上传到 GitHub。下次用同一个浏览器打开原来的网址或文件，就能接着写。离线版下载后用浏览器打开即可，无需安装软件。

换设备、换浏览器、移动离线文件或清理浏览数据前，请先到「手帐设置 → 数据与备份」导出 JSON。到新设备导入，核对记录数再确认。**导入会替换目标手帐中的记录。** 备份包含照片和个人信息，请自己保管。

## 让 GPT 或 Astra 做自己的版本

可以把这句话和演示视频一起发给它。

> 请参考我上传的视频，按 https://github.com/Momoai-create/four-seasons-planner/blob/main/PROMPT.md 的完整要求复刻四季手帐，保留电脑和手机两种布局、四季昼夜、男女角色换装和登山打卡，昵称默认用 name，实际测试保存和恢复后，交付可直接打开的离线 HTML 和完整源码。

如果对话里打不开 GitHub，直接附上[纯文本提示词](https://github.com/Momoai-create/four-seasons-planner/releases/latest/download/four-seasons-prompt.txt)。里面写了山路坐标、四季配色、人物穿搭、十个页面的行为和验收方法，没有视频也能用。

## 用 Skill 直接生成

[下载 Skill 压缩包](https://github.com/Momoai-create/four-seasons-planner/releases/latest/download/four-seasons-planner-skill.zip)，解压后将含有 `SKILL.md` 的整个 `four-seasons-planner` 文件夹放进 `~/.codex/skills/`，重启 Codex 后在新对话中输入下面这句话。生成脚本使用 Python 3.9 或更高版本，只依赖标准库。

> $four-seasons-planner 帮我做一份小满的四季手帐，选女生，默认打开秋天的傍晚，年度关键词是「从容」，给我单文件 HTML。

也可以下载仓库，在根目录直接运行下面的命令。每次都会创建一份独立手帐，已有文件不会被覆盖。省略昵称和角色时，首次打开可以自己选。其他选项见 [SKILL.md](SKILL.md)。

```sh
python3 scripts/create_planner.py --output "local/小满的手帐.html" --name "小满" --avatar female --season autumn --period evening --word "从容"
```

## 修改源码

使用 Node.js 22.13 或更高版本。页面和插画在 [app/planner](app/planner)，手机山景与底栏分别在 [PortraitScene.tsx](app/planner/PortraitScene.tsx) 和 [phone.css](app/planner/phone.css)。

```sh
npm ci
npm run check
python3 tests/test_generator.py
```

`npm run check` 会检查类型、测试手帐逻辑，并把代码、样式、字体和插画编译到根目录的 `index.html`。用浏览器打开它就能看效果。发布到 GitHub Pages 时，将根目录的 `index.html` 一起提交。要制作发布包，运行 `python3 scripts/package_skill.py --output local/release`，输出目录须为新目录。

字体使用 [Fraunces](public/fonts/Fraunces-OFL.txt) 和 [Manrope](public/fonts/Manrope-OFL.txt)。React、React DOM、Scheduler、Lucide、Zod 和字体的许可文本随单文件 HTML 一并分发，可在页面源码的 `third-party-notices` 中查看。
