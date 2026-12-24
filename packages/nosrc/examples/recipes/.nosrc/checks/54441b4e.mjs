// Choosing "Dinner" in the "Category" filter shows only "Spaghetti Bolognese" among the sample recipes.
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Dinner');
  const list = page.getByRole('list', { name: 'Recipe list' });
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list.getByRole('listitem').filter({ hasText: 'Spaghetti Bolognese' })).toBeVisible();
};
