// Replies do not appear as separate messages in the channel's message list.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const list = page.getByRole('list', { name: 'Messages' });
  const item = list.getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: 'Reply' }).click();
  await page.getByRole('textbox', { name: 'Reply' }).fill('Welcome');
  await page.getByRole('button', { name: 'Send reply' }).click();
  await expect(page.getByText('Welcome', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(item).toContainText('1 reply');
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list.getByText('Welcome')).toHaveCount(0);
}
