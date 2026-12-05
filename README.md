# CreatorKit — Plan Your Next Video Like a Pro

A calm studio wall for YouTube creators. One page holds the whole month: what to post, what to say first, and what to check before you hit publish.

**Live:** https://abhiramunni.github.io/creatorkit/

## What it does

- **Content calendar** — December 2026 month grid (with month navigation). Tap any day to schedule a video with a title, format and hook. Planned days get a gold dot; today is highlighted.
- **Today's shoot card** — shows today's scheduled video (or the next one, with days to go) next to your upload-checklist progress ring.
- **Idea bank** — every idea moves through five stages: Idea → Scripted → Shot → Edited → Posted. Filter by stage, tap the arrow to move an idea forward, add new ideas in one line.
- **Series tracker** — keep multi-episode series alive. Each card shows the next episode number, episodes posted, and the hook it hangs on. Tap **+1 episode posted** when one goes live; pause and resume a series any time.
- **Hook deck** — 12 proven opening lines with examples (question hooks, bold claims, "I tried X for 30 days"…). Tap a card to copy the hook into your script.
- **Upload checklist** — 8 pre-publish checks (thumbnail, title length, first-3-seconds hook, description, captions, end screen, pinned comment, timing) with a progress ring. Reset it for the next video in one tap.
- **Analytics log** — log each posted video's views and new subscribers. Totals and your best video update themselves — no spreadsheet needed.
- **Six plain-language guides** — hooks, retention, thumbnails, Shorts vs long-form, best posting times in India, consistency.
- **Your data stays yours** — everything is saved in localStorage on your device. No account, no uploads, no tracking. Copy a plain-text creator summary, remove the sample content, or erase everything (two-tap).

## Sample content

The app ships with sample content so you can see it working straight away: a zombie series at Ep 13, a paused baby-comedy series, a robot Short waiting on framing fixes, five ideas, four scheduled December videos and three logged videos (19,370 views, +145 subscribers). Tap **Remove sample content** in the footer for a clean wall.

## Design

Warm editorial palette (ivory paper, espresso ink, bronze/amber/terracotta), Fraunces + Inter, a 4-second cinematic intro with tap-to-skip (quick version on return visits), a 3-step onboarding tour, and slow Ken Burns drift on the golden-hour studio photography.

## Tech

Single self-contained `index.html` — no backend, no build step, no dependencies beyond Google Fonts. Open it in any modern browser, or serve it with any static host.

## QA

81/81 headless jsdom assertions pass (see `qa-test.js`), `node --check` clean, zero uncaught JS errors. Hand-verified maths: checklist 5 of 8 = 63%; seeded analytics 4,820 + 12,400 + 2,150 = 19,370 views and 38 + 96 + 11 = +145 subscribers; December 2026 starts on a Tuesday (2 blank cells, 31 days).

## License

MIT — see `LICENSE`.
