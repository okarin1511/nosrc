// After reloading the page, a budget that was set is still shown.
export default async ({ page, expect }) => {
  const tab = page.getByRole('tab', { name: 'Budgets' })
    .or(page.getByRole('button', { name: 'Budgets' }))
    .or(page.getByRole('link', { name: 'Budgets' }));
  await tab.click();
  await page.getByRole('combobox', { name: 'Budget category' }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Monthly limit' }).fill('200');
  await page.getByRole('button', { name: 'Set budget' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Food' })).toHaveCount(1);
  await page.reload();
  await tab.click();
  const row = page.getByRole('listitem').filter({ hasText: 'Food' });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('200.00');
}
