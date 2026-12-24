// Choosing a different recipe for a slot that already has a meal replaces the earlier recipe.
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan' }).click();
  const s = page.getByRole('region', { name: 'Monday' }).getByRole('group', { name: 'Dinner' });
  await s.getByRole('button', { name: 'Add' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  await expect(s.getByText('Pancakes')).toBeVisible();
  await s.getByRole('button', { name: 'Add' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Spaghetti Bolognese/ }).click();
  await expect(s.getByText('Spaghetti Bolognese')).toBeVisible();
  await expect(s.getByText('Pancakes')).toHaveCount(0);
};
