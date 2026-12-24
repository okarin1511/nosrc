// After reloading the page, added transactions, the totals, and any added categories are still shown.
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Categories', exact: true }).click();
  await page.getByRole('textbox', { name: 'Category name', exact: true }).fill('Pets');
  await page.getByRole('button', { name: 'Add category', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Pets' })).toHaveCount(1);
  await page.getByRole('tab', { name: 'Transactions', exact: true }).click();
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('Income');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Paycheck');
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill('1000');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Salary');
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Paycheck' })).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: 'Paycheck' })).toHaveCount(1);
  await expect(page.getByRole('status', { name: 'Income', exact: true })).toHaveText('1000.00');
  await expect(page.getByRole('status', { name: 'Balance', exact: true })).toHaveText('1000.00');
  await expect(page.getByRole('combobox', { name: 'Category', exact: true }).getByRole('option', { name: 'Pets', exact: true })).toHaveCount(1);
  await page.getByRole('tab', { name: 'Categories', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Pets' })).toHaveCount(1);
}
