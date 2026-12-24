// After clicking "Reply" on the message "Hello team", the thread panel opens showing "Hello team" and the text "No replies yet".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: 'Reply', exact: true }).click();
  await expect(page.getByText('No replies yet')).toBeVisible();
  await expect(page.getByText('Hello team').nth(1)).toBeVisible();
}
