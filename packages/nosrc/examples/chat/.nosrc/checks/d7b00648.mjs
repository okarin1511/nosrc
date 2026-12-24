// After sending two replies on the same message, the message shows "2 replies".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: 'Reply', exact: true }).click();
  await page.getByRole('textbox', { name: 'Reply', exact: true }).fill('One');
  await page.getByRole('button', { name: 'Send reply', exact: true }).click();
  await expect(page.getByText('One', { exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: 'Reply', exact: true }).fill('Two');
  await page.getByRole('button', { name: 'Send reply', exact: true }).click();
  await expect(page.getByText('Two', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(item).toContainText('2 replies');
}
