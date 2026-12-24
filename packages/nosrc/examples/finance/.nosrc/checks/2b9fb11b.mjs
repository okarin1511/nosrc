// With "Food" chosen in "Filter by category" and "cof" in the "Search" field, only rows matching both are shown.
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
  await add(page, expect, 'Expense', 'Mocha', '9', 'Other', '2026-03-06');
  await add(page, expect, 'Expense', 'Cofix', '9', 'Other', '2026-03-06');
  await add(page, expect, 'Expense', 'Bread', '2', 'Food', '2026-03-07');
  await page.getByLabel('Filter by category', { exact: true }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Search', exact: true }).fill('cof');
  const rows = page.getByRole('listitem');
  await expect(rows).toHaveCount(1);
  await expect(rows.filter({ hasText: 'Coffee' })).toHaveCount(1);
  await expect(rows.filter({ hasText: 'Cofix' })).toHaveCount(0);
  await expect(rows.filter({ hasText: 'Bread' })).toHaveCount(0);
}
