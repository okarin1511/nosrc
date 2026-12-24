// Deleting the category "Other" removes it from the "Categories" list and from the "Category" selector.
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Categories' }).click();
  const other = page.getByRole('listitem').filter({ hasText: 'Other' });
  await expect(other).toHaveCount(1);
  await other.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Other' })).toHaveCount(0);
  await page.getByRole('tab', { name: 'Transactions' }).click();
  const select = page.getByRole('combobox', { name: 'Category' });
  await expect(select.getByRole('option', { name: 'Other' })).toHaveCount(0);
  await expect(select.getByRole('option', { name: 'Food' })).toHaveCount(1);
}
