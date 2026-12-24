// Setting a budget for a category that already has one replaces the old limit instead of adding a second row.
export default async ({ page, expect }) => {
  const tab = page.getByRole('tab', { name: 'Budgets', exact: true })
    .or(page.getByRole('button', { name: 'Budgets', exact: true }))
    .or(page.getByRole('link', { name: 'Budgets', exact: true }));
  await tab.click();
  await page.getByRole('combobox', { name: 'Budget category', exact: true }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Monthly limit', exact: true }).fill('200');
  await page.getByRole('button', { name: 'Set budget', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: '200.00' })).toHaveCount(1);
  await page.getByRole('combobox', { name: 'Budget category', exact: true }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Monthly limit', exact: true }).fill('300');
  await page.getByRole('button', { name: 'Set budget', exact: true }).click();
  const rows = page.getByRole('listitem').filter({ hasText: 'Food' });
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('300.00');
  await expect(rows).not.toContainText('200.00');
}
