// After adding an Income transaction "Paycheck" of 1000 in "Salary", the "Income" total shows "1000.00" and the "Balance" shows "1000.00".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type' }).selectOption('Income');
  await page.getByRole('textbox', { name: 'Description' }).fill('Paycheck');
  await page.getByRole('textbox', { name: 'Amount' }).fill('1000');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Salary');
  await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-01');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Income' })).toHaveText('1000.00');
  await expect(page.getByRole('status', { name: 'Balance' })).toHaveText('1000.00');
}
