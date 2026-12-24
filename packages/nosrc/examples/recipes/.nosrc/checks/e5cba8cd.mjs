// Clicking "Remove" next to a planned meal returns that slot to "Nothing planned".
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  const s = page.getByRole('region', { name: 'Monday', exact: true }).getByRole('group', { name: 'Breakfast', exact: true });
  await s.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  await expect(s.getByText('Pancakes')).toBeVisible();
  await s.getByRole('button', { name: /Remove/ }).click();
  await expect(s.getByText('Nothing planned')).toBeVisible();
  await expect(s.getByText('Pancakes')).toHaveCount(0);
};
