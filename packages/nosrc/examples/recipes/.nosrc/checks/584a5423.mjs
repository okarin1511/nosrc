// Clicking "Clear week" and declining the confirmation keeps all planned meals.
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  for (const [day, meal] of [['Monday', 'Breakfast'], ['Wednesday', 'Dinner']]) {
    await page.getByRole('region', { name: day }).getByRole('group', { name: meal }).getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  }
  page.once('dialog', (d) => d.dismiss());
  await page.getByRole('button', { name: 'Clear week', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Monday', exact: true }).getByRole('group', { name: 'Breakfast', exact: true }).getByText('Pancakes')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Wednesday', exact: true }).getByRole('group', { name: 'Dinner', exact: true }).getByText('Pancakes')).toBeVisible();
};
