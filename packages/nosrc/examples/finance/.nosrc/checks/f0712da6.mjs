// The "Transactions" view has a "Search" field, and typing "cof" shows only rows whose description contains "cof", ignoring letter case.
async function add(page, type, desc, amt, cat, date) {
  await page.getByRole('combobox', { name: 'Type' }).selectOption(type);
  await page.getByRole('textbox', { name: 'Description' }).fill(desc);
  await page.getByRole('textbox', { name: 'Amount' }).fill(amt);
  await page.getByRole('combobox', { name: 'Category' }).selectOption(cat);
  await page.getByRole('textbox', { name: 'Date' }).fill(date);
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect_added(page, desc);
}
async function expect_added(page, desc) {
  await page.getByRole('listitem').filter({ hasText: desc }).first().waitFor();
}

export default async ({ page, expect }) => {
  await add(page, 'Expense', 'Coffee', '4.50', 'Food', '2026-03-05');
  await add(page, 'Expense', 'Bus', '2', 'Transport', '2026-03-06');
  await add(page, 'Expense', 'DECAF', '3', 'Food', '2026-03-07');
  await page.getByRole('textbox', { name: 'Search' }).fill('cof');
  const rows = page.getByRole('listitem');
  await expect(rows).toHaveCount(2);
  await expect(rows.filter({ hasText: 'Coffee' })).toHaveCount(1);
  await expect(rows.filter({ hasText: 'DECAF' })).toHaveCount(1);
  await expect(rows.filter({ hasText: 'Bus' })).toHaveCount(0);
}
