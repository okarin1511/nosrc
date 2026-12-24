// After adding an Income of 1000 and then an Expense of 40 in "Food", the "Expenses" total shows "40.00" and the "Balance" shows "960.00".
export default async ({ page, expect }) => {
  const add = async (type, desc, amt, cat) => {
    await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption(type);
    await page.getByRole('textbox', { name: 'Description', exact: true }).fill(desc);
    await page.getByRole('textbox', { name: 'Amount', exact: true }).fill(amt);
    await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption(cat);
    await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-01');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
  };
  await add('Income', 'Paycheck', '1000', 'Salary');
  await expect(page.getByRole('status', { name: 'Income', exact: true })).toHaveText('1000.00');
  await add('Expense', 'Lunch', '40', 'Food');
  await expect(page.getByRole('status', { name: 'Expenses', exact: true })).toHaveText('40.00');
  await expect(page.getByRole('status', { name: 'Balance', exact: true })).toHaveText('960.00');
}
