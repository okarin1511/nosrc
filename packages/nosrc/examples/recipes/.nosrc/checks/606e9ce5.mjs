// After planning the same recipe "Toast" on Monday and Tuesday, "Bread" appears once in the "Shopping List" with the note "×2".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe' }).click();
  await page.getByLabel('Name').fill('Toast');
  await page.getByLabel('Cooking time (minutes)').fill('5');
  await page.getByLabel('Servings').fill('1');
  await page.getByLabel('Ingredients').fill('Bread\nButter');
  await page.getByRole('button', { name: 'Save recipe' }).click();
  await page.getByRole('link', { name: 'Meal Plan' }).click();
  for (const day of ['Monday', 'Tuesday']) {
    await page.getByRole('region', { name: day }).getByRole('group', { name: 'Breakfast' }).getByRole('button', { name: 'Add' }).click();
    await page.getByRole('dialog').getByRole('button', { name: /^Toast/ }).click();
  }
  await page.getByRole('link', { name: 'Shopping List' }).click();
  await expect(page.getByRole('heading', { name: 'Shopping List' })).toBeVisible();
  const bread = page.getByRole('listitem').filter({ hasText: 'Bread' });
  await expect(bread).toHaveCount(1);
  await expect(bread).toContainText('×2');
};
