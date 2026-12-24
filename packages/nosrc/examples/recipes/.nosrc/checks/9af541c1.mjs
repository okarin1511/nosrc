// The recipe form has a "Servings" field, and after saving a recipe "Omelette" with 2 servings its detail view shows "Servings: 2".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Omelette');
  await page.getByLabel('Category', { exact: true }).selectOption('Breakfast');
  await page.getByLabel('Cooking time (minutes)', { exact: true }).fill('10');
  await page.getByLabel('Servings', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  await page.getByRole('button', { name: /^Omelette/ }).click();
  await expect(page.getByText('Servings: 2')).toBeVisible();
};
