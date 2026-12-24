// Clicking "Remove" on a budget row removes that row, and removing the last one shows "No budgets set".
export default async ({ page, expect }) => {
  const tab = page.getByRole('tab', { name: 'Budgets' })
    .or(page.getByRole('button', { name: 'Budgets' }))
    .or(page.getByRole('link', { name: 'Budgets' }));
  await tab.click();
  for (const [cat, limit] of [['Food', '200'], ['Transport', '80']]) {
    await page.getByRole('combobox', { name: 'Budget category' }).selectOption(cat);
    await page.getByRole('textbox', { name: 'Monthly limit' }).fill(limit);
    await page.getByRole('button', { name: 'Set budget' }).click();
    await expect(page.getByRole('listitem').filter({ hasText: cat })).toHaveCount(1);
  }
  await page.getByRole('listitem').filter({ hasText: 'Food' }).getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Food' })).toHaveCount(0);
  await expect(page.getByRole('listitem').filter({ hasText: 'Transport' })).toHaveCount(1);
  await page.getByRole('listitem').filter({ hasText: 'Transport' }).getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Transport' })).toHaveCount(0);
  await expect(page.getByText('No budgets set')).toBeVisible();
}
