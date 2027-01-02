Build a working personal planning website called **2027 Personal Dashboard** for desktop and mobile. At the start of each day, a hiker stands beside a tent. Each time I finish something on my list, the hiker follows the trail a little farther up the mountain. When I finish everything, the hiker reaches the snowy summit and the flag changes color.

Deliver a working website, the full source code, a single HTML file that works offline, and a short guide. If I attach a video or screenshots, use them as references for layout and interaction. If no references are attached, build directly from the specifications below. Draw the landscape and characters in layered SVG so they can move independently. Do not use a screenshot as the background. Start with an empty dashboard, use the local date on the device, and calculate all statistics from real entries.

## First launch

Show a dialog titled “Choose your hiker” with a nickname field and two equally sized character previews. Prefill the field with `name` and accept 1–24 characters. Let me choose “Female,” “Male” or “Upload character,” then select “Open dashboard.” On my next visit, take me straight to Today. I can edit my nickname by clicking it on Today or opening Settings.

Give the female hiker a high ponytail and the male hiker short hair. Give both a trekking pole, backpack, and hiking boots. Use the same illustration style, proportions, and animation detail for both. Clicking the hiker or choosing “Character & colors” in Settings should open the wardrobe, where I can switch hikers. Show the current hiker’s four outfits in a 2 × 2 grid. Check “Match outfit to season” by default. Selecting an outfit and clicking “Wear this” keeps it on as the seasons change. Remember each hiker’s outfit preference separately. Changing a hiker, outfit, or season must preserve tasks and climbing progress.

Use English by default and offer a switch to 简体中文 on the welcome screen and in Settings. Let me switch back to English from the same places. Localize labels, dates, forms, menus, notifications, and accessible names. Preserve all records, including user-entered text and amounts in Chinese yuan, when switching languages. Keep the greeting in English in both versions.

Use medium-weight Fraunces for the greeting, a serif face for headings, and Manrope for body text and numerals. For Chinese, use Songti or Source Han Serif for headings and PingFang or Source Han Sans for body text. Disable font synthesis. Avoid STHeiti and artificial bolding.

## Character images and matching scenery

Open “Character & colors” from the hiker, the palette icon at the bottom of the desktop sidebar or the More menu on phones. Show a live preview. Under Character, offer Upload for PNG, JPG and WebP files up to 20 MB. Resize locally, preserve transparency and trim empty margins. For a plain background, remove only the area connected to the edges so white details inside the drawing survive. Let me toggle Cut out when available, try Circle crop and adjust Size from 75% to 135% in 5% steps. Anchor the bottom of the image to the original trail.

On upload, start with Storybook artwork and From image colors. Draw rounded snowy peaks, soft shapes and hand-drawn outlines. Sample the subject’s dominant and accent colors, ignoring transparency, white backgrounds and black outlines. Make Remix cycle through three combinations. Under Art & colors, also offer Geometric artwork, Seasonal colors, four palettes (Almond tea, Fresh mint, Peach garden and Blueberry) and separate controls for Sky, Peaks, Ground and Accent. Keep seasonal details, changing daylight, readable text and a visible trail in both styles.

Keep the original character colors on upload and show the main colors sampled from the picture as selectable swatches. Let me choose a color, such as the blue of a jacket, and either match it to the landscape season or pick a fixed replacement. Use a slider to widen or narrow the range of similar shades affected. Preview the change while preserving transparency and shading. Keep the original image so I can restore its colors without another upload. Match the character colors across desktop, mobile and the share card.

Save edits only on Apply. Cancel should discard the preview. Switching to a built-in hiker keeps the upload under My image. Reset returns to a built-in hiker, automatic outfits, Geometric artwork and Seasonal colors while retaining the image. Remove image followed by Apply deletes it from the dashboard. Preserve tasks and progress throughout.

## Desktop home page

Design for a 1600 × 900 px viewport. Fill the top 640 px or so with a softly colored valley illustration. The sky stretches from edge to edge above layers of sunlit mountains. Place the main peak slightly right of center. Use geometric facets in different shades to define its snowcap and slopes. A tent stands in the meadow on the left, with a warmly lit cabin on the right. Vary tree sizes enough to distinguish the foreground from the background. Let clouds drift slowly and a wisp of smoke rise from the chimney.

Center the content in a container up to 1200 px wide. Place a frosted-glass sidebar about 200 px wide on the left, 17 px below the top edge. Keep it visible while scrolling. Put a clickable dot-matrix year at the top, followed by Today, Journey, Goals, Content, Money, Health, Review, Calendar, Year, and Vision, in that order. Put season controls, save status, and Settings at the bottom. Highlight the selected page with a rounded background in the season’s dark accent color and a white icon.

Set the main text directly against the sky. At the upper left, show the weekday and date between previous and next arrows. Clicking the date opens a date picker. Below it, set `Good evening,` and `name` on separate lines in a serif face around 58 px. Under the greeting show “My word for 2027 is” followed by the editable word and a pencil icon. Use the current planning year in this line. At the upper right, place three small pills showing the streak, points, and level. Below them, show a progress ring, the number of items completed, the number left to reach the summit, and the time-of-day controls. Float the dashboard assistant button at the bottom right.

Below the mountain, place a full-width monthly review card. On the next row, put Today’s priority on the left and Quick add for to-dos on the right. Follow this with Habits, then place To-dos and Today’s schedule side by side. Give cards 20–28 px corner radii, thin white borders, and soft shadows. Let hints of the meadow, flowers, and leaves show through the translucent cards.

## Mobile home page

At widths of 610 px or less, draw a dedicated portrait landscape based on a 390 × 844 px viewport. Do not zoom in on a crop of the desktop scene. Reuse the same hikers, outfits, cabin, tent, and seasonal trees across both layouts. At tablet widths of 611–920 px, keep the horizontal valley, collapse the sidebar into a menu, and provide quick navigation along the bottom.

- Respect the system safe area at the top. Leave the clock, battery, and signal indicators to the operating system. Use about 16 px of horizontal padding. On the left, place a circular 43 px back button. It goes back through in-app history or opens the dashboard menu when there is no history on Today. On the right, use a translucent dark pill of the same height with three white outline icons for the dashboard assistant, Share progress, and More. From More, I can change the season and lighting, open the wardrobe, choose a planning year, access settings and backups, add a plan, or jump to the last four pages.
- Left-align the weekday and date below the toolbar, as in “Wednesday, December 30, 2026.” Keep the greeting and nickname together on one line at about 32 px on a 390 px screen. Scale down slightly for `Good afternoon,` and long nicknames. Put the word of the year and pencil on the next line. Leave open sky around the text and draw two pale clouds on the right.
- Center the main peak. Keep the summit flag, trail, hiker, and tent visible without scrolling. The portrait SVG uses `viewBox="0 0 390 540"`. Position the tip of the snowcap at `(195,126)`, the start of the grassy slope near `y=414`, the tent at `(86,465)`, and the cabin at `(310,429)`. Place two seasonal trees on the left and two pines of different heights on the right. At sunset, place the sun’s center at `(14,211)` with a radius of 43 so part of the sun falls beyond the left edge.
- Along the base of the mountain, show three pale translucent pills for the streak with a flame icon, points, and level. Tapping the row opens Journey. Swiping up reveals the progress card, then a single column of plans and check-ins. On shorter screens, leave space between the tent and the stats row. As the hiker nears the summit, move the progress bubble to one side if necessary to keep the word of the year readable.
- Fix the bottom navigation to the screen. Use a height of 69 px plus the bottom safe-area inset, a near-white background, and an icon above each label. Show exactly six items at a time. Start with Today, Journey, Goals, Content, Money, and Health. Swiping left to the end reveals Money, Health, Review, Calendar, Year, and Vision. Snap to the nearest item and keep the selected page in view. Use 21 px icons and `clamp(0.7rem, 3vw, 0.78rem)` for the labels, about 11.7 px at 390 px wide. For narrow English screens up to 390 px, allow `clamp(0.64rem, 2.96vw, 0.73rem)` to accommodate longer labels. Keep each label on one line with breathing room on both sides, including “Calendar” in English and “月度回顾” in Chinese. Make the whole button tappable. Use the season’s dark accent, white text, and 17 px rounded corners for the selected item.

## Seasons, light, and outfits

By default, match the season to the date I’m viewing. Also let me lock the landscape to a particular season. Spring runs from March through May, summer from June through August, autumn from September through November, and winter from December through February. Spring brings cherry blossoms and drifting petals. Summer has lush green tree canopies and fireflies. Autumn brings golden slopes and falling maple leaves. In winter, snow settles on the conifers and cabin roof as snowflakes fall.

Use these evening palettes for the default seasonal scenes. In the desktop column, the colors are for the sky, shaded mountain face, meadow, and primary button, in that order. In the mobile column, they are for the sky, distant ridge, ground at the foot of the mountain, completed trail, and active navigation item. The two layouts should evoke the same season.

| Season | Desktop | Mobile | Female hiker | Male hiker |
| --- | --- | --- | --- | --- |
| Spring | `#DDA4BB #755478 #94AA6C #32391E` | `#F0D3D9 #B890A5 #BBC493 #A53247 #595F35` | Cherry windbreaker `#E97786` | Pine shell `#408573` |
| Summer | `#7DBFC6 #386677 #79A96B #133F39` | `#ABDADB #6496A6 #A2C98B #BC5A36 #285548` | Straw hat & tee `#FFF2C7` | Ocean blue tee `#5EACD2` |
| Autumn | `#D78B85 #754361 #CA9348 #492C29` | `#EDB1A0 #AE6C74 #DFB762 #962D32 #763D2C` | Maple sweater `#BB4A36` | Caramel jacket `#C98042` |
| Winter | `#C58CB6 #645180 #B3C5D8 #34314D` | `#E9CADA #A896BD #E1E7F1 #B23759 #494362` | Berry puffer `#CE4770` | Indigo puffer `#5365AD` |

Make lighting independent of the season so all 16 combinations work. In Auto mode, follow the device’s local time. Morning begins at 5 a.m., Day at 9 a.m., Evening at 5 p.m., and Night at 8 p.m. Add a soft mist in the morning, a bright blue sky by day, and a warm glow in the evening. At night, show a crescent moon, stars, and lit windows. Lighten text over the night sky and keep dark text inside the glass cards. Use `#F68D8B` for the completed trail on mobile at night. Fade between settings over about 0.35 seconds.

In Auto mode, use `Good morning,` from 5 a.m. until noon, `Good afternoon,` from noon until 5 p.m., and `Good evening,` at all other times. When lighting is chosen manually, use the morning greeting for Morning, the afternoon greeting for Day, and the evening greeting for both Evening and Night. Read the local clock immediately when switching back to Auto.

## Climbing animation and scoring

Allow one top priority per day. Count that priority, each to-do, each habit due that day, and each workout as one item apiece. Exclude skipped habits, events, reminders, goal steps, and scheduled posts from climbing progress. Show 0% if there are no eligible items. Otherwise, divide completed items by total eligible items and round to the nearest whole percent. Cap the result at 99% until every item is complete. Only then should the hiker reach the summit.

Use `viewBox="0 0 3024 1280"` for the desktop trail. Space 93 white dots evenly along the curve, gradually reducing their size toward the summit. Change completed dots to the season’s accent color. The four flags change color at 23%, 50%, 75%, and 100%. Use this path.

```text
M1387 1138
C1576 1153 1752 1117 1745 1041
C1741 986 1390 988 1397 903
C1402 809 1680 842 1676 756
C1673 702 1481 719 1485 659
C1488 605 1594 593 1578 551
C1558 512 1540 489 1542 433
```

Use `viewBox="0 0 390 540"` for the mobile trail. Draw 75 white dots along the path and replace the completed portion with a continuous line about 4 px wide with rounded caps. Change the flag colors at 17%, 59%, 77%, and 100%. Assign the starting point and the endpoints of the next seven curves to 0%, 22%, 40%, 54%, 65%, 77%, 88%, and 100%, respectively. Interpolate by arc length within each segment. At 40%, the hiker should face left with both feet on the bend at `(179,380)`.

```text
M122 461.5
C190 460 276 448 277 418
C279 400 230 395 179 380
C122 364 145 340 201 321
C235 309 260 302 253 291
C251 262 175 264 171 237
C164 216 227 213 218 193
C210 166 199 162 199 126
```

Apply the same coordinate transform to the hiker’s feet, trail, and flags. Show a white percentage bubble above the hiker. Animate the hiker’s steps and retrace the same trail when I undo a check-in. Normalize progress to a value between 0 and 1. Use `410 + 1450 × abs(newProgress − displayedProgress)` milliseconds for each animation, easing in and out. If I check off several items quickly, start each new movement from the current onscreen position. At the top, have the hiker wave, release confetti, and change the bubble to “Summit!” Respect the system’s reduced-motion preference and provide a switch to disable animation in Settings.

Award 10 points per to-do or habit, 15 per workout or goal step, 20 each for the top priority and the day’s summit, 25 per published post, 50 per completed monthly review, and 100 per goal reached. Recalculate from the records that still qualify. Undoing an item removes the corresponding points. Reaching the summit repeatedly on the same day earns only one summit bonus. Level 1 starts at 0 points, level 2 at 50, and level 3 at 150. The threshold for level `n` is `25 × (n − 1) × n`.

Completing a priority, to-do, habit, workout, or goal step, or publishing a post, counts as a check-in. Count consecutive local calendar days with at least one check-in. Count each date once and ignore future dates. Until I check in today, keep my streak through yesterday.

## Ten pages that share the same records

| Page | Required interactions |
| --- | --- |
| Today | Browse dates, jump back to today, edit the word of the year, set a top priority, and quickly add a to-do for today, tomorrow, or a chosen date. Let habits repeat on selected weekdays and allow individual days to be skipped. Show events, reminders, workouts, goal steps, and scheduled posts in the schedule. Tapping the progress card scrolls to the plan list. |
| Journey | Draw 13 peaks from December of the previous year through December of the planning year. Each peak’s height represents the proportion of days with check-ins that month. Select a month by tapping its peak, then tap the month to open Calendar. Tap the level ring to view daily points. Show the current and longest streaks, summit count, and milestones. Let me record small wins worth remembering. |
| Goals | Set a target quantity, unit, and due date. Sum completed steps and update the progress bar. “Plan next step” puts a step on the calendar. Checking it off updates the linked goal. |
| Content | Create four columns named Idea, In progress, Ready, and Published. Support editing the title, platform, body, and date. Move cards by dragging on desktop or choosing a stage from a menu on mobile. Show dated posts on the calendar. |
| Money | Track income and expenses by month, set a budget, filter by category, show the net balance and the amount left or overspent, and export CSV. Store amounts as integer fen, with 100 fen to one yuan. Keep the same currency in both languages. |
| Health | Record daily mood, sleep, steps, weight, water, notes, and workouts. Let me adjust my water goal and view trends. Share each workout with Today so checking it off on either page counts only once. |
| Review | Summarize the month’s check-ins, workouts, posts, goals, and finances. Ask which moments I want to remember, what I would do differently, and what I want to do next month. Save as I type and let me turn next month’s plan into a to-do. Editing a finished review must never award points twice. |
| Calendar | Switch between month, week, and day views. Filter by events, reminders, to-dos, habits, goals, content, money, and workouts. Choose a date to inspect and edit its entries. Keep the mobile week view compact. |
| Year | Show a calendar heatmap of the entire year. Select a date to open that day. Switch years, edit the word of the year, and write a letter to myself. By default, start planning for the next year each December. Allow a specific planning year to be pinned. |
| Vision | Choose a built-in illustration or upload a photo. Edit text, reorder cards, and delete them. Link a card to a goal and show its progress as it changes. |

Use device-local calendar dates. Support daily, weekday, weekly, monthly, and yearly repeats, with an optional end date. When editing, let me change just one occurrence or the whole series. When deleting, also offer this occurrence and all later ones. For an item scheduled on the 31st, use the last day of shorter months and resume the 31st when available. Let me start the week on Monday or Sunday. Reminders work while the dashboard is open. Request permission before showing system notifications.

The dashboard assistant should search records by date, title, or note. Selecting a result opens the relevant page or editor. I should also be able to turn a sentence into a to-do directly. On mobile, “Share progress” creates a 1170 × 1968 px PNG with only the selected date, current scenery, active character (including an uploaded image), and progress. Omit my nickname, task details, finances, and health records. Let me save the image and invoke the system share sheet myself where supported. Otherwise, offer to copy my progress.

## Optional AI usage

Keep this off by default. After enabling it, I explicitly choose a local `dashboard-usage.json` file in my browser. For Codex and Claude Code separately, show the available windows, percentage used, last update and known reset times. Where supported, “Connect file” checks for changes every 10 seconds while the page is visible. “Import snapshot” reads the file once. Ask me to select the file again after reloading or reopening the page. Explain missing, invalid or stale data and never invent percentages. Stop reading when disabled. Never request keys, login files or conversations. Exclude usage data from share cards and planner backups.

Provide an optional local helper at `scripts/ai_usage.py`. Running `python3 scripts/ai_usage.py` should query the signed-in Codex CLI every 60 seconds. Support `--once` for one reading. For Claude Code, accept quota data from standard input with `--claude` when the user configures the helper as a `statusLine` command. Write only window lengths, usage percentages and timestamps to `~/dashboard-usage.json`, preserving readings from the other provider. The rest of the dashboard must work independently of the helper.

## Storage and delivery

Give the dashboard its own storage keys. Keep text, preferences, and completion records in `localStorage` and vision board photos in `IndexedDB`. Show the true save status. On failure, preserve the original data and tell me what I can do next. Include vision board photos, scenery settings and the saved character image in JSON backups, even when a built-in hiker is active. Load older backups with the original landscape when these settings are absent. On import, validate the format version, dates, duplicate IDs, and image data. Show the number of records and wait for confirmation before replacing anything. A damaged backup must leave the current dashboard intact.

Run locally by default, without requiring sign-in or uploading records to external services. Briefly explain how to resume in the same browser and how to transfer a backup to another device. Embed all necessary scripts, styles, illustrations, and fonts in the offline HTML. Make every page usable from an empty state, give every button a working action, and offer confirmation or undo for significant deletions.

## Test the finished dashboard before delivery

1. Start with a blank dashboard, choose a hiker, and change the nickname. Create one top priority, one habit, and one event. Complete the priority and check for 50% progress and 20 points. Complete the habit to reach the summit with 50 points. Undo the habit and verify a return to 50% and 20 points. Complete it again and confirm the total is still 50 points.
2. On another day, create five eligible items and complete two. On mobile, verify that the hiker stands at the 40% bend with a solid line behind and white dots ahead. Cycle through the seasons and lighting modes and try outfits for both hikers. Switch to Simplified Chinese and back to English. Refresh and verify that the nickname, entries, outfit preferences, and progress are intact.
3. Create a monthly event on the 31st. Check February in a regular year and a leap year, then check March. Edit one occurrence and verify that the rest of the series stays unchanged.
4. Upload a photo to a vision card, export a backup, and restore it in a clean environment. Check the photo, records, and linked goal. Test a character on a plain background, Cut out, color matching, manual colors and the share card. Select a character color, try seasonal and fixed replacements, adjust the range and restore the original colors. Verify that the original image is intact. Switch to a built-in hiker, back up and restore, and confirm My image still works. Remove the image and refresh to verify removal. Try a damaged backup and confirm the original records remain intact.
5. Open every page at 1600 × 900, 390 × 844, and 320 × 568 px. Verify that I can swipe the bottom bar all the way to Vision, that form submit buttons remain accessible, and that the summit bubble and word of the year never overlap. Disconnect from the network, open the single HTML file, and add and save a new to-do.
6. Verify AI usage is off by default. Turn it on, select a valid file, compare the readings, refresh, and try a damaged file. Disable the feature and verify that file updates stop and the dashboard still works.

Fix any problems you find before delivery. Report which checks actually passed and which you could not run in your environment.
