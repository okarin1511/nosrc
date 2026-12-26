# Team Chat

A small team chat for a handful of coworkers, running on one machine. A tiny local server ships with the app so that several browser tabs share the same channels and messages; a fresh visit means a fresh server with no data. Each tab picks its own current user from a few named sample people, so two tabs can hold a conversation with each other. The feel is simple and quick: a channel list on the left, messages in the middle, a box to type in at the bottom.

## Pages

- Chat page: a "Channels" heading with the list of channels and a "New channel" field with an "Add channel" button; a "Current user" switcher at the top; the selected channel's name as a heading, its messages in a list (each showing sender name and text), and below it a "Message" field with a "Send" button.

## Data

- Person: a name. The sample people are "Alice", "Bob" and "Carol". Each tab remembers its own current user.
- Channel: a name. Shared by all tabs.
- Message: the channel it belongs to, the sender's name, and the text. Shared by all tabs.

## Behaviors

### Stage 1: Core chat
- On a fresh visit the "Channels" heading is shown with one channel, "general", already selected, and the heading above the messages reads "general".
- On a fresh visit the message list of "general" shows the text "No messages yet".
- On a fresh visit the "Current user" switcher shows "Alice" as selected, and offers "Alice", "Bob" and "Carol".
- After typing "Hello team" in the "Message" field and clicking "Send", the message list shows "Alice" and "Hello team".
- After sending "Hello team", the "Message" field is empty and "No messages yet" is no longer shown.
- Clicking "Send" with an empty "Message" field adds no message and "No messages yet" stays visible.
- Clicking "Send" with a "Message" field containing only spaces adds no message.
- After switching "Current user" to "Bob" and sending "Hi Alice", the message list shows "Bob" next to "Hi Alice".
- After sending "First" and then "Second", the message list shows "First" above "Second".

### Stage 2: Two tabs
- After "Bob" is chosen as current user in the second tab and sends "Hi" in "general", the first tab shows "Hi" with "Bob" within a few seconds.
- After "Alice" sends "Ping" in the first tab, the second tab shows "Ping" in "general" within a few seconds.
- Choosing "Bob" as current user in the second tab leaves the first tab's "Current user" still showing "Alice".
- After the first tab sends "One" and the second tab sends "Two", both tabs show "One" above "Two" within a few seconds.
- After the first tab sends "Saved", reloading the second tab still shows "Saved" in "general".

### Stage 3: Channels
- After typing "random" in the "New channel" field and clicking "Add channel", the "Channels" list shows "general" and "random".
- After adding the channel "random", the heading above the messages reads "random" and its message list shows "No messages yet".
- After adding the channel "random", the "New channel" field is empty.
- Clicking "Add channel" with an empty "New channel" field adds no channel.
- Adding a channel named "general" when "general" already exists shows the message "Channel already exists" and adds no second "general".
- After sending "In general" in "general", clicking "random" in the "Channels" list shows "No messages yet", and clicking "general" shows "In general".
- After the first tab adds the channel "design", the second tab's "Channels" list shows "design" within a few seconds.
- After the second tab sends "Mockups" in "design", clicking "design" in the first tab shows "Mockups" within a few seconds.

### Stage 4: Unread counts
- After the second tab sends "Ping" in "general" while the first tab has "random" selected, the "general" entry in the first tab's "Channels" list shows an unread count of "1" within a few seconds.
- After the second tab sends "A" and "B" in "general" while the first tab has "random" selected, the "general" entry shows an unread count of "2".
- After clicking "general" in the first tab, its unread count disappears.
- Messages the first tab sends itself do not add to the unread count of the channel it is viewing.
- No unread count is shown for the selected channel when a new message arrives in it from the second tab.

### Stage 5: Editing and deleting messages
- Each message sent by the current user shows "Edit" and "Delete" buttons; messages from other users do not show them.
- After clicking "Edit" on "Helo", changing the text to "Hello" and clicking "Save", the message list shows "Hello" and no longer shows "Helo".
- After clicking "Edit" on a message and then clicking "Cancel", the original text is unchanged.
- After clearing the text while editing a message and clicking "Save", the message keeps its original text.
- After clicking "Delete" on the message "Oops", the message list no longer shows "Oops".
- After deleting the only message in "general", the message list shows "No messages yet".
- After the first tab edits "Helo" to "Hello", the second tab shows "Hello" within a few seconds.
- After the first tab deletes "Oops", the second tab no longer shows "Oops" within a few seconds.

### Stage 6: Search
- A "Search messages" field is shown above the message list.
- After sending "Lunch at noon" and "Meeting at three" in "general" and typing "lunch" in "Search messages", the message list shows "Lunch at noon" and not "Meeting at three".
- After typing "zzz" in "Search messages", the message list shows "No matching messages".
- After clearing the "Search messages" field, all messages of the selected channel are shown again.
- After the second tab sends "Lunch tomorrow" while the first tab has "lunch" typed in "Search messages", the first tab shows "Lunch tomorrow" within a few seconds.

## Names the checks rely on

Accessible names the frozen checks use that the text above does not state. Kept by `nosrc names --write`.

- a list named "Messages"
