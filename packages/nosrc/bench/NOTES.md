## How to read it

- Per-stage cells are the state at the end of that stage. Finance stage 4 shows 6/7 in build and rebuild because its search check was wrong (it expected "DECAF" to match "cof"); the fix loop spent 3 rounds on it each time and the app was bent to pass it in stage 5. `nosrc review` found it afterwards; it was recompiled correctly and the app passes 43/43 against the corrected check.
- The chat build's 45th check was rejected by the black-box lint (it used CSS `option:checked`) and never retried; the retry added afterwards compiled it during the rebuild.
- Rebuild times are inflated: the three rebuilds and a build ran at the same time. Cost is not affected.
- All baselines are scored with exact-name checks. "baseline: app.md" for chat and finance was re-run for that.
- No build regressed an earlier stage on its own, so bench/regress.mjs seeds one (see Regression proof): it was caught and repaired every time.
- Blank page against the chat checks: 0/45. Chat checks run 3 more times against the build: 45/45 each time.

## What the numbers say

- `nosrc build` from a one-line idea reached 44/45, 43/43 and 42/42 behaviours for about $2-3 and 6-9 minutes, and a rebuild from app.md alone matched it for $1-1.7.
- A single `claude -p` from the idea scores 0 on every app. That is not "it built nothing": it built a working chat app, with its own names. The frozen checks are a contract on names as well as behaviour, so an app built without app.md cannot be compared on them.
- Given app.md, the single call scored 3/45, 16/43, 8/42. Most failures were names the checks had copied from nosrc's own build that app.md never states (a list named "Messages") and substring name matches ("Category" also matching "Filter by category"). With the names written into app.md and exact-name checks: 44/45, 30/43, 24/42. So for chat, almost all of nosrc's advantage over one call was the spec plus its names; for finance and recipes the staged check-and-fix loop is still worth 13 and 18 behaviours.
- Across 9 builds every behaviour that had a frozen check passed. Each miss in runs 2 and 3 is a behaviour with no check at all: the app-blind reviewer rejected its check twice because the sentence is vague ("shows its ingredients" without saying which, "fills the form with that transaction's values"). That is the reviewer doing its job, but the gap should go back to a person: reword the sentence, or approve a check by hand.
- Cost and time vary about 20% between runs; pass counts barely move.

## An app with its own server (tabchat)

"a team chat with a tiny local server so two browser tabs see each other's messages": `nosrc new` wrote 40 behaviours, 15 of them across two tabs. (Commit fdc59ea says 14; the correct count is 15, behaviours whose sentence mentions a tab.) The builder wrote `server.mjs` (plain Node, no packages), and every check got its own fresh server process with empty data; 14 checks open a second tab with `newPage()`. The build reached 38/40 (625s, $2.19); both misses were checks the reviewer rejected, and every two-tab behaviour passed. Without `server.mjs` the same build passes 4/40 (1 of the 15 two-tab checks). The rebuild from app.md alone, which also froze the 2 missing checks, reached 40/40. A network drop stopped it in stage 4, so it was finished with `nosrc build`, and the time and cost of its stages 1-3 were not recorded. The tabchat row has no baselines.

## Live updates (tictactoe)

"a two-player tic-tac-toe where two browser tabs play each other live, the server pushing each move with server-sent events": 31 behaviours, 17 across two tabs, and 25 checks open a second tab. The build reached 30/31 (734s, $2.15) and the rebuild 30/31 ($1.04). The miss has no check: "visibly highlighted" winning squares, where the check compiler compared a background colour the spec never states and the reviewer rejected it.

Both builds polled the server (every 1000ms, then 700ms) even though the spec says the server pushes. No check could tell, because the sentences said "within a few seconds" and black-box checks only see what happens and when. Rewording the two move behaviours to "within 300 milliseconds" made both fail against the polling build. One fix round then added a server-sent events endpoint and an EventSource in the page, and the build passed 31/31 ($0.47; bench/results/tictactoe-live.json). If an app needs push, the spec has to state a latency a person can observe, not name the mechanism.

## Timing checks and flakiness (tictactoe-live)

`bench/flaky.mjs` runs an app's frozen checks repeatedly against a build, with no model calls. The push build of tictactoe-live, which has two "within 300 milliseconds" checks, passed 620/620 check runs over 20 runs idle and 620/620 over 20 runs with all 12 cores busy. Nothing flaked.

The real risk was the other way round: a timed check passing on the wrong mechanism. Against the polling build, the top-left move check passed 0/20, but the center move check passed 3/20, by luck. Timed behaviours (a bound in milliseconds) now run their check three times and must pass all three. With that, the polling build passed 0/20 on both, and the push build still passed 620/620 under load. The stated bound is unchanged.

## Author-decided text (Pancakes)

Quoted text in app.md is the author's decision. `bench/author-text.mjs` reworded the vague Pancakes behaviour to quote ingredients the app never showed ("Buckwheat flour", "Oat milk", "Maple syrup") and rebuilt. The reviewer accepted the check, which asserts all 6 quoted texts. The check failed against the old build and passed after one fix round changed the app's sample data: 42/42, $0.27.
