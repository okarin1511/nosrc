// Deleting the category "Other" removes it from the "Categories" list and from the "Category" selector.
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Categories', exact: true }).click();
  const other = page.getByRole('listitem').filter({ hasText: 'Other' });
  await expect(other).toHaveCount(1);
  await other.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Other' })).toHaveCount(0);
  await page.getByRole('tab', { name: 'Transactions', exact: true }).click();
  const select = page.getByRole('combobox', { name: 'Category', exact: true });
  await expect(select.getByRole('option', { name: 'Other', exact: true })).toHaveCount(0);
  await expect(select.getByRole('option', { name: 'Food', exact: true })).toHaveCount(1);
}
