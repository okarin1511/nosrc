// Clicking "Send reply" with an empty "Reply" field adds no reply.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: 'Reply', exact: true }).click();
  await expect(page.getByText('No replies yet')).toBeVisible();
  await page.getByRole('button', { name: 'Send reply', exact: true }).click();
  await expect(page.getByText('No replies yet')).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(item).not.toContainText('reply');
  await expect(item).not.toContainText('replies');
}
