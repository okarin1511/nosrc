# Pocket Board

A one-page kanban board for one person. Three columns: To do, Doing, Done.
Cards are short text. Dark, calm, keyboard-friendly. The board survives a reload.

## Behaviors

- The page shows three columns titled "To do", "Doing" and "Done"
- Typing "Write launch post" into the "New card" field and pressing Enter adds a card with that text to "To do"
- Each card has a "Move right" button that moves it to the next column; a card in "Done" has no "Move right" button
- Each card has a "Delete" button that removes it from the board
- Each column header shows how many cards it holds, for example "To do (2)"
- After adding a card and reloading the page, the card is still there
- Pressing Enter with an empty "New card" field adds nothing
