// Planning "Pancakes" for Monday's "Breakfast" does not change Monday's "Lunch" or "Dinner" slots, which still show "Nothing planned".
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan' }).click();
  const monday = page.getByRole('region', { name: 'Monday' });
  await monday.getByRole('group', { name: 'Breakfast' }).getByRole('button', { name: 'Add' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  await expect(monday.getByRole('group', { name: 'Breakfast' }).getByText('Pancakes')).toBeVisible();
  await expect(monday.getByRole('group', { name: 'Lunch' }).getByText('Nothing planned')).toBeVisible();
  await expect(monday.getByRole('group', { name: 'Dinner' }).getByText('Nothing planned')).toBeVisible();
};
