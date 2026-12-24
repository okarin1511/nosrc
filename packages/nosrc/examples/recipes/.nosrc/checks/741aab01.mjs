// Clicking "Cancel" in the recipe form returns to the list without adding a recipe.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe' }).click();
  await page.getByLabel('Name').fill('Omelette');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('heading', { name: 'Recipes' })).toBeVisible();
  const list = page.getByRole('list', { name: 'Recipe list' });
  await expect(list.getByRole('listitem')).toHaveCount(3);
  await expect(list.getByText('Omelette')).toHaveCount(0);
};
