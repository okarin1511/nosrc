// After adding an Expense of 12 in "Transport", the "Categories" tab shows "Transport" with a total of "12.00".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('Expense');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Bus');
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill('12');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Transport');
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Expenses', exact: true })).toHaveText('12.00');
  await page.getByRole('tab', { name: 'Categories', exact: true }).click();
  const row = page.getByRole('listitem').filter({ hasText: 'Transport' });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('12.00');
}
