// After adding an Expense of 40 in "Food" and an Expense of 10 in "Transport", both dated in "2026-03", entering "2026-03" in the "Month" field shows "Food" with "40.00" and "Transport" with "10.00".
export default async ({ page, expect }) => {
  const add = async (d, a, c) => {
    await page.getByRole('combobox', { name: 'Type' }).selectOption('Expense');
    await page.getByRole('textbox', { name: 'Description' }).fill(d);
    await page.getByRole('textbox', { name: 'Amount' }).fill(a);
    await page.getByRole('combobox', { name: 'Category' }).selectOption(c);
    await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-10');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Description' })).toHaveValue('');
  };
  await add('Lunch', '40', 'Food');
  await add('Bus', '10', 'Transport');
  await page.getByRole('tab', { name: 'Summary' }).click();
  await page.getByRole('textbox', { name: 'Month' }).fill('2026-03');
  await expect(page.getByRole('listitem').filter({ hasText: 'Food' })).toContainText('40.00');
  await expect(page.getByRole('listitem').filter({ hasText: 'Transport' })).toContainText('10.00');
}
