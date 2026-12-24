// After adding a recipe "Omelette" and reloading the page, the "Recipes" list still shows "Omelette".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Omelette');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Breakfast');
  await page.getByLabel('Cooking time (minutes)', { exact: true }).fill('10');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await expect(list.getByRole('listitem').filter({ hasText: 'Omelette' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Recipes', exact: true })).toBeVisible();
  await expect(list.getByRole('listitem').filter({ hasText: 'Omelette' })).toBeVisible();
};
