# Huddle

Huddle is a team chat app for a small team, in the spirit of Slack. It runs entirely in one browser with a few named sample people and a "current user" switcher, so one person can play every teammate. The feel is calm and fast: channels on the left, a conversation in the middle, and a plain message box at the bottom.

## Pages

- Main chat view: a left sidebar with the "Channels" heading, the list of channels, a "New channel" button, the "Direct messages" heading with the list of people, and the "Current user" switcher at the top. The center shows the selected channel or conversation name as a heading, its messages (author, text), and the "Message" field with a "Send" button.
- New channel form: a dialog opened by the "New channel" button, with a "Channel name" field, a "Create" button and a "Cancel" button.
- Thread panel: a side panel opened from a message's "Reply" button, showing the original message, its replies, a "Reply" field and a "Send reply" button, and a "Close" button.
- Search view: a "Search" field at the top of the main chat view; results appear in a "Search results" list showing channel, author and text.
- Members panel: opened by the "Members" button in a channel header, listing the channel's members with a "Join" or "Leave" button for the current user.

## Data

- Person: name. The sample people are "Alice", "Bob" and "Carol".
- Channel: name, list of members (people).
- Message: author (person), text, the channel or direct conversation it belongs to, an "edited" flag, a list of reactions, and a list of replies (each reply has author and text).
- Reaction: an emoji and the people who added it.
- Direct conversation: the pair of people it is between, with its own messages.
- Unread marker: for each person and each conversation, how many messages they have not yet seen.
- Current user: which sample person the browser is acting as.

## Behaviors

### Stage 1: Core messaging
- On a fresh visit, the "Channels" heading lists "general" and "random", the "Current user" switcher shows "Alice", the "Direct messages" heading lists "Bob" and "Carol", and "general" is selected with the heading "general".
- On a fresh visit, the "general" channel shows the text "No messages yet" and no messages.
- After typing "Hello team" in the "Message" field and clicking "Send" in "general", the message list shows "Hello team" with the author "Alice" and the "Message" field is empty.
- Clicking "Send" with an empty "Message" field adds no message, and clicking "Send" with only spaces also adds no message.
- After pressing Enter in the "Message" field with the text "Quick one", the message "Quick one" appears in the list.
- After sending "First" and then "Second" in "general", "First" appears above "Second".
- After sending "Only in general" in "general" and then clicking "random" in the "Channels" list, the heading reads "random", "Only in general" is not shown and "No messages yet" is shown.
- After sending "Hello team" and reloading the page, "Hello team" is still shown in "general".

### Stage 2: Channels and people
- After clicking "New channel", typing "design" in the "Channel name" field and clicking "Create", the "Channels" list includes "design", it is selected and the heading reads "design".
- Clicking "Create" with an empty "Channel name" field creates no channel and the form stays open with the text "Channel name is required".
- Creating a channel named "general" when it already exists shows the text "Channel name already exists" and adds no second "general".
- Clicking "Cancel" in the new channel form closes it and adds no channel.
- After choosing "Bob" in the "Current user" switcher and sending "Hi from Bob" in "general", the message shows the author "Bob".
- After sending "Hi from Alice" as "Alice", switching to "Bob" and opening "general", "Hi from Alice" is still shown with the author "Alice".
- When the current user is "Bob", the "Direct messages" list shows "Alice" and "Carol" and not "Bob".
- After a new channel "design" is created and the page is reloaded, "design" is still in the "Channels" list.

### Stage 3: Direct messages
- After clicking "Bob" under "Direct messages" as "Alice", the heading reads "Bob" and the text "No messages yet" is shown.
- After sending "Lunch?" to "Bob" as "Alice", switching to "Bob" and clicking "Alice" under "Direct messages", "Lunch?" is shown with the author "Alice".
- After sending "Lunch?" to "Bob" as "Alice", switching to "Carol" and clicking "Alice" under "Direct messages", "Lunch?" is not shown.
- After sending "Lunch?" to "Bob" as "Alice" and reloading the page, opening "Bob" still shows "Lunch?".

### Stage 4: Editing, deleting and reactions
- Each message you authored has "Edit" and "Delete" buttons, and a message by another person shows neither.
- After clicking "Edit" on "Hello team", changing the text to "Hello everyone" and clicking "Save", the message shows "Hello everyone" and the label "(edited)".
- After clicking "Edit" and then "Cancel edit", the message text is unchanged and has no "(edited)" label.
- Clicking "Save" in an edit with the text cleared keeps the original text and shows "Message cannot be empty".
- After clicking "Delete" on "Hello team", the message is gone, and if it was the only message "No messages yet" is shown again.
- After clicking the "👍" button on a message, the message shows "👍 1".
- After clicking the "👍" button twice on the same message as the same person, the "👍 1" count disappears.
- After "Alice" reacts "👍" on a message and then "Bob" reacts "👍" on it, the message shows "👍 2".
- After reacting "👍" on a message and reloading the page, the message still shows "👍 1".

### Stage 5: Threads
- After clicking "Reply" on the message "Hello team", the thread panel opens showing "Hello team" and the text "No replies yet".
- After typing "Welcome" in the thread's "Reply" field and clicking "Send reply", the thread panel shows "Welcome" with the author "Alice".
- After sending a reply "Welcome", closing the panel with "Close", the message "Hello team" shows "1 reply" in the channel.
- After sending two replies on the same message, the message shows "2 replies".
- Clicking "Send reply" with an empty "Reply" field adds no reply.
- After sending a reply and reloading the page, the message still shows "1 reply".
- Replies do not appear as separate messages in the channel's message list.

### Stage 6: Unread, search and membership
- After "Alice" sends "Ping" in "general" and the current user is switched to "Bob" while "random" is open, the "general" entry in the "Channels" list shows an unread count of "1".
- After "Bob" opens "general" with an unread count of "1", the unread count on "general" is no longer shown.
- After "Alice" sends "Lunch?" to "Bob" and the current user is switched to "Bob", the "Alice" entry under "Direct messages" shows an unread count of "1".
- Typing "Hello" in the "Search" field after "Hello team" and "Goodbye" were sent shows "Hello team" in the "Search results" list and not "Goodbye".
- Typing "zzzz" in the "Search" field shows the text "No results".
- Clearing the "Search" field hides the "Search results" list.
- Clicking "Members" in "general" shows "Alice", "Bob" and "Carol" in the members panel on a fresh visit.
- After "Alice" clicks "Leave" in the members panel of "general", the "Join" button is shown for "Alice" and "Alice" is no longer in the members list.
- After "Alice" leaves "general", the "Message" field is replaced by the text "Join this channel to post".

## Names the checks rely on

Accessible names the frozen checks use that the text above does not state. Kept by `nosrc names --write`.

- a list named "Messages"
- a list named "People"
- a region named "Members panel"
- a list named "Channel members"
