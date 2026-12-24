// After adding an Income of 500 and an Expense of 200, both dated in "2026-03", entering "2026-03" in the "Month" field shows "Income" "500.00", "Expenses" "200.00" and "Net" "300.00".
export default async ({ page, expect }) => {
  const add = async (type, d, a, c) => {
    await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption(type);
    await page.getByRole('textbox', { name: 'Description', exact: true }).fill(d);
    await page.getByRole('textbox', { name: 'Amount', exact: true }).fill(a);
    await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption(c);
    await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-10');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Description', exact: true })).toHaveValue('');
  };
  await add('Income', 'Paycheck', '500', 'Salary');
  await add('Expense', 'Lunch', '200', 'Food');
  await page.getByRole('tab', { name: 'Summary', exact: true }).click();
  await page.getByRole('textbox', { name: 'Month', exact: true }).fill('2026-03');
  const view = page.getByRole('region', { name: 'Summary', exact: true });
  await expect(view).toContainText(/Income\s*500\.00/);
  await expect(view).toContainText(/Expenses\s*200\.00/);
  await expect(view).toContainText(/Net\s*300\.00/);
}
