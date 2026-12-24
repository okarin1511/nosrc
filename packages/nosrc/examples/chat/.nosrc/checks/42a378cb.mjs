// After clicking "Delete" on "Hello team", the message is gone, and if it was the only message "No messages yet" is shown again.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const list = page.getByRole('list', { name: 'Messages', exact: true });
  const item = list.getByRole('listitem').filter({ hasText: 'Hello team' });
  await expect(item).toHaveCount(1);
  await item.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('Hello team')).toHaveCount(0);
  await expect(page.getByText('No messages yet')).toBeVisible();
}
