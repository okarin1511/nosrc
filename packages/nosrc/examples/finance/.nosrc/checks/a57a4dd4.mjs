// After choosing "Food" in the "Budget category" selector, typing "200" in the "Monthly limit" field and clicking "Set budget", the "Budgets" tab shows a row "Food" with the limit "200.00" and "0.00" spent.
export default async ({ page, expect }) => {
  const tab = page.getByRole('tab', { name: 'Budgets', exact: true })
    .or(page.getByRole('button', { name: 'Budgets', exact: true }))
    .or(page.getByRole('link', { name: 'Budgets', exact: true }));
  await tab.click();
  await page.getByRole('combobox', { name: 'Budget category', exact: true }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Monthly limit', exact: true }).fill('200');
  await page.getByRole('button', { name: 'Set budget', exact: true }).click();
  const row = page.getByRole('listitem').filter({ hasText: 'Food' });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('200.00');
  await expect(row).toContainText('0.00');
}
