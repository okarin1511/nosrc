// After editing "Pancakes", changing "Name" to "Fluffy Pancakes" and clicking "Save recipe", the list shows "Fluffy Pancakes" and no longer shows "Pancakes".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('Fluffy Pancakes');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await expect(list.getByRole('listitem').filter({ hasText: 'Fluffy Pancakes' })).toBeVisible();
  await expect(list.getByRole('listitem').filter({ hasText: /^Pancakes/ })).toHaveCount(0);
  await expect(list.getByText('Pancakes', { exact: true })).toHaveCount(0);
};
