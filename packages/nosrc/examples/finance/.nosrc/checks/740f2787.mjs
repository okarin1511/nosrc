// After typing "Pets" in the "Category name" field and clicking "Add category", "Pets" appears in the "Categories" list and in the "Category" selector on the "Transactions" tab.
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Categories' }).click();
  await page.getByRole('textbox', { name: 'Category name' }).fill('Pets');
  await page.getByRole('button', { name: 'Add category' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Pets' })).toHaveCount(1);
  await page.getByRole('tab', { name: 'Transactions' }).click();
  await expect(page.getByRole('combobox', { name: 'Category' }).getByRole('option', { name: 'Pets' })).toHaveCount(1);
}
