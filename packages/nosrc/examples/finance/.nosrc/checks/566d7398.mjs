// Adding a category named "food" when "Food" exists shows the message "Category already exists" and adds nothing.
export default async ({ page, expect }) => {
  await page.getByRole('tab', { name: 'Categories' }).click();
  const items = page.getByRole('listitem');
  await expect(items).toHaveCount(5);
  await page.getByRole('textbox', { name: 'Category name' }).fill('food');
  await page.getByRole('button', { name: 'Add category' }).click();
  await expect(page.getByText('Category already exists')).toBeVisible();
  await expect(items).toHaveCount(5);
}
