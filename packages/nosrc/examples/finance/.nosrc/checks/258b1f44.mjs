// The "Transactions" view has a "Filter by category" selector with "All" as its default, and choosing "Food" shows only Food transactions.
async function add(page, expect, type, desc, amt, cat, date) {
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption(type);
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill(desc);
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill(amt);
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption(cat);
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill(date);
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: desc })).toHaveCount(1);
}

export default async ({ page, expect }) => {
  await add(page, expect, 'Expense', 'Coffee', '4.50', 'Food', '2026-03-05');
  await add(page, expect, 'Expense', 'Bus', '2', 'Transport', '2026-03-06');
  const filter = page.getByLabel('Filter by category', { exact: true });
  await expect(filter).toHaveValue('All');
  await filter.selectOption('Food');
  await expect(page.getByRole('listitem').filter({ hasText: 'Coffee' })).toHaveCount(1);
  await expect(page.getByRole('listitem').filter({ hasText: 'Bus' })).toHaveCount(0);
}
