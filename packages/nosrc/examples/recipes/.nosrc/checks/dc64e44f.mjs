// Clicking "Edit" and clearing "Name" before clicking "Save recipe" shows "Name is required" and keeps the old name unchanged.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: /^Pancakes/ }).click();
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).fill('');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  await expect(page.getByText('Name is required')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await expect(list.getByRole('listitem').filter({ hasText: 'Pancakes' })).toBeVisible();
};
