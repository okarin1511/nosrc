// Choosing "Spaghetti Bolognese" for Monday's "Dinner" slot shows "Spaghetti Bolognese" in that slot instead of "Nothing planned".
export default async ({ page, expect }) => {
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  const dinner = page.getByRole('region', { name: 'Monday', exact: true }).getByRole('group', { name: 'Dinner', exact: true });
  await dinner.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: /^Spaghetti Bolognese/ }).click();
  await expect(dinner.getByText('Spaghetti Bolognese')).toBeVisible();
  await expect(dinner.getByText('Nothing planned')).toHaveCount(0);
};
