// Clicking "Add" on Monday's "Dinner" slot shows a list of all recipes to choose from.
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  await page.getByRole('region', { name: 'Monday', exact: true }).getByRole('group', { name: 'Dinner', exact: true }).getByRole('button', { name: 'Add', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('listitem')).toHaveCount(3);
  for (const n of ['Pancakes', 'Greek Salad', 'Spaghetti Bolognese']) {
    await expect(dialog.getByRole('listitem').filter({ hasText: n })).toBeVisible();
  }
};
