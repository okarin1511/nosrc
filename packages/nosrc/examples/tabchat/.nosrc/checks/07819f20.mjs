// After sending "In general" in "general", clicking "random" in the "Channels" list shows "No messages yet", and clicking "general" shows "In general".
export default async ({ page, expect }) => {
  const list = page.getByRole('list', { name: 'Channels', exact: true });
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('In general');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(msgs.getByText('In general')).toBeVisible();
  await page.getByRole('textbox', { name: 'New channel', exact: true }).fill('random');
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  await list.getByRole('button', { name: 'general', exact: true }).click();
  await list.getByRole('button', { name: 'random', exact: true }).click();
  await expect(msgs).toContainText('No messages yet');
  await list.getByRole('button', { name: 'general', exact: true }).click();
  await expect(msgs.getByText('In general')).toBeVisible();
}
