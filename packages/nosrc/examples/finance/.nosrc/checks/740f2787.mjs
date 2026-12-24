// After typing "Pets" in the "Category name" field and clicking "Add category", "Pets" appears in the "Categories" list and in the "Category" selector on the "Transactions" tab.
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Categories', exact: true }).click();
  await page.getByRole('textbox', { name: 'Category name', exact: true }).fill('Pets');
  await page.getByRole('button', { name: 'Add category', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Pets' })).toHaveCount(1);
  await page.getByRole('tab', { name: 'Transactions', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'Category', exact: true }).getByRole('option', { name: 'Pets', exact: true })).toHaveCount(1);
}
