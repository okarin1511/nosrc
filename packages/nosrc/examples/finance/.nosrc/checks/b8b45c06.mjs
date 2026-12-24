// Expenses dated in a different month are not counted in the summary for the chosen month.
export default async ({ page, expect }) => {
  const add = async (d, a, c, date) => {
    await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('Expense');
    await page.getByRole('textbox', { name: 'Description', exact: true }).fill(d);
    await page.getByRole('textbox', { name: 'Amount', exact: true }).fill(a);
    await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption(c);
    await page.getByRole('textbox', { name: 'Date', exact: true }).fill(date);
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Description', exact: true })).toHaveValue('');
  };
  await add('Lunch', '40', 'Food', '2026-03-10');
  await add('Old dinner', '75', 'Food', '2026-02-10');
  await page.getByRole('tab', { name: 'Summary', exact: true }).click();
  await page.getByRole('textbox', { name: 'Month', exact: true }).fill('2026-03');
  const view = page.getByRole('region', { name: 'Summary', exact: true });
  await expect(view).toContainText(/Expenses\s*40\.00/);
  await expect(view.getByRole('listitem').filter({ hasText: 'Food' })).toContainText('40.00');
  await expect(view).not.toContainText('75.00');
  await expect(view).not.toContainText('115.00');
}
