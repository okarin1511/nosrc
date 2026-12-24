// After editing "Pancakes", changing "Name" to "Fluffy Pancakes" and clicking "Save recipe", the list shows "Fluffy Pancakes" and no longer shows "Pancakes".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Name').fill('Fluffy Pancakes');
  await page.getByRole('button', { name: 'Save recipe' }).click();
  const list = page.getByRole('list', { name: 'Recipe list' });
  await expect(list.getByRole('listitem').filter({ hasText: 'Fluffy Pancakes' })).toBeVisible();
  await expect(list.getByRole('listitem').filter({ hasText: /^Pancakes/ })).toHaveCount(0);
  await expect(list.getByText('Pancakes', { exact: true })).toHaveCount(0);
};
