// After deleting a transaction and reloading the page, the transaction is still gone.
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('Expense');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Coffee');
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill('4.50');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const row = page.getByRole('listitem').filter({ hasText: 'Coffee' });
  await expect(row).toHaveCount(1);
  await row.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(row).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: 'Coffee' })).toHaveCount(0);
  await expect(page.getByText('No transactions yet')).toBeVisible();
}
