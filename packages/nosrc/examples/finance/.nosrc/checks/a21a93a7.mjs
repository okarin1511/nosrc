// Clearing the "Search" field shows all transactions again.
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
  await add(page, expect, 'Expense', 'Coffee', '4.50', 'Food', '2026-03-05');
  await add(page, expect, 'Expense', 'Bus', '2', 'Transport', '2026-03-06');
  const search = page.getByRole('textbox', { name: 'Search' });
  await search.fill('cof');
  await expect(page.getByRole('listitem').filter({ hasText: 'Bus' })).toHaveCount(0);
  await search.fill('');
  await expect(page.getByRole('listitem').filter({ hasText: 'Coffee' })).toHaveCount(1);
  await expect(page.getByRole('listitem').filter({ hasText: 'Bus' })).toHaveCount(1);
}
