// After removing the only planned meal containing "Butter", "Butter" no longer appears in the "Shopping List".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe' }).click();
  await page.getByLabel('Name').fill('Toast');
  await page.getByLabel('Cooking time (minutes)').fill('5');
  await page.getByLabel('Servings').fill('1');
  await page.getByLabel('Ingredients').fill('Bread\nButter');
  await page.getByRole('button', { name: 'Save recipe' }).click();
  await page.getByRole('link', { name: 'Meal Plan' }).click();
  const s = page.getByRole('region', { name: 'Monday' }).getByRole('group', { name: 'Breakfast' });
  await s.getByRole('button', { name: 'Add' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Toast/ }).click();
  await page.getByRole('link', { name: 'Shopping List' }).click();
  await expect(page.getByText('Butter')).toBeVisible();
  await page.getByRole('link', { name: 'Meal Plan' }).click();
  await s.getByRole('button', { name: /Remove/ }).click();
  await expect(s.getByText('Nothing planned')).toBeVisible();
  await page.getByRole('link', { name: 'Shopping List' }).click();
  await expect(page.getByRole('heading', { name: 'Shopping List' })).toBeVisible();
  await expect(page.getByText('Butter')).toHaveCount(0);
};
