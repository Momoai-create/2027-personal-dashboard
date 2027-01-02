# 2027 Personal Dashboard

[简体中文](README.md)　·　**English**　｜　[@momoai_daily on X](https://x.com/momoai_daily)

**[Try character uploads and recoloring](https://momoai-create.github.io/2027-personal-dashboard/?demo=studio&lang=en)**　·　[Set up AI usage](docs/ai-usage.en.md)

I took inspiration from the [2027 planner that Kamna Bhadoriya (@kamnaBhadoriya) shared on X](https://x.com/kamnaBhadoriya/status/2137885132271100277). I kept her idea of a hiker climbing a mountain as you finish your daily tasks. For this version I added changing seasons and daylight, a choice of hikers and outfits, and a separate portrait trail for phones.

**[Open the dashboard](https://momoai-create.github.io/2027-personal-dashboard/?lang=en)**　·　[Download the offline version](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/four-seasons-planner-en.html)　·　[Full build prompt](PROMPT.en.md)　·　[Download the Skill](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/four-seasons-planner-skill.zip)

## Upload and recolor your character

[Open the demo](https://momoai-create.github.io/2027-personal-dashboard/?demo=studio&lang=en) to start with the female hiker and the **Character & colors** panel open. Choose **Upload → Choose image** to try your own character. **The demo saves changes separately from your personal dashboard.**

In **Recolor**, select **Seasonal** or **Custom** to see the main colors in your image. For a blue jacket, start with blue. If a pale blue backpack changes color too, try narrowing the color range. If the shadows on the jacket stay blue, widen it a little.

Use seasonal colors to match the changing landscape or choose a replacement color yourself. Select **Apply** to save. To undo the change, choose **Original** and then **Apply**. Open **Art & colors** to give the background a matching palette.

## Watch the demos

**[▶ Desktop preview](https://momoai-create.github.io/2027-personal-dashboard/videos/?view=desktop&lang=en)**　　**[▶ Mobile preview](https://momoai-create.github.io/2027-personal-dashboard/videos/?view=mobile&lang=en)**

The two original 1080p recordings show the Chinese interface. The screenshots below show the English version. Select either image to play the corresponding recording.

[![The desktop dashboard at dusk in spring. Two of five tasks are complete. Play the desktop demo.](assets/desktop-en.png)](https://momoai-create.github.io/2027-personal-dashboard/videos/?view=desktop&lang=en)

[![Four phone screens showing a spring evening, summer afternoon, autumn morning and winter night. Play the mobile demo.](assets/mobile-en.png)](https://momoai-create.github.io/2027-personal-dashboard/videos/?view=mobile&lang=en)

## Try your first climb

Replace `name` with your nickname and choose a hiker. Add two to-dos to **Today**. Check off the first and you’re halfway up the mountain. Finish the second and the flag at the summit changes color. Your priority, to-dos, habits and workouts all count toward the climb.

Tap the hiker to change outfits. The landscape follows the selected date and your local time. You can also pin a favorite scene, such as a spring evening. On desktop, the sidebar lists all ten views. On a phone, swipe left on the bottom bar to reach **Review**, **Calendar**, **Year** and **Vision**.

Choose English or Simplified Chinese on the welcome screen or in **Settings**. Switching languages preserves your records, including your own text and amounts in Chinese yuan.

## Bring your own character

Choose **Upload character** on the welcome screen. Already using the dashboard? Tap the hiker or the palette icon at the bottom of the desktop sidebar, then choose **Upload → Choose image**. Use a PNG, JPG or WebP up to 20 MB. Transparent and solid backgrounds work best. Adjust **Size** or try **Circle crop**. If the app detects a plain background, use **Cut out** to hide or restore it.

The dashboard samples colors on your device and previews a matching **Storybook** scene. In **Art & colors**, select **Remix** to try another combination. You can switch to **Geometric**, choose one of four palettes, or set **Sky**, **Peaks**, **Ground** and **Accent** individually. Choose **Apply** to save.

Switching to a built-in hiker or choosing **Reset** keeps the image under **My image**. To delete it, open **My image**, tap the trash icon and choose **Apply**. **Progress cards show the active character. Backups include the saved image even when another hiker is active.**

## Check your AI usage (optional)

See how much of your Codex or Claude Code quota you’ve used and when it resets. Turn on **Settings → AI usage**, choose **Connect file** and select a local quota JSON file. The feature is off by default.

Use the [local helper](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/ai_usage.py) to generate the file or import `limits` data from [Token Monitor](https://github.com/Javis603/token-monitor). With a connected file, supported versions of desktop Chrome and Edge read updates every 10 seconds while the tab is visible. Reconnect after reloading. Other browsers can import a snapshot. [See setup instructions and refresh intervals](docs/ai-usage.en.md)

## Save your data

A new dashboard starts empty. The example entries in the screenshots and videos are for demonstration only. The app keeps records and photos in your browser. It does not upload them to GitHub. Use the same browser and open the same URL or file to continue where you left off.

The website, offline copies and other devices do not sync automatically. Before changing browsers, moving your offline file or clearing browser data, go to **Settings → Data & backups** and export a JSON backup. Import it into the new dashboard and review the summary. **Confirming the import replaces the destination dashboard’s records.** Keep your backup private.

## Give this to Codex or Claude

> Use the source and template at https://github.com/Momoai-create/2027-personal-dashboard and follow PROMPT.en.md to build my 2027 Personal Dashboard in English. Keep both layouts, all ten views, the changing seasons and daylight, seasonal outfits, character uploads, seasonal and custom recoloring, the optional AI usage panel, image-based and custom palettes, both landscape styles and the hiking trail. Let me choose my nickname and hiker on first launch. Test local saving and backup recovery, then deliver a standalone HTML file I can open offline.

If your assistant cannot access GitHub, attach the [plain-text prompt](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/four-seasons-prompt-en.txt) and the [source archive](https://github.com/Momoai-create/2027-personal-dashboard/archive/refs/heads/main.zip).

## Generate a copy with the Skill

[Download the Skill](https://github.com/Momoai-create/2027-personal-dashboard/releases/latest/download/four-seasons-planner-skill.zip), unzip it and place the whole `four-seasons-planner` folder containing `SKILL.md` in `~/.codex/skills/`. Restart Codex and try this in a new conversation.

> $four-seasons-planner Create my dashboard in English. Call me Alex, use the male hiker and start on an autumn evening. My word for the year is Focus. Give me a single HTML file.

The generator requires Python 3.9 or later and uses only the standard library. You can also run it from the repository root. Each copy gets its own storage key. See the [English Skill guide](SKILL.en.md) for all options.

```sh
python3 scripts/create_planner.py --lang en --output "local/Alex.html" --name Alex --avatar male --season autumn --period evening --word Focus
```

## Development

Use Node.js 22.13 or later. The UI and illustrations live in [app/planner](app/planner). See [PortraitScene.tsx](app/planner/PortraitScene.tsx) for the portrait trail and [phone.css](app/planner/phone.css) for the mobile layout.

```sh
npm ci
npm run check
python3 tests/test_generator.py
```

The build embeds the code, styles, fonts and illustrations in `index.html`. Add `?lang=en` to the URL for English. To package both languages and the Skill, run `python3 scripts/package_skill.py --output local/release` with a new output directory.

See [font credits](public/fonts/README.md) for the typefaces. The standalone file includes the licenses for React, React DOM, Scheduler, Lucide, Zod and the bundled fonts under `third-party-notices`.
