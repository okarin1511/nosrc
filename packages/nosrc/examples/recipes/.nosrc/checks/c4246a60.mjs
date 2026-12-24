// Clicking "Delete" on the "Greek Salad" detail view asks "Delete this recipe?" and, after confirming, removes "Greek Salad" from the list.
export default async ({ page, expect }) => {
  let message = null;
  page.on('dialog', async (dialog) => {
    message = dialog.message();
    await dialog.accept();
  });
  await page.getByRole('button', { name: /^Greek Salad/ }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect.poll(() => message).toBe('Delete this recipe?');
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await expect(list.getByRole('listitem').filter({ hasText: 'Greek Salad' })).toHaveCount(0);
  await expect(list.getByRole('listitem').filter({ hasText: 'Pancakes' })).toBeVisible();
};
