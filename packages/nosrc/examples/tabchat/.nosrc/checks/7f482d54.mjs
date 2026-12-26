// Clicking "Send" with an empty "Message" field adds no message and "No messages yet" stays visible.
export default async ({ page, expect }) => {
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  await expect(msgs.getByText('No messages yet')).toBeVisible();
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(msgs.getByText('No messages yet')).toBeVisible();
  await expect(msgs.getByRole('listitem').filter({ hasNotText: 'No messages yet' })).toHaveCount(0);
}
