// Replies do not appear as separate messages in the channel's message list.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const list = page.getByRole('list', { name: 'Messages', exact: true });
  const item = list.getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: 'Reply', exact: true }).click();
  await page.getByRole('textbox', { name: 'Reply', exact: true }).fill('Welcome');
  await page.getByRole('button', { name: 'Send reply', exact: true }).click();
  await expect(page.getByText('Welcome', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(item).toContainText('1 reply');
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list.getByText('Welcome')).toHaveCount(0);
}
