// Deleting a recipe that is planned in a slot returns that slot to "Nothing planned".
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  const s = page.getByRole('region', { name: 'Monday', exact: true }).getByRole('group', { name: 'Breakfast', exact: true });
  await s.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  await expect(s.getByText('Pancakes')).toBeVisible();
  await page.getByRole('link', { name: 'Recipes', exact: true }).click();
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  await expect(s.getByText('Nothing planned')).toBeVisible();
  await expect(s.getByText('Pancakes')).toHaveCount(0);
};
