// After planning the same recipe "Toast" on Monday and Tuesday, "Bread" appears once in the "Shopping List" with the note "×2".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Toast');
  await page.getByLabel('Cooking time (minutes)', { exact: true }).fill('5');
  await page.getByLabel('Servings', { exact: true }).fill('1');
  await page.getByLabel('Ingredients', { exact: true }).fill('Bread\nButter');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  for (const day of ['Monday', 'Tuesday']) {
    await page.getByRole('region', { name: day }).getByRole('group', { name: 'Breakfast', exact: true }).getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: /^Toast/ }).click();
  }
  await page.getByRole('link', { name: 'Shopping List', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Shopping List', exact: true })).toBeVisible();
  const bread = page.getByRole('listitem').filter({ hasText: 'Bread' });
  await expect(bread).toHaveCount(1);
  await expect(bread).toContainText('×2');
};
