// Clicking "Delete" and then declining the confirmation keeps "Greek Salad" in the list.
export default async ({ page, expect }) => {
  let message = null;
  page.on('dialog', async (dialog) => {
    message = dialog.message();
    await dialog.dismiss();
  });
  await page.getByRole('button', { name: /^Greek Salad/ }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect.poll(() => message).not.toBeNull();
  await page.getByRole('button', { name: 'Back to recipes', exact: true }).click();
  const list = page.getByRole('list', { name: 'Recipe list', exact: true });
  await expect(list.getByRole('listitem').filter({ hasText: 'Greek Salad' })).toBeVisible();
};
