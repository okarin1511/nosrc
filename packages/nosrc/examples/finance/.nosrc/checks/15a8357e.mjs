// Clicking "Add category" with the "Category name" field empty shows the message "Category name is required" and adds nothing.
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Categories', exact: true }).click();
  const items = page.getByRole('listitem');
  await expect(items).toHaveCount(5);
  await page.getByRole('button', { name: 'Add category', exact: true }).click();
  await expect(page.getByText('Category name is required')).toBeVisible();
  await expect(items).toHaveCount(5);
}
