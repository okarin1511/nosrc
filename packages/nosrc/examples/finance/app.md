# Pocket Ledger

Pocket Ledger is a simple personal finance tracker for one person who wants to log income and spending, group it by category, and see where their money goes. It feels calm and uncluttered: a clear balance at the top, a quick form to add entries, and plain summaries that update instantly.

## Pages

- **Transactions**: the main view. Shows a "Balance" figure at the top with "Income" and "Expenses" totals beside it, an "Add transaction" form (the "Type" selector, "Description" field, "Amount" field, "Category" selector, "Date" field and "Add" button), and the list of transactions below it.
- **Categories**: a view reached from the "Categories" tab. Shows the list of categories with a total spent in each, a form to add a new category (the "Category name" field and "Add category" button), and a delete control for each category.
- **Budgets**: a view reached from the "Budgets" tab. Shows a monthly limit per category with how much has been spent against it, and a form to set a limit.
- **Summary**: a view reached from the "Summary" tab. Shows spending per category and totals for a chosen month.

## Data

- **Transaction**: type ("Income" or "Expense"), description, amount (a positive number), category, date (typed as YYYY-MM-DD).
- **Category**: a name. Starts with the defaults "Food", "Transport", "Rent", "Salary" and "Other".
- **Budget**: a category and a monthly limit (a positive number).

## Behaviors

### Stage 1: Core tracking
- On a fresh visit, the "Transactions" view is shown with the "Balance" showing "0.00", "Income" showing "0.00", "Expenses" showing "0.00", and the message "No transactions yet" in place of the list.
- On a fresh visit, the "Category" selector in the "Add transaction" form offers "Food", "Transport", "Rent", "Salary" and "Other".
- After choosing "Expense" in the "Type" selector, typing "Coffee" in the "Description" field, "4.50" in the "Amount" field, choosing "Food" in the "Category" selector, typing "2026-03-05" in the "Date" field and clicking "Add", the list shows a row containing "Coffee", "Food", "2026-03-05" and "4.50".
- After adding an Income transaction "Paycheck" of 1000 in "Salary", the "Income" total shows "1000.00" and the "Balance" shows "1000.00".
- After adding an Income of 1000 and then an Expense of 40 in "Food", the "Expenses" total shows "40.00" and the "Balance" shows "960.00".
- After a successful add, the "Description" and "Amount" fields are empty again.
- Clicking "Add" with the "Description" field empty keeps the list unchanged and shows the message "Description is required".
- Clicking "Add" with the "Amount" field empty, zero or negative keeps the list unchanged and shows the message "Enter an amount greater than 0".

### Stage 2: Editing and removing
- Each transaction row has a "Delete" button, and clicking it removes that row from the list.
- After adding one Expense of 25 and deleting it, the list shows "No transactions yet" and the "Balance" shows "0.00".
- After deleting an Income of 100 when the only other transaction is an Expense of 30, the "Balance" shows "-30.00".
- Each transaction row has an "Edit" button that fills the form with that transaction's values and changes the "Add" button to "Save".
- After clicking "Edit" on "Coffee", changing the "Amount" field to "6.00" and clicking "Save", the row shows "6.00" and the list still has only one "Coffee" row.
- After clicking "Edit" and then clicking the "Cancel" button, the form is empty again, the "Add" button is back, and the row is unchanged.

### Stage 3: Categories
- Opening the "Categories" tab shows a list with "Food", "Transport", "Rent", "Salary" and "Other", each with a total of "0.00" on a fresh visit.
- After adding an Expense of 12 in "Transport", the "Categories" tab shows "Transport" with a total of "12.00".
- After typing "Pets" in the "Category name" field and clicking "Add category", "Pets" appears in the "Categories" list and in the "Category" selector on the "Transactions" tab.
- Clicking "Add category" with the "Category name" field empty shows the message "Category name is required" and adds nothing.
- Adding a category named "food" when "Food" exists shows the message "Category already exists" and adds nothing.
- Deleting the category "Other" removes it from the "Categories" list and from the "Category" selector.
- Deleting a category that has transactions shows the message "Category in use" and keeps the category in the list.

### Stage 4: Filtering and search
- The "Transactions" view has a "Search" field, and typing "cof" shows only rows whose description contains "cof", ignoring letter case.
- Typing "zzz" in the "Search" field shows the message "No matching transactions" in place of the list.
- Clearing the "Search" field shows all transactions again.
- The "Transactions" view has a "Filter by category" selector with "All" as its default, and choosing "Food" shows only Food transactions.
- The "Transactions" view has a "Show" selector with "All", "Income" and "Expense", and choosing "Income" shows only income rows.
- With "Food" chosen in "Filter by category" and "cof" in the "Search" field, only rows matching both are shown.
- The "Balance", "Income" and "Expenses" totals stay the same whatever filters are applied.

### Stage 5: Budgets
- On a fresh visit, the "Budgets" tab shows the message "No budgets set".
- After choosing "Food" in the "Budget category" selector, typing "200" in the "Monthly limit" field and clicking "Set budget", the "Budgets" tab shows a row "Food" with the limit "200.00" and "0.00" spent.
- After setting a "Food" budget of 200 and adding an Expense of 50 in "Food" dated "2026-03-10", choosing "2026-03" in the "Budget month" field shows "50.00" spent and "150.00" left for "Food".
- After setting a "Food" budget of 100 and adding an Expense of 130 in "Food" dated "2026-03-10", choosing "2026-03" in the "Budget month" field shows "Over budget by 30.00" for "Food".
- Setting a budget for a category that already has one replaces the old limit instead of adding a second row.
- Clicking "Set budget" with the "Monthly limit" field empty or zero shows the message "Enter a limit greater than 0" and adds nothing.
- Clicking "Remove" on a budget row removes that row, and removing the last one shows "No budgets set".
- After reloading the page, a budget that was set is still shown.

### Stage 6: Monthly summary and persistence
- The "Summary" tab has a "Month" field where the person types a month such as "2026-03".
- After adding an Expense of 40 in "Food" and an Expense of 10 in "Transport", both dated in "2026-03", entering "2026-03" in the "Month" field shows "Food" with "40.00" and "Transport" with "10.00".
- After adding an Income of 500 and an Expense of 200, both dated in "2026-03", entering "2026-03" in the "Month" field shows "Income" "500.00", "Expenses" "200.00" and "Net" "300.00".
- Entering a month with no transactions, such as "2025-01", shows the message "No transactions in this month".
- Expenses dated in a different month are not counted in the summary for the chosen month.
- After reloading the page, added transactions, the totals, and any added categories are still shown.
- After deleting a transaction and reloading the page, the transaction is still gone.

## Names the checks rely on

Accessible names the frozen checks use that the text above does not state. Kept by `nosrc names --write`.

- a region named "Transactions"
- a region named "Summary"
