// Clicking "Send reply" with an empty "Reply" field adds no reply.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: 'Reply' }).click();
  await expect(page.getByText('No replies yet')).toBeVisible();
  await page.getByRole('button', { name: 'Send reply' }).click();
  await expect(page.getByText('No replies yet')).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(item).not.toContainText('reply');
  await expect(item).not.toContainText('replies');
}
