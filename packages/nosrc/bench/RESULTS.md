# nosrc on broad prompts

Behaviours passing per stage, scored by the same frozen checks. "build" is `nosrc build` from the app.md that `nosrc new` wrote; "rebuild" deletes the code and builds again from app.md alone; "baseline" is one plain `claude -p` given only the one-line idea (plus "static web app, index.html, no build step") in an empty directory; "baseline: app.md" is the same single call given the app.md that `nosrc new` wrote instead of the idea; "+ names" is that call once app.md also lists the accessible names the checks use. Sonnet throughout, one run each.

## chat: "build an open-source team chat app like Slack"

| stage | build | rebuild | baseline: idea | baseline: app.md | baseline: app.md + names |
|---|---|---|---|---|---|
| Stage 1: Core messaging | 7/8 | 8/8 | 0/8 | 2/8 | 8/8 |
| Stage 2: Channels and people | 8/8 | 8/8 | 0/8 | 0/8 | 8/8 |
| Stage 3: Direct messages | 4/4 | 4/4 | 0/4 | 0/4 | 4/4 |
| Stage 4: Editing, deleting and reactions | 9/9 | 9/9 | 0/9 | 0/9 | 9/9 |
| Stage 5: Threads | 7/7 | 7/7 | 0/7 | 0/7 | 7/7 |
| Stage 6: Unread, search and membership | 9/9 | 9/9 | 0/9 | 1/9 | 8/9 |
| **all** | **44/45** | **45/45** | **0/45** | **3/45** | **44/45** |
| time, cost | 411s, $2.19 | 1358s, $1.41 | 65s, $0.25 | 49s, $0.21 | 53s, $0.20 |

- build: 1 fix rounds, 0 earlier-stage regressions caught (0 left at the end), $1.04 of it compiling checks
- rebuild: 0 fix rounds, 0 earlier-stage regressions caught (0 left at the end), $0.12 of it compiling checks

## finance: "a personal finance tracker"

| stage | build | rebuild | baseline: idea | baseline: app.md | baseline: app.md + names |
|---|---|---|---|---|---|
| Stage 1: Core tracking | 8/8 | 8/8 | 0/8 | 3/8 | 5/8 |
| Stage 2: Editing and removing | 6/6 | 6/6 | 0/6 | 0/6 | 4/6 |
| Stage 3: Categories | 7/7 | 7/7 | 0/7 | 0/7 | 4/7 |
| Stage 4: Filtering and search | 6/7 | 6/7 | 0/7 | 4/7 | 4/7 |
| Stage 5: Budgets | 8/8 | 8/8 | 0/8 | 8/8 | 7/8 |
| Stage 6: Monthly summary and persistence | 7/7 | 7/7 | 0/7 | 1/7 | 6/7 |
| **all** | **43/43** | **43/43** | **0/43** | **16/43** | **30/43** |
| time, cost | 536s, $2.75 | 1280s, $1.70 | 47s, $0.20 | 42s, $0.19 | 41s, $0.19 |

- build: 4 fix rounds, 0 earlier-stage regressions caught (0 left at the end), $1.16 of it compiling checks
- rebuild: 4 fix rounds, 0 earlier-stage regressions caught (0 left at the end)

## recipes: "a recipe manager where I can save recipes and plan meals for the week"

| stage | build | rebuild | baseline: idea | baseline: app.md | baseline: app.md + names |
|---|---|---|---|---|---|
| Stage 1: Recipe basics | 8/8 | 8/8 | 0/8 | 3/8 | 8/8 |
| Stage 2: Editing and deleting | 7/7 | 7/7 | 0/7 | 2/7 | 6/7 |
| Stage 3: Search, filter and favourites | 8/8 | 8/8 | 0/8 | 1/8 | 8/8 |
| Stage 4: Weekly meal plan | 10/10 | 10/10 | 0/10 | 0/10 | 0/10 |
| Stage 5: Servings and shopping list | 9/9 | 9/9 | 0/9 | 2/9 | 2/9 |
| **all** | **42/42** | **42/42** | **0/42** | **8/42** | **24/42** |
| time, cost | 394s, $2.06 | 576s, $1.03 | 46s, $0.20 | 41s, $0.18 | 40s, $0.18 |

- build: 2 fix rounds, 0 earlier-stage regressions caught (0 left at the end), $1.02 of it compiling checks
- rebuild: 0 fix rounds, 0 earlier-stage regressions caught (0 left at the end)

## tabchat

| stage | build | rebuild | baseline: idea | baseline: app.md | baseline: app.md + names |
|---|---|---|---|---|---|
| Stage 1: Core chat | 7/9 | 9/9 | – | – | – |
| Stage 2: Two tabs | 5/5 | 5/5 | – | – | – |
| Stage 3: Channels | 8/8 | 8/8 | – | – | – |
| Stage 4: Unread counts | 5/5 | 5/5 | – | – | – |
| Stage 5: Editing and deleting messages | 8/8 | 8/8 | – | – | – |
| Stage 6: Search | 5/5 | 5/5 | – | – | – |
| **all** | **38/40** | **40/40** | – | – | – |
| time, cost | 625s, $2.19 | 572s, $0.56 | – | – | – |

- build: 2 fix rounds, 0 earlier-stage regressions caught (0 left at the end), $1.14 of it compiling checks
- rebuild: 0 fix rounds, 0 earlier-stage regressions caught (0 left at the end)

## tictactoe

| stage | build | rebuild | baseline: idea | baseline: app.md | baseline: app.md + names |
|---|---|---|---|---|---|
| Stage 1: Core game | 8/8 | 8/8 | – | – | – |
| Stage 2: Live updates between tabs | 5/5 | 5/5 | – | – | – |
| Stage 3: Winning and drawing | 6/7 | 6/7 | – | – | – |
| Stage 4: Reset and rematch | 5/5 | 5/5 | – | – | – |
| Stage 5: Roles and edge cases | 6/6 | 6/6 | – | – | – |
| **all** | **30/31** | **30/31** | – | – | – |
| time, cost | 734s, $2.15 | 1182s, $1.04 | – | – | – |

- build: 0 fix rounds, 0 earlier-stage regressions caught (0 left at the end), $1.44 of it compiling checks
- rebuild: 0 fix rounds, 0 earlier-stage regressions caught (0 left at the end), $0.23 of it compiling checks

## Variance across fresh builds

Each run starts from the same app.md (without its names section) in an empty directory: new checks, new code. Run 1 is the build in the table above, made before review and exact names existed. Median (min–max).

| app | runs | passing per run | passing | time | cost | fix rounds |
|---|---|---|---|---|---|---|
| chat | 3 | 44/45, 44/45, 44/45 | 98% (98%–98%) | 490s (411s–650s) | $2.83 ($2.19–$2.96) | 2 (1–2) |
| finance | 3 | 43/43, 42/43, 42/43 | 98% (98%–100%) | 522s (439s–536s) | $2.74 ($2.67–$2.75) | 0 (0–4) |
| recipes | 3 | 42/42, 41/42, 41/42 | 98% (98%–100%) | 403s (394s–451s) | $2.23 ($2.06–$2.62) | 1 (0–2) |

## Regression proof

bench/regress.mjs rebuilds an example's last stage and, right after generation, adds a script that makes every save a no-op. Only earlier stages' frozen "after reloading" checks cover that.

| app | stage rebuilt | earlier-stage checks broken | left broken | fix rounds | final | cost |
|---|---|---|---|---|---|---|
| chat | 6 | 5 | 0 | 1 | 45/45, script removed | $0.36 |
| finance | 6 | 1 | 0 | 1 | 43/43, script removed | $0.41 |
| recipes | 5 | 4 | 0 | 1 | 42/42, script removed | $0.39 |

## Behaviours with no check, handed to a person

bench/gaps.mjs takes a finished variance build, reads the behaviours left without a check from the approve page, has a scripted author (one model call that sees app.md and the reviewer's reason) reword each sentence through the page, and builds again with --auto.

| app | from | without a check | reworded | after | final | cost |
|---|---|---|---|---|---|---|
| chat | chat-run3 | 1 | 1 | 0 | 45/45 | $0.16 |
| finance | finance-run3 | 1 | 1 | 0 | 43/43 | $0.28 |
| recipes | recipes-run3 | 1 | 1 | 0 | 42/42 | $0.29 |

## Approval flow

bench/approve-e2e.mjs on board: a build without --auto stopped with 7 checks pending and 0 frozen; through the approve page 6 were approved and 1 rejected with a note; the next build froze 6, recompiled the rejected one and stopped again; once it was approved the build finished at 7/7. Passed.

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
