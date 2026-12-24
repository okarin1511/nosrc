// After clicking "Reply" on the message "Hello team", the thread panel opens showing "Hello team" and the text "No replies yet".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: 'Reply' }).click();
  await expect(page.getByText('No replies yet')).toBeVisible();
  await expect(page.getByText('Hello team').nth(1)).toBeVisible();
}
