// After choosing "Expense" in the "Type" selector, typing "Coffee" in the "Description" field, "4.50" in the "Amount" field, choosing "Food" in the "Category" selector, typing "2026-03-05" in the "Date" field and clicking "Add", the list shows a row containing "Coffee", "Food", "2026-03-05" and "4.50".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type' }).selectOption('Expense');
  await page.getByRole('textbox', { name: 'Description' }).fill('Coffee');
  await page.getByRole('textbox', { name: 'Amount' }).fill('4.50');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const row = page.getByRole('region', { name: 'Transactions' }).getByRole('listitem').filter({ hasText: 'Coffee' });
  await expect(row).toHaveCount(1);
  for (const t of ['Coffee', 'Food', '2026-03-05', '4.50']) await expect(row).toContainText(t);
}
