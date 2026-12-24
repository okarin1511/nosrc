// Clicking "Remove" next to a planned meal returns that slot to "Nothing planned".
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan' }).click();
  const s = page.getByRole('region', { name: 'Monday' }).getByRole('group', { name: 'Breakfast' });
  await s.getByRole('button', { name: 'Add' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  await expect(s.getByText('Pancakes')).toBeVisible();
  await s.getByRole('button', { name: /Remove/ }).click();
  await expect(s.getByText('Nothing planned')).toBeVisible();
  await expect(s.getByText('Pancakes')).toHaveCount(0);
};
