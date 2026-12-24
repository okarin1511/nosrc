// After adding a recipe "Omelette" and reloading the page, the "Recipes" list still shows "Omelette".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe' }).click();
  await page.getByLabel('Name').fill('Omelette');
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Breakfast');
  await page.getByLabel('Cooking time (minutes)').fill('10');
  await page.getByRole('button', { name: 'Save recipe' }).click();
  const list = page.getByRole('list', { name: 'Recipe list' });
  await expect(list.getByRole('listitem').filter({ hasText: 'Omelette' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Recipes' })).toBeVisible();
  await expect(list.getByRole('listitem').filter({ hasText: 'Omelette' })).toBeVisible();
};
