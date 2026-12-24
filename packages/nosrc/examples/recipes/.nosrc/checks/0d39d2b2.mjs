// After deleting "Greek Salad" and reloading the page, "Greek Salad" is still gone.
export default async ({ page, expect }) => {
  page.on('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: /^Greek Salad/ }).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  const list = page.getByRole('list', { name: 'Recipe list' });
  await expect(list.getByRole('listitem').filter({ hasText: 'Greek Salad' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Recipes' })).toBeVisible();
  await expect(list.getByRole('listitem').filter({ hasText: 'Pancakes' })).toBeVisible();
  await expect(list.getByRole('listitem').filter({ hasText: 'Greek Salad' })).toHaveCount(0);
};
