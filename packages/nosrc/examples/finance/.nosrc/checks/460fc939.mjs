// After adding an Income transaction "Paycheck" of 1000 in "Salary", the "Income" total shows "1000.00" and the "Balance" shows "1000.00".
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('Income');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Paycheck');
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill('1000');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Salary');
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-01');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Income', exact: true })).toHaveText('1000.00');
  await expect(page.getByRole('status', { name: 'Balance', exact: true })).toHaveText('1000.00');
}
