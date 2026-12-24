// Each message you authored has "Edit" and "Delete" buttons, and a message by another person shows neither.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await expect(item.getByRole('button', { name: 'Edit' })).toBeVisible();
  await expect(item.getByRole('button', { name: 'Delete' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Current user' }).selectOption('Bob');
  await expect(item).toHaveCount(1);
  await expect(item.getByRole('button', { name: 'Edit' })).toHaveCount(0);
  await expect(item.getByRole('button', { name: 'Delete' })).toHaveCount(0);
}
