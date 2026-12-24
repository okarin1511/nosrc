// After sending two replies on the same message, the message shows "2 replies".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: 'Reply' }).click();
  await page.getByRole('textbox', { name: 'Reply' }).fill('One');
  await page.getByRole('button', { name: 'Send reply' }).click();
  await expect(page.getByText('One', { exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'Reply' }).fill('Two');
  await page.getByRole('button', { name: 'Send reply' }).click();
  await expect(page.getByText('Two', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(item).toContainText('2 replies');
}
