// Saving a recipe with "Servings" left empty or set to 0 shows the message "Servings must be at least 1".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Omelette');
  await page.getByLabel('Cooking time (minutes)', { exact: true }).fill('10');
  await page.getByLabel('Servings', { exact: true }).fill('');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  await expect(page.getByText('Servings must be at least 1')).toBeVisible();
  await page.getByLabel('Servings', { exact: true }).fill('0');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  await expect(page.getByText('Servings must be at least 1')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save recipe', exact: true })).toBeVisible();
};
