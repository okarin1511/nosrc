// After deleting an Income of 100 when the only other transaction is an Expense of 30, the "Balance" shows "-30.00".
export default async ({ page, expect }) => {
  const add = async (type, desc, amt, cat) => {
    await page.getByRole('combobox', { name: 'Type' }).selectOption(type);
    await page.getByRole('textbox', { name: 'Description' }).fill(desc);
    await page.getByRole('textbox', { name: 'Amount' }).fill(amt);
    await page.getByRole('combobox', { name: 'Category' }).selectOption(cat);
    await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-05');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
  };
  await add('Income', 'Gift', '100', 'Salary');
  await expect(page.getByRole('status', { name: 'Balance' })).toHaveText('100.00');
  await add('Expense', 'Lunch', '30', 'Food');
  await expect(page.getByRole('status', { name: 'Balance' })).toHaveText('70.00');
  await page.getByRole('region', { name: 'Transactions' }).getByRole('listitem').filter({ hasText: 'Gift' }).getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('status', { name: 'Balance' })).toHaveText('-30.00');
}
