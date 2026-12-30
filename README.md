# CF Recap 2026

[Open CF Recap](https://cf-recap.vercel.app)

**Your year in wrong answers.** Enter a Codeforces handle for a 2026 recap. Add a rival to compare stats side by side. Solo cards advance every 6 seconds and rival rounds every 8 seconds. Tap or click a card to advance. Hold to pause and release to resume. Space toggles autoplay. Switching tabs pauses the timer. Swipe, tap Next or Back, or use the arrow keys to skip. Cards stop advancing at the scorecard. Save the final scorecard as a 1080 × 1920 PNG.

The homepage plays the party loop quietly. If autoplay is blocked, tap, click or press a key to start it. The loop continues while your recap loads. It gets louder for solo stories or crossfades into the battle music for rivals. Rivals get distinct win and draw sounds and a victory fanfare for a decided match. Music fades during pauses and long presses. Both scorecards crossfade into a quiet retro celebration loop behind the final sound effect. The speaker icon mutes all music and effects. The preference lasts until refresh. There is no microphone access or external audio service.

## Run locally

Use Node.js 22.17 or a compatible newer version and npm.

```sh
git clone https://github.com/flexxy-07/cf-wrap.git
cd cf-wrap
npm ci
npm run dev
```

Open the local address printed by Vite. The app uses React, Tailwind CSS and a bundled Bricolage Grotesque font. No environment variables or API keys are required.

## Test

```sh
npm test
npm run build
npm run test:e2e
```

The unit tests use mock data. The Playwright tests require Google Chrome and serve the production build on 127.0.0.1 port 42726. They intercept API requests for the solo and versus flows. Rebuild after source changes.

To also check live browser access to both Codeforces endpoints with the public handle tourist, run this in PowerShell after building.

```powershell
$env:CF_LIVE='1'
npm run test:e2e
Remove-Item Env:CF_LIVE
```

## Deploy to a static host

1. Run `npm ci` and `npm run build`. Check the result locally with `npm run preview`.
2. Publish the contents of `dist/` together, preserving the assets directory. For a Git-connected host, choose the repository root, build command `npm ci && npm run build`, and output directory `dist`.
3. Serve over HTTPS. Relative asset paths support subdirectories. If the host sets a Content Security Policy, allow connections to `https://codeforces.com`. Disable any hosting analytics or injected scripts.
4. Test a public handle from the deployed origin. If the browser reports a CORS block, stop and report the origin and browser error. The app has no proxy or backend.

## Privacy and API behavior

Handles stay out of the page address. The browser sends them as query parameters only to Codeforces `user.status` and `user.rating`. Requests omit credentials and referrer, bypass the HTTP cache and wait 2.1 seconds after each response before the next request. Submissions load newest first in batches of 5,000 until the year boundary or the end of history.

Results live in memory until restart or refresh. The app uses no storage APIs, cookies, analytics, authentication or AI services. Canvas renders the PNG on the device. Only the user-initiated download saves a copy.

## Counting rules

- Submission times and rating update times use the viewer’s local calendar year. Peak hour uses local time. The streak counts consecutive local days with at least one submission. Tied peak hours, hardest solves and favorite tags show up to two entries and the number of remaining ties.
- An accepted problem counts once. Each of its public tags gets one vote. Hardest solve uses the highest available problem rating.
- The villain has the most failed attempts, excluding pending and skipped submissions. Any acceptance that year marks it beaten.
- Disappearance shows the longest run of completed local days without submissions, including days before the first submission and after the last. It stops at yesterday or December 31, 2026, whichever is earlier. The earliest equal-length run is shown. Missing cards are skipped. Zero solves and zero timeouts have their own messages.
- Rank uses the last known rating through 2026. If there were no rated contests in 2026, the scorecard labels the previous rank as carried over. Rating change runs from the first old rating to the final new rating. With no rated contests in 2026, the recap uses zero change for comparisons. Unrated means there is no rating history through 2026.
- Most unique solves wins, followed by hardest rated solve (zero if absent), then rating change. An exact tie is a draw. Roasts and predictions use fixed rules.

## Rival rounds

A crown marks each round winner. Higher counts win for submissions, solves, peak-hour activity and favorite-tag solves. Higher difficulty wins for the hardest solve. Fewer failures on the most retried problem, fewer timeouts, a shorter longest break and a smaller worst rating loss win their rounds. Ties are draws. Missing rating or tag data can leave a round unscored. Prophecy is a bonus round.

Round crowns are for fun. The final scorecard still uses unique solves, hardest solve and rating change in that order.
