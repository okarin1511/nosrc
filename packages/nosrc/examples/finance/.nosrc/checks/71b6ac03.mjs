// Setting a budget for a category that already has one replaces the old limit instead of adding a second row.
export default async ({ page, expect }) => {
  const tab = page.getByRole('tab', { name: 'Budgets' })
    .or(page.getByRole('button', { name: 'Budgets' }))
    .or(page.getByRole('link', { name: 'Budgets' }));
  await tab.click();
  await page.getByRole('combobox', { name: 'Budget category' }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Monthly limit' }).fill('200');
  await page.getByRole('button', { name: 'Set budget' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: '200.00' })).toHaveCount(1);
  await page.getByRole('combobox', { name: 'Budget category' }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Monthly limit' }).fill('300');
  await page.getByRole('button', { name: 'Set budget' }).click();
  const rows = page.getByRole('listitem').filter({ hasText: 'Food' });
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('300.00');
  await expect(rows).not.toContainText('200.00');
}
