# 2027 Personal Dashboard

Use this Skill to create a working bilingual dashboard, customize a copy or supply the [full English build prompt](PROMPT.en.md). If the user asks only for a prompt, give them the prompt. For a working dashboard, use the bundled HTML and the generator below.

## Generate a standalone file

Run the script with Python 3.9 or later. It uses only the standard library. Replace `SKILL_DIR` with this Skill’s directory and choose a new output path inside the user's workspace.

```sh
python3 "SKILL_DIR/scripts/create_planner.py" --lang en --output "My dashboard.html"
```

By default the nickname is `name`. Leave the hiker selection open unless the user specifies a character. The following example starts with a male hiker, an autumn evening and a word of the year.

```sh
python3 "SKILL_DIR/scripts/create_planner.py" --lang en --output "Alex.html" --name Alex --avatar male --season autumn --period evening --word Focus
```

| Option | Behavior |
| --- | --- |
| `--lang zh` or `--lang en` | Start in Chinese or English. Both the welcome screen and Settings offer a language switch. |
| `--avatar ask`, `female` or `male` | Prompt on first launch or open with the chosen hiker. |
| `--season` and `--outfit` | Use `auto`, `spring`, `summer`, `autumn` or `winter`. By default the landscape follows the selected date and clothes match the landscape. Use `--season winter --outfit autumn` for an autumn jacket in snow. |
| `--period` | Use `auto` for local time or specify `morning`, `day`, `evening` or `night`. |
| `--name` and `--word` | Nickname up to 24 characters and word of the year up to 20. |
| `--year` | Pin a planning year from 1900 to 2199. By default, planning rolls forward in December. |
| `--no-motion` | Disable motion effects. |

Every generated file has an independent storage key. The generator refuses to overwrite files. For changes to an existing journal, prefer editing the nickname, language, clothing and appearance in that journal. To migrate, export a JSON backup from **Settings → Data & backups**. Confirm the contents before replacing the target journal.

## Custom characters and colors

For a personal image, use **Upload character** on first launch or tap the hiker or desktop palette icon and select **Upload**. Accept PNG, JPG or WebP files up to 20 MB. Users can adjust size, crop to a circle and toggle Cut out when a plain background is detected. The app samples colors locally and previews a matching Storybook scene. In **Art & colors**, try **Remix**, switch to **Geometric**, select one of four palettes or edit the sky, peaks, ground and accent separately. Choose **Apply** to save.

To recolor an uploaded character, choose one of the main colors sampled from the picture, such as the color of a jacket. Let it follow the seasons or pick a fixed replacement color. Widen the range to include similar shades or narrow it if the cheeks change color too. Choose **Apply** to save. Restore the original colors at any time.

Switching hikers or using **Reset** keeps the upload under **My image**. Use **Remove image** and **Apply** to delete it. Explain that progress cards show the active character and backups include any saved image. Keep personal images out of public templates.

## Optional AI usage

Leave this off unless the user asks. On a computer signed in to the Codex CLI, run `python3 "SKILL_DIR/scripts/ai_usage.py"` to update the local file every 60 seconds. Stop with Ctrl+C or pass `--once` for a single reading. Claude Code users can configure `python3 "/absolute/path/to/scripts/ai_usage.py" --claude` as their `statusLine` command to record available limits when the status line updates. Preserve any existing status line configuration.

The helper writes available usage percentages, window lengths and timestamps to `~/dashboard-usage.json`. In **Settings → AI usage**, have the user turn on **Show AI usage on Today** and select this local file in their browser. Where available, **Connect file** checks for changes every 10 seconds while the tab is visible. **Import snapshot** reads it once. Select the file again after reloading or reopening the page. Never request keys, login files or transcripts. Leave missing data unavailable.

## Modify the design

Read [the build prompt](PROMPT.en.md) and use the [source repository](https://github.com/Momoai-create/2027-personal-dashboard) to edit `app/planner/`. With Node.js 22.13 or later, run `npm ci` and `npm run check` to build the single-file template. Keep the wide valley on desktop and the dedicated portrait trail on phones. Preserve the shared progress calculation and the hiker’s position along the trail in both views. Changing the language must leave names, amounts, dates, photos and user-entered text intact.

## Verify and deliver

Use a fresh browser profile for testing. Check hiker selection, the nickname, and the scrolling dock at 390 px. Add two to-dos. Checking one should give 50%, checking both should reach the summit, and undoing one should return to 50%. Switch languages, reload, and confirm that all records remain. Deliver the clean HTML and report what you tested. Remind the user to export a backup before switching devices or clearing browser data.
