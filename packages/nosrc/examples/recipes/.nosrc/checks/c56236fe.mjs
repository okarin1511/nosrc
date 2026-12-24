// Ticking the checkbox next to "Bread" in the "Shopping List" shows it as crossed out, and unticking it removes the crossing out.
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
  const box = page.getByRole('checkbox', { name: 'Bread' });
  const text = page.getByText('Bread', { exact: true });
  await expect(text).not.toHaveCSS('text-decoration-line', 'line-through');
  await box.check();
  await expect(box).toBeChecked();
  await expect(text).toHaveCSS('text-decoration-line', 'line-through');
  await box.uncheck();
  await expect(box).not.toBeChecked();
  await expect(text).not.toHaveCSS('text-decoration-line', 'line-through');
};
