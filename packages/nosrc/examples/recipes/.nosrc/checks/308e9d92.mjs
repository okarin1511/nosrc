// Clicking "Back to recipes" on a detail view returns to the "Recipes" list.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  await page.getByRole('button', { name: 'Back to recipes' }).click();
  await expect(page.getByRole('heading', { name: 'Recipes' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Recipe list' }).getByRole('listitem')).toHaveCount(3);
};
