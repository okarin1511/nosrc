// Ticking the checkbox next to "Bread" in the "Shopping List" shows it as crossed out, and unticking it removes the crossing out.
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
  const box = page.getByRole('checkbox', { name: 'Bread', exact: true });
  const text = page.getByText('Bread', { exact: true });
  await expect(text).not.toHaveCSS('text-decoration-line', 'line-through');
  await box.check();
  await expect(box).toBeChecked();
  await expect(text).toHaveCSS('text-decoration-line', 'line-through');
  await box.uncheck();
  await expect(box).not.toBeChecked();
  await expect(text).not.toHaveCSS('text-decoration-line', 'line-through');
};
