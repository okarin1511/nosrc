// After adding one Expense of 25 and deleting it, the list shows "No transactions yet" and the "Balance" shows "0.00".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type' }).selectOption('Expense');
  await page.getByRole('textbox', { name: 'Description' }).fill('Dinner');
  await page.getByRole('textbox', { name: 'Amount' }).fill('25');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Balance' })).toHaveText('-25.00');
  await page.getByRole('region', { name: 'Transactions' }).getByRole('listitem').filter({ hasText: 'Dinner' }).getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('No transactions yet')).toBeVisible();
  await expect(page.getByRole('status', { name: 'Balance' })).toHaveText('0.00');
}
