// Deleting a category that has transactions shows the message "Category in use" and keeps the category in the list.
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption('Expense');
  await page.getByRole('textbox', { name: 'Description', exact: true }).fill('Coffee');
  await page.getByRole('textbox', { name: 'Amount', exact: true }).fill('4.50');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Food');
  await page.getByRole('textbox', { name: 'Date', exact: true }).fill('2026-03-05');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Expenses', exact: true })).toHaveText('4.50');
  await page.getByRole('tab', { name: 'Categories', exact: true }).click();
  const food = page.getByRole('listitem').filter({ hasText: 'Food' });
  await expect(food).toHaveCount(1);
  await food.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('Category in use')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Food' })).toHaveCount(1);
}
