// The "Transactions" view has a "Search" field, and typing "cof" shows only rows whose description contains "cof", ignoring letter case.
export default async ({ page, expect }) => {
  const add = async (d, a, c) => {
    await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('Expense');
    await page.getByRole('textbox', { name: 'Description', exact: true }).fill(d);
    await page.getByRole('textbox', { name: 'Amount', exact: true }).fill(a);
    await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption(c);
    await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-05');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Description', exact: true })).toHaveValue('');
  };
  await add('Coffee', '4.50', 'Food');
  await add('Bus ticket', '3', 'Transport');
  await add('Iced COFFEE', '5', 'Food');
  await page.getByRole('textbox', { name: 'Search', exact: true }).fill('cof');
  await expect(page.getByRole('listitem').filter({ hasText: 'Coffee' })).toHaveCount(2);
  await expect(page.getByRole('listitem').filter({ hasText: 'Bus ticket' })).toHaveCount(0);
}
