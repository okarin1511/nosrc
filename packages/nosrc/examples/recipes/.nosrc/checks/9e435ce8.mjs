// Planning "Pancakes" for Monday's "Breakfast" does not change Monday's "Lunch" or "Dinner" slots, which still show "Nothing planned".
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  const monday = page.getByRole('region', { name: 'Monday', exact: true });
  await monday.getByRole('group', { name: 'Breakfast', exact: true }).getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  await expect(monday.getByRole('group', { name: 'Breakfast', exact: true }).getByText('Pancakes')).toBeVisible();
  await expect(monday.getByRole('group', { name: 'Lunch', exact: true }).getByText('Nothing planned')).toBeVisible();
  await expect(monday.getByRole('group', { name: 'Dinner', exact: true }).getByText('Nothing planned')).toBeVisible();
};
