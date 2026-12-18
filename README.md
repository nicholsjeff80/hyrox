# Lord of the Hyrox

Open on one iPad in landscape while connected. Wait for **Offline ready** in setup, then test sound in Settings. If you add the app to the Home Screen, launch it there online once before relying on the cache. Use one tab throughout.

1. Choose Event for separate runs and stations, Round for combined pairs, or Lap for individual laps. Edit distances and include reps and loads in exercise names. Save a template or repeat the last configuration.
2. Set attendance and reserve spare tiles. Use distinct colors and names. Adjust individual work after setting the shared course.
3. Open the board and start everyone, or select individual starts. Tap anywhere on your tile at each transition. The check and tone confirm acceptance. The default three-second guard also applies immediately after the start.
4. Add late arrivals in spare positions. Confirm expansion if full. Keep the board visible when people approach. Standings and dialogs cover the tap targets while clocks run.
5. Use Undo for corrections, missed boundaries and withdrawals. Enter cumulative elapsed seconds for manual edits. Unknown boundaries exclude the affected splits from awards. Only matching workouts share overall standings. Event comparisons use identical work at the same index.
6. Pause only for group interruptions. Finish everyone locks existing finish times and marks unfinished athletes incomplete. Export results before starting fresh or leaving the session overnight.

Only the current local day is recoverable. Local storage and the offline cache can be cleared by the browser. Templates and preferences are device-specific. Version 1 lap state is separate and cannot supply V2 split history.

## Development

The GitHub app is served directly from public/. The private deployment uses the same assets under dist/. Run node --test engine.test.mjs with modern Node. Serve over HTTPS or localhost. Increment the cache version in sw.js whenever shell assets change. See DEVELOPMENT.md for scope and hardware checks.

## Cloudflare

The existing `hyrox` Worker is connected to GitHub on the `main` branch. Cloudflare Workers Builds runs `node --test engine.test.mjs` before deploying static assets from `public/` using `npx wrangler deploy` and `wrangler.jsonc`. Preview builds are disabled. The production URL is https://hyrox.nichols-jeff80.workers.dev.

To deploy manually from an authenticated Wrangler CLI environment, run `npx wrangler deploy` in the repository root. Check the Worker’s Deployments tab for build status and rollback options.
