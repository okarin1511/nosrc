// After ticking "Bread" in the "Shopping List" and reloading the page, "Bread" is still ticked.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe' }).click();
  await page.getByLabel('Name').fill('Toast');
  await page.getByLabel('Cooking time (minutes)').fill('5');
  await page.getByLabel('Servings').fill('1');
  await page.getByLabel('Ingredients').fill('Bread\nButter');
  await page.getByRole('button', { name: 'Save recipe' }).click();
  await page.getByRole('link', { name: 'Meal Plan' }).click();
  await page.getByRole('region', { name: 'Monday' }).getByRole('group', { name: 'Breakfast' }).getByRole('button', { name: 'Add' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Toast/ }).click();
  await page.getByRole('link', { name: 'Shopping List' }).click();
  await page.getByRole('checkbox', { name: 'Bread' }).check();
  await expect(page.getByRole('checkbox', { name: 'Bread' })).toBeChecked();
  await page.reload();
  if (!(await page.getByRole('heading', { name: 'Shopping List' }).isVisible())) {
    await page.getByRole('link', { name: 'Shopping List' }).click();
  }
  await expect(page.getByRole('checkbox', { name: 'Bread' })).toBeChecked();
};
