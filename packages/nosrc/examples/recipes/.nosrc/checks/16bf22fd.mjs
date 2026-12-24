// Clicking "Add recipe" opens a form with empty "Name", "Cooking time (minutes)", "Ingredients" and "Instructions" fields and a "Category" choice.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe', exact: true }).click();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('');
  await expect(page.getByLabel('Cooking time (minutes)', { exact: true })).toHaveValue('');
  await expect(page.getByLabel('Ingredients', { exact: true })).toHaveValue('');
  await expect(page.getByLabel('Instructions', { exact: true })).toHaveValue('');
  await expect(page.getByRole('combobox', { name: 'Category', exact: true })).toBeVisible();
};
