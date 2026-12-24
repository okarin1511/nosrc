// Planning "Pancakes" for both Monday's "Breakfast" and Tuesday's "Breakfast" shows "Pancakes" in both slots.
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  for (const day of ['Monday', 'Tuesday']) {
    await page.getByRole('region', { name: day }).getByRole('group', { name: 'Breakfast', exact: true }).getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  }
  for (const day of ['Monday', 'Tuesday']) {
    await expect(page.getByRole('region', { name: day }).getByRole('group', { name: 'Breakfast', exact: true }).getByText('Pancakes')).toBeVisible();
  }
};
