// After filling "Name" with "Omelette", choosing the category "Breakfast", entering 10 as the cooking time and clicking "Save recipe", the "Recipes" list shows a card "Omelette" with "Breakfast" and "10 min".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Omelette');
  await page.getByRole('combobox', { name: 'Category', exact: true }).selectOption('Breakfast');
  await page.getByLabel('Cooking time (minutes)', { exact: true }).fill('10');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  const card = page.getByRole('list', { name: 'Recipe list', exact: true }).getByRole('listitem').filter({ hasText: 'Omelette' });
  await expect(card).toBeVisible();
  await expect(card).toContainText('Breakfast');
  await expect(card).toContainText('10 min');
};
