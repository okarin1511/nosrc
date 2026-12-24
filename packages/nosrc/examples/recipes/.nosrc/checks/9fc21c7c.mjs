// After planning "Pancakes" for Monday's "Breakfast" and reloading the page, the slot still shows "Pancakes".
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan' }).click();
  const s = () => page.getByRole('region', { name: 'Monday' }).getByRole('group', { name: 'Breakfast' });
  await s().getByRole('button', { name: 'Add' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  await expect(s().getByText('Pancakes')).toBeVisible();
  await page.reload();
  if (!(await page.getByRole('heading', { name: 'Meal Plan' }).isVisible())) {
    await page.getByRole('link', { name: 'Meal Plan' }).click();
  }
  await expect(s().getByText('Pancakes')).toBeVisible();
};
