// The "Transactions" view has a "Show" selector with "All", "Income" and "Expense", and choosing "Income" shows only income rows.
async function add(page, expect, type, desc, amt, cat, date) {
  await page.getByRole('combobox', { name: 'Type' }).selectOption(type);
  await page.getByRole('textbox', { name: 'Description' }).fill(desc);
  await page.getByRole('textbox', { name: 'Amount' }).fill(amt);
  await page.getByRole('combobox', { name: 'Category' }).selectOption(cat);
  await page.getByRole('textbox', { name: 'Date' }).fill(date);
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: desc })).toHaveCount(1);
}

export default async ({ page, expect }) => {
  await add(page, expect, 'Income', 'Paycheck', '1000', 'Salary', '2026-03-01');
  await add(page, expect, 'Expense', 'Coffee', '4.50', 'Food', '2026-03-05');
  await page.getByRole('combobox', { name: 'Show' }).selectOption('Income');
  await expect(page.getByRole('listitem').filter({ hasText: 'Paycheck' })).toHaveCount(1);
  await expect(page.getByRole('listitem').filter({ hasText: 'Coffee' })).toHaveCount(0);
}
