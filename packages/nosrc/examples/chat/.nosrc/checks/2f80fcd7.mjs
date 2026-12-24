// After typing "Welcome" in the thread's "Reply" field and clicking "Send reply", the thread panel shows "Welcome" with the author "Alice".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: 'Reply' }).click();
  await page.getByRole('textbox', { name: 'Reply' }).fill('Welcome');
  await page.getByRole('button', { name: 'Send reply' }).click();
  await expect(page.getByText('Welcome', { exact: true })).toBeVisible();
  const reply = page.getByRole('listitem').filter({ hasText: 'Welcome' }).last();
  await expect(reply).toContainText('Alice');
}
