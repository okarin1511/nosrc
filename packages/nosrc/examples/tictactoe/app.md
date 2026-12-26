# Live Tic-Tac-Toe

A two-player tic-tac-toe where two browser tabs play each other live on one machine. A tiny local server ships with the app, keeps the shared game, and pushes every move to all open tabs as it happens, so the other tab updates without reloading. Each tab picks its own current user from a few named sample people. A fresh visit means a fresh server with no games. The feel is simple, clean and friendly.

## Pages

- Game page: a "Playing as" switcher to choose the current user, a "Join as X" button and a "Join as O" button, a status line, a 3 by 3 board of nine squares, a "Reset game" button, and a "Scoreboard" heading with each player's wins and a draws count.

## Data

- Player: a name. The sample people are "Alice", "Bob" and "Carol".
- Game: nine squares each empty, "X" or "O"; which person plays X; which person plays O; whose turn it is; the result (in progress, a winner, or a draw).
- Scoreboard: wins for each of the three sample people, and a count of draws.

## Behaviors

### Stage 1: Core game
- On a fresh visit the "Playing as" switcher shows "Alice", the board has nine empty squares, the status line shows "Waiting for players", and the "Scoreboard" shows "Alice: 0", "Bob: 0", "Carol: 0" and "Draws: 0".
- The "Playing as" switcher offers "Alice", "Bob" and "Carol", and choosing "Bob" makes the page show "Playing as Bob".
- After choosing "Alice" and clicking "Join as X", the status line shows "Waiting for opponent" and the "Join as X" button is no longer available.
- After "Alice" joins as X and "Bob" joins as O in the second tab, both tabs show the status line "Alice's turn (X)".
- After both players have joined, clicking an empty square as "Alice" puts "X" in it and the status line shows "Bob's turn (O)".
- Clicking a square that already holds a mark leaves it unchanged and does not change whose turn it is.
- Clicking a square as "Bob" while the status line shows "Alice's turn (X)" does nothing and the square stays empty.
- Before both players have joined, clicking a square does nothing and the squares stay empty.

### Stage 2: Live updates between tabs
- After "Alice" (X) clicks the top-left square in the first tab, the second tab shows "X" in its top-left square within a few seconds, without reloading.
- After "Alice" joins as X in the first tab, the second tab shows "Join as X" as no longer available within a few seconds.
- After "Bob" (O) clicks the center square in the second tab, the first tab shows "O" in its center square and the status line "Alice's turn (X)" within a few seconds.
- After "Bob" joins as O in the second tab, the first tab's status line changes from "Waiting for opponent" to "Alice's turn (X)" within a few seconds.
- A tab opened for the first time while a game is in progress shows the current marks on the board and the current status line.

### Stage 3: Winning and drawing
- After "Alice" (X) fills the whole top row with her marks while "Bob" (O) plays elsewhere, both tabs show the status line "Alice wins!".
- After "Bob" (O) completes a column or a diagonal, both tabs show the status line "Bob wins!".
- After a win, clicking any empty square does nothing and no further mark appears.
- After the nine squares are filled with no three in a row, both tabs show the status line "It's a draw".
- After "Alice" wins once, the "Scoreboard" shows "Alice: 1" in both tabs and "Bob: 0".
- After a draw, the "Scoreboard" shows "Draws: 1".
- The three winning squares of a won game are visibly highlighted and the squares of a draw are not.

### Stage 4: Reset and rematch
- Clicking "Reset game" after some moves clears all nine squares in both tabs and the status line shows "Waiting for players".
- After "Reset game", both "Join as X" and "Join as O" are available again.
- After "Reset game" the "Scoreboard" keeps the wins and draws already recorded.
- After a finished game, a "Play again" button appears in both tabs, and clicking it clears the board, keeps the same two players in the same roles, and shows "Alice's turn (X)" when "Alice" is X.
- The "Play again" button is not shown while a game is in progress.

### Stage 5: Roles and edge cases
- After "Alice" joins as X, choosing "Alice" as the current user in the second tab and clicking "Join as O" is rejected and the status line stays "Waiting for opponent".
- After "Alice" joins as X and "Bob" joins as O, a tab playing as "Carol" shows "Spectating" and its squares do nothing when clicked.
- After "Carol" spectates and "Alice" plays the top-left square in the other tab, the spectating tab shows "X" in the top-left square within a few seconds.
- After reloading the page in the middle of a game, the board, the players, whose turn it is and the "Scoreboard" are all still shown as before.
- After closing every tab and visiting the app again on the same server, the finished game's "Scoreboard" counts are still shown.
- After reloading the page, the "Playing as" switcher still shows the person chosen before in that tab.

## Names the checks rely on

Accessible names the frozen checks use that the text above does not state. Kept by `nosrc names --write`.

- a grid named "Board"
- a list named "Scoreboard"
