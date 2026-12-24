// After ticking "Bread" in the "Shopping List" and reloading the page, "Bread" is still ticked.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Toast');
  await page.getByLabel('Cooking time (minutes)', { exact: true }).fill('5');
  await page.getByLabel('Servings', { exact: true }).fill('1');
  await page.getByLabel('Ingredients', { exact: true }).fill('Bread\nButter');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  await page.getByRole('region', { name: 'Monday', exact: true }).getByRole('group', { name: 'Breakfast', exact: true }).getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Toast/ }).click();
  await page.getByRole('link', { name: 'Shopping List', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Bread', exact: true }).check();
  await expect(page.getByRole('checkbox', { name: 'Bread', exact: true })).toBeChecked();
  await page.reload();
  if (!(await page.getByRole('heading', { name: 'Shopping List', exact: true }).isVisible())) {
    await page.getByRole('link', { name: 'Shopping List', exact: true }).click();
  }
  await expect(page.getByRole('checkbox', { name: 'Bread', exact: true })).toBeChecked();
};
