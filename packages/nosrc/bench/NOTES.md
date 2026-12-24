## How to read it

- Per-stage cells are the state at the end of that stage. Finance stage 4 shows 6/7 in build and rebuild because its search check was wrong (it expected "DECAF" to match "cof"); the fix loop spent 3 rounds on it each time and the app was bent to pass it in stage 5. `nosrc review` found it afterwards; it was recompiled correctly and the app passes 43/43 against the corrected check.
- The chat build's 45th check was rejected by the black-box lint (it used CSS `option:checked`) and never retried; the retry added afterwards compiled it during the rebuild.
- Rebuild times are inflated: the three rebuilds and a build ran at the same time. Cost is not affected.
- Baselines are scored with the checks as they are now (exact names), except chat and finance "baseline: app.md", scored before that change and not re-run (their app directories were reused for the names runs).
- No earlier-stage regression happened in any run, so regression detection is wired up but unproven here.
- Blank page against the chat checks: 0/45. Chat checks run 3 more times against the build: 45/45 each time.

## What the numbers say

- `nosrc build` from a one-line idea reached 44/45, 43/43 and 42/42 behaviours for about $2-3 and 6-9 minutes, and a rebuild from app.md alone matched it for $1-1.7.
- A single `claude -p` from the idea scores 0 on every app. That is not "it built nothing": it built a working chat app, with its own names. The frozen checks are a contract on names as well as behaviour, so an app built without app.md cannot be compared on them.
- Given app.md, the single call scored 4/45, 13/43, 8/42. Most failures were names the checks had copied from nosrc's own build that app.md never states (a list named "Messages") and substring name matches ("Category" also matching "Filter by category"). With the names written into app.md and exact-name checks: 44/45, 30/43, 24/42. So for chat, almost all of nosrc's advantage over one call was the spec plus its names; for finance and recipes the staged check-and-fix loop is still worth 13 and 18 behaviours.
