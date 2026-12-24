// Clicking "Edit" and clearing "Name" before clicking "Save recipe" shows "Name is required" and keeps the old name unchanged.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Name').fill('');
  await page.getByRole('button', { name: 'Save recipe' }).click();
  await expect(page.getByText('Name is required')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  const list = page.getByRole('list', { name: 'Recipe list' });
  await expect(list.getByRole('listitem').filter({ hasText: 'Pancakes' })).toBeVisible();
};
