// Saving a recipe with "Servings" left empty or set to 0 shows the message "Servings must be at least 1".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe' }).click();
  await page.getByLabel('Name').fill('Omelette');
  await page.getByLabel('Cooking time (minutes)').fill('10');
  await page.getByLabel('Servings').fill('');
  await page.getByRole('button', { name: 'Save recipe' }).click();
  await expect(page.getByText('Servings must be at least 1')).toBeVisible();
  await page.getByLabel('Servings').fill('0');
  await page.getByRole('button', { name: 'Save recipe' }).click();
  await expect(page.getByText('Servings must be at least 1')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save recipe' })).toBeVisible();
};
