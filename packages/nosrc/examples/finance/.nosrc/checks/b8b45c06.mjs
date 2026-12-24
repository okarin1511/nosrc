// Expenses dated in a different month are not counted in the summary for the chosen month.
export default async ({ page, expect }) => {
  const add = async (d, a, c, date) => {
    await page.getByRole('combobox', { name: 'Type' }).selectOption('Expense');
    await page.getByRole('textbox', { name: 'Description' }).fill(d);
    await page.getByRole('textbox', { name: 'Amount' }).fill(a);
    await page.getByRole('combobox', { name: 'Category' }).selectOption(c);
    await page.getByRole('textbox', { name: 'Date' }).fill(date);
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Description' })).toHaveValue('');
  };
  await add('Lunch', '40', 'Food', '2026-03-10');
  await add('Old dinner', '75', 'Food', '2026-02-10');
  await page.getByRole('tab', { name: 'Summary' }).click();
  await page.getByRole('textbox', { name: 'Month' }).fill('2026-03');
  const view = page.getByRole('region', { name: 'Summary' });
  await expect(view).toContainText(/Expenses\s*40\.00/);
  await expect(view.getByRole('listitem').filter({ hasText: 'Food' })).toContainText('40.00');
  await expect(view).not.toContainText('75.00');
  await expect(view).not.toContainText('115.00');
}
