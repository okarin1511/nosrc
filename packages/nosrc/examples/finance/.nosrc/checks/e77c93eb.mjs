// Clicking "Remove" on a budget row removes that row, and removing the last one shows "No budgets set".
export default async ({ page, expect }) => {
  const tab = page.getByRole('tab', { name: 'Budgets', exact: true })
    .or(page.getByRole('button', { name: 'Budgets', exact: true }))
    .or(page.getByRole('link', { name: 'Budgets', exact: true }));
  await tab.click();
  for (const [cat, limit] of [['Food', '200'], ['Transport', '80']]) {
    await page.getByRole('combobox', { name: 'Budget category', exact: true }).selectOption(cat);
    await page.getByRole('textbox', { name: 'Monthly limit', exact: true }).fill(limit);
    await page.getByRole('button', { name: 'Set budget', exact: true }).click();
    await expect(page.getByRole('listitem').filter({ hasText: cat })).toHaveCount(1);
  }
  await page.getByRole('listitem').filter({ hasText: 'Food' }).getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Food' })).toHaveCount(0);
  await expect(page.getByRole('listitem').filter({ hasText: 'Transport' })).toHaveCount(1);
  await page.getByRole('listitem').filter({ hasText: 'Transport' }).getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Transport' })).toHaveCount(0);
  await expect(page.getByText('No budgets set')).toBeVisible();
}
