// After reloading the page, added transactions, the totals, and any added categories are still shown.
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Categories' }).click();
  await page.getByRole('textbox', { name: 'Category name' }).fill('Pets');
  await page.getByRole('button', { name: 'Add category' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Pets' })).toHaveCount(1);
  await page.getByRole('tab', { name: 'Transactions' }).click();
  await page.getByRole('combobox', { name: 'Type' }).selectOption('Income');
  await page.getByRole('textbox', { name: 'Description' }).fill('Paycheck');
  await page.getByRole('textbox', { name: 'Amount' }).fill('1000');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Salary');
  await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Paycheck' })).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: 'Paycheck' })).toHaveCount(1);
  await expect(page.getByRole('status', { name: 'Income' })).toHaveText('1000.00');
  await expect(page.getByRole('status', { name: 'Balance' })).toHaveText('1000.00');
  await expect(page.getByRole('combobox', { name: 'Category' }).getByRole('option', { name: 'Pets' })).toHaveCount(1);
  await page.getByRole('tab', { name: 'Categories' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Pets' })).toHaveCount(1);
}
