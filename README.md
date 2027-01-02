# 2027 Personal Dashboard

**简体中文**　·　[English](README.en.md)　｜　[我的 X 主页 @momoai_daily](https://x.com/momoai_daily)

**[体验上传角色和换色](https://momoai-create.github.io/2027-personal-dashboard/?demo=studio)**　·　[查看 AI 额度接入指南](docs/ai-usage.md)

我参考了 [Kamna Bhadoriya（@kamnaBhadoriya）在 X 上分享的 2027 年个人规划手帐](https://x.com/kamnaBhadoriya/status/2137885132271100277)。她把每天的进度画成了一条登山路。我在这个基础上做了一些改动，加上了四季和晨昏的变化，让登山者可以换角色、换衣服，还为手机单独画了一条竖屏山路。

**[打开看板](https://momoai-create.github.io/2027-personal-dashboard/)**　·　[下载离线版](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/four-seasons-planner.html)　·　[完整提示词](PROMPT.md)　·　[下载 Skill](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/four-seasons-planner-skill.zip)

## 上传角色和换色

[打开体验版](https://momoai-create.github.io/2027-personal-dashboard/?demo=studio)后，「角色与配色」窗口会自动打开，默认角色是女生。点「上传角色 → 选择图片」，换上自己喜欢的角色。**体验版和个人看板分开保存，试色不会影响你的日常记录。**

上传后，在「角色换色」里点「随四季」或「自选」，再从色块中选一个想换掉的颜色。比如想给蓝色外套换色，先选蓝色。如果浅蓝色的背包也跟着变了色，试着缩小取色范围。衣服的阴影没选全，可以把范围调大一点。

选「随四季」，选中的颜色会跟着山景变化。选「自选」，点箭头右侧的色块挑一个替换色，点「应用」保存。想恢复原图，选「原色」再点「应用」。想给背景也配一套颜色，打开「画风与配色」就能试。

## 看演示

**[▶ 电脑横屏预览](https://momoai-create.github.io/2027-personal-dashboard/videos/?view=desktop)**　　**[▶ 手机竖屏预览](https://momoai-create.github.io/2027-personal-dashboard/videos/?view=mobile)**

两段都是 1080p 完整录屏。横屏可以看到山谷从黄昏变到夜晚，竖屏展示了登山打卡、记账、健康记录和愿景板。点下面的截图也能播放对应视频。

[![电脑端的春日傍晚，今天的五件事已完成两件。点击观看横屏演示。](assets/desktop.png)](https://momoai-create.github.io/2027-personal-dashboard/videos/?view=desktop)

[![手机端的春日傍晚、夏日午后、秋日清晨和冬日星夜。点击观看竖屏演示。](assets/mobile.png)](https://momoai-create.github.io/2027-personal-dashboard/videos/?view=mobile)

## 第一次使用

把 `name` 改成自己的昵称，选好登山角色。在「今天」里加两条待办，勾掉第一条，小人就走到半山腰。勾掉第二条，山顶的旗子就会变色。头等大事、待办、习惯和运动都会计入进度。

点山上的小人可以换装。山景跟着日期换季，光线跟着时间变化，也可以手动把画面留在喜欢的时刻。电脑上十个页面都在左侧。手机底栏向左滑，就能找到月度回顾、日历、年度和愿景板。

首次打开和「手帐设置」里都可以切换中英文。想直接用英文，打开 [English dashboard](https://momoai-create.github.io/2027-personal-dashboard/?lang=en) 即可。切换语言不会改动已有记录。

## 让自己的角色登山

首次打开可以直接点「上传角色」。已经在用看板的话，点山上的人物或电脑侧栏底部的调色盘，选「上传角色 → 选择图片」。支持 20 MB 以内的 PNG、JPG 和 WebP，透明图或纯色背景效果最好。拖动滑杆调整大小，也可以选「圆形裁剪」。识别出纯色背景时，能勾选或取消「去掉底色」。

看板会在本机从图片取色，先配一幅手绘山景。打开「画风与配色」，点「再配一组」试试其他搭配。也可以在「几何山谷」和「手绘绘本」之间切换，从四套推荐配色里挑一套，或分别调整天空、山峰、山野和点缀。预览满意后点「应用」。

切回女生、男生或点「恢复默认」都会保留图片，随时可在「我的角色」里换回来。想删除时，打开「我的角色」，点「更换图片」旁的垃圾桶，再点「应用」。**进度分享卡会显示当前角色。即使换回内置角色，导出的备份里仍有你保留的图片。**

## 在看板上查看 AI 额度（可选）

想知道 Codex 或 Claude Code 的额度用掉了多少、什么时候重置？在「设置 → AI 额度」打开开关，点「连接文件」，选择本机的额度 JSON。默认关闭，正常使用看板无需配置。

可以用[本地脚本](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/ai_usage.py)生成文件，也可以导入 [Token Monitor](https://github.com/Javis603/token-monitor) 的 `limits` 数据。支持连接文件的桌面版 Chrome 和 Edge 会在页面可见时每 10 秒读取一次，刷新页面后需重选文件。其他浏览器可以手动导入快照。[查看接入步骤和更新频率](docs/ai-usage.md)

## 保存和换设备

新看板从空白开始，截图和录屏里的内容仅供演示。记录和照片保存在当前浏览器中，不会上传到 GitHub。下次用同一个浏览器打开原来的网址或文件就能接着写。离线版下载后用浏览器打开即可。

网页和离线文件之间、不同设备之间不会自动同步。换设备、移动离线文件或清理浏览数据前，请先到「手帐设置 → 数据与备份」导出 JSON。在新看板里导入，核对内容再确认。**导入会替换目标看板中的记录。** 备份里有照片和个人信息，请自己保管。

## 发给 Codex 或者 Claude

> 请直接复用 https://github.com/Momoai-create/2027-personal-dashboard 的源码和模板，按 PROMPT.md 制作我的 2027 Personal Dashboard，保留电脑版和手机版、四季晨昏、角色换装、图片上传与换色（随季节或自选）、可选的 AI 额度面板、图片取色和自选配色、两种山景画风、登山打卡与全部十个页面，让我第一次打开时自选昵称和角色，验证本地保存和备份恢复后，交付可直接打开的离线 HTML。

如果对话里打不开 GitHub，可以上传[完整提示词](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/four-seasons-prompt.txt)和[源码压缩包](https://github.com/Momoai-create/2027-personal-dashboard/archive/refs/heads/main.zip)。

## 用 Skill 生成自己的看板

[下载 Skill](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/four-seasons-planner-skill.zip)，解压后将含有 `SKILL.md` 的整个 `four-seasons-planner` 文件夹放进 `~/.codex/skills/`。重启 Codex 后，在新对话里输入这句话。

> $four-seasons-planner 帮我做一份小满的 2027 Personal Dashboard，选女生，默认打开秋天的傍晚，年度关键词是「从容」，给我单文件 HTML。

生成脚本只需要 Python 3.9 或更高版本。也可以在仓库根目录运行下面的命令。生成英文版时，把 `--lang zh` 换成 `--lang en`。其他选项见 [Skill 使用说明](SKILL.md)。

```sh
python3 scripts/create_planner.py --lang zh --output "local/小满的看板.html" --name "小满" --avatar female --season autumn --period evening --word "从容"
```

## 修改源码

使用 Node.js 22.13 或更高版本。页面与插画在 [app/planner](app/planner)，手机山景和导航样式分别在 [PortraitScene.tsx](app/planner/PortraitScene.tsx) 与 [phone.css](app/planner/phone.css)。

```sh
npm ci
npm run check
python3 tests/test_generator.py
```

构建会把脚本、样式、字体和插画编译到根目录的 `index.html`。用浏览器打开即可预览。运行 `python3 scripts/package_skill.py --output local/release` 可以生成两种语言的离线版、提示词和双语 Skill，输出目录需为新目录。

[字体与许可](public/fonts/README.md)列出了使用的字体。React、React DOM、Scheduler、Lucide、Zod 和字体的许可文本也随单文件 HTML 一并分发，可在源码中的 `third-party-notices` 查看。
