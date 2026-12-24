// After adding one Expense of 25 and deleting it, the list shows "No transactions yet" and the "Balance" shows "0.00".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('Expense');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Dinner');
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill('25');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Balance', exact: true })).toHaveText('-25.00');
  await page.getByRole('region', { name: 'Transactions', exact: true }).getByRole('listitem').filter({ hasText: 'Dinner' }).getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('No transactions yet')).toBeVisible();
  await expect(page.getByRole('status', { name: 'Balance', exact: true })).toHaveText('0.00');
}
