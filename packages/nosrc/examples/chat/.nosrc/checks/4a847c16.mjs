// After sending a reply "Welcome", closing the panel with "Close", the message "Hello team" shows "1 reply" in the channel.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: 'Reply' }).click();
  await page.getByRole('textbox', { name: 'Reply' }).fill('Welcome');
  await page.getByRole('button', { name: 'Send reply' }).click();
  await expect(page.getByText('Welcome', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(item).toContainText('1 reply');
}
