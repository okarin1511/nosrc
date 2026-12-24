// After setting a "Food" budget of 100 and adding an Expense of 130 in "Food" dated "2026-03-10", choosing "2026-03" in the "Budget month" field shows "Over budget by 30.00" for "Food".
export default async ({ page, expect }) => {
  const tab = (name) => page.getByRole('tab', { name })
    .or(page.getByRole('button', { name }))
    .or(page.getByRole('link', { name }));
  await tab('Budgets').click();
  await page.getByRole('combobox', { name: 'Budget category' }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Monthly limit' }).fill('100');
  await page.getByRole('button', { name: 'Set budget' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Food' })).toHaveCount(1);
  await tab('Transactions').click();
  await page.getByRole('combobox', { name: 'Type' }).selectOption('Expense');
  await page.getByRole('textbox', { name: 'Description' }).fill('Groceries');
  await page.getByRole('textbox', { name: 'Amount' }).fill('130');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Date' }).fill('2026-03-10');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Groceries' })).toHaveCount(1);
  await tab('Budgets').click();
  await page.getByRole('textbox', { name: 'Budget month' }).fill('2026-03');
  const row = page.getByRole('listitem').filter({ hasText: 'Food' });
  await expect(row).toContainText('Over budget by 30.00');
}
