// After planning "Pancakes" for Monday's "Breakfast" and reloading the page, the slot still shows "Pancakes".
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  const s = () => page.getByRole('region', { name: 'Monday', exact: true }).getByRole('group', { name: 'Breakfast', exact: true });
  await s().getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Pancakes/ }).click();
  await expect(s().getByText('Pancakes')).toBeVisible();
  await page.reload();
  if (!(await page.getByRole('heading', { name: 'Meal Plan', exact: true }).isVisible())) {
    await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  }
  await expect(s().getByText('Pancakes')).toBeVisible();
};
