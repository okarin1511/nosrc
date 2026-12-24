// Clicking "Cancel" in the recipe form returns to the list without adding a recipe.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Omelette');
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Recipes', exact: true })).toBeVisible();
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await expect(list.getByRole('listitem')).toHaveCount(3);
  await expect(list.getByText('Omelette')).toHaveCount(0);
};
