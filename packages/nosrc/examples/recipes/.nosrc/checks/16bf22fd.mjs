// Clicking "Add recipe" opens a form with empty "Name", "Cooking time (minutes)", "Ingredients" and "Instructions" fields and a "Category" choice.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe' }).click();
  await expect(page.getByLabel('Name')).toHaveValue('');
  await expect(page.getByLabel('Cooking time (minutes)')).toHaveValue('');
  await expect(page.getByLabel('Ingredients')).toHaveValue('');
  await expect(page.getByLabel('Instructions')).toHaveValue('');
  await expect(page.getByRole('combobox', { name: 'Category' })).toBeVisible();
};
