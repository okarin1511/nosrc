// Clicking "Clear week" and declining the confirmation keeps all planned meals.
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan' }).click();
  for (const [day, meal] of [['Monday', 'Breakfast'], ['Wednesday', 'Dinner']]) {
    await page.getByRole('region', { name: day }).getByRole('group', { name: meal }).getByRole('button', { name: 'Add' }).click();
    await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  }
  page.once('dialog', (d) => d.dismiss());
  await page.getByRole('button', { name: 'Clear week' }).click();
  await expect(page.getByRole('region', { name: 'Monday' }).getByRole('group', { name: 'Breakfast' }).getByText('Pancakes')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Wednesday' }).getByRole('group', { name: 'Dinner' }).getByText('Pancakes')).toBeVisible();
};
