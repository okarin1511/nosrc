// After deleting the only message in "general", the message list shows "No messages yet".
export default async ({ page, expect }) => {
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Only one');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(msgs.getByText('Only one', { exact: true })).toBeVisible();
  await msgs.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('No messages yet')).toBeVisible();
}
