// On a fresh visit the "Recipes" page shows three sample recipes named "Pancakes" (Breakfast), "Greek Salad" (Lunch) and "Spaghetti Bolognese" (Dinner), and the "Meal Plan" page shows every slot as "Nothing planned".
export default async ({ page, expect }) => {
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await expect(list.getByRole('listitem')).toHaveCount(3);
  await expect(list.getByRole('listitem').filter({ hasText: 'Pancakes' })).toContainText('Breakfast');
  await expect(list.getByRole('listitem').filter({ hasText: 'Greek Salad' })).toContainText('Lunch');
  await expect(list.getByRole('listitem').filter({ hasText: 'Spaghetti Bolognese' })).toContainText('Dinner');
  await page.getByRole('link', { name: 'Meal Plan', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Meal Plan', exact: true })).toBeVisible();
  await expect(page.getByText('Nothing planned', { exact: true })).toHaveCount(21);
};
