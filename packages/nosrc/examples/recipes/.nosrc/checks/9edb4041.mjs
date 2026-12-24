// After removing the only planned meal containing "Butter", "Butter" no longer appears in the "Shopping List".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Add recipe', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Toast');
  await page.getByLabel('Cooking time (minutes)', { exact: true }).fill('5');
  await page.getByLabel('Servings', { exact: true }).fill('1');
  await page.getByLabel('Ingredients', { exact: true }).fill('Bread\nButter');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  const s = page.getByRole('region', { name: 'Monday', exact: true }).getByRole('group', { name: 'Breakfast', exact: true });
  await s.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Toast/ }).click();
  await page.getByRole('link', { name: 'Shopping List', exact: true }).click();
  await expect(page.getByText('Butter')).toBeVisible();
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  await s.getByRole('button', { name: /Remove/ }).click();
  await expect(s.getByText('Nothing planned')).toBeVisible();
  await page.getByRole('link', { name: 'Shopping List', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Shopping List', exact: true })).toBeVisible();
  await expect(page.getByText('Butter')).toHaveCount(0);
};
