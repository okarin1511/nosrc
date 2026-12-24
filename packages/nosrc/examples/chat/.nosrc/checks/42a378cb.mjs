// After clicking "Delete" on "Hello team", the message is gone, and if it was the only message "No messages yet" is shown again.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const list = page.getByRole('list', { name: 'Messages' });
  const item = list.getByRole('listitem').filter({ hasText: 'Hello team' });
  await expect(item).toHaveCount(1);
  await item.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Hello team')).toHaveCount(0);
  await expect(page.getByText('No messages yet')).toBeVisible();
}
