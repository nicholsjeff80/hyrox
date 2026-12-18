# Lord of the Hyrox V2 development plan

## 1. Prepare the workout
Use one landscape iPad with a 3 by 2 default board. Choose 1–12 athletes, names, distinct colors and an even capacity from 2 to 12. Keep positions stable, including finishers and withdrawals. Confirm expansion to the next size, preserving rows where possible. Never shrink during a workout. Validate larger grids on hardware.

Event mode alternates a run and a station. Round mode records the combined pair. Lap mode counts individual laps (default 12). Start with eight editable HYROX rounds. Allow reordering, name, distance, reps and load edits. Save named templates and repeat the last configuration without identities. Allow modifications per athlete before starting or on entry. Keep event identities tied to their position and actual prescribed work.

## 2. Time and signal
Start everyone together after 0, 3, 5 or 10 seconds or use individual first taps. Late additions start from their first tap. A fixed tile shows name, current event, split clock, total, checkpoint rank and gap, next event and progress. Use high contrast, separated tiles, no board scrolling and a compact protected toolbar. Handle initial contact, simultaneous independent touches and keyboard activation. Ignore duplicates per athlete for three seconds by default. Flash white, confirm with a large check for one second, play a distinct pitch and optionally speak the next event. Offer volume, mute, test, countdown, duplicate and finish cues. Request wake lock while visible.

Use elapsed wall time minus shared pauses. Confirm pause, block timing until a three-second restart countdown ends. No individual pause. Lock finishers. Allow DNF with completed splits retained. End the session automatically or confirm Finish Everyone, preserving finish times and marking incomplete athletes separately.

## 3. Corrections and competition
Undo the selected athlete’s last tap. Recover a missed boundary at the next tap or after recording it. Preserve the combined duration, exclude unknown splits and support manual elapsed checkpoint edits with chronological validation. Retain correction history for the day. Keep total eligibility if the combined time is known.

Use equivalent completed checkpoints, personal elapsed time and matching work for provisional rankings. Keep late arrivals visible at earlier checkpoints. Group modified workouts separately for totals, and compare identical individual events across groups. Keep the leaderboard separate from the touch board. Show finish order, gaps, cumulative run and exercise totals, fastest splits, consistency, comeback, closing run, pace, fatigue, cumulative chart and event matrix. Hide unavailable statistics. Export CSV or a shareable image.

## 4. Storage and release
Keep everything on one device. Save on each change. Offer same-day recovery or a clean start. Clear previous-day workout data on opening, retaining preferences and templates only. No accounts, sync, athlete profiles or historical comparisons. Cache the application after first online use. Export before clearing. The old lap board cannot supply missing split timestamps. Upgrade between sessions.

Check timing math, mixed starts, missed taps, ranking groups, pauses, DNF, locking, corrections, recovery, exports, responsive boards and offline resources. Ship the same static assets to GitHub public/ and the private deployment. Verify deployment status. On the actual iPad test glancing sweaty taps, two users at once, sound audibility, screen wake, offline relaunch, readability and the largest board before competition. Roll back via prior Git commit if needed.
