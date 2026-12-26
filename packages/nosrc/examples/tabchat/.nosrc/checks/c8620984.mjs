// Clicking "Send" with a "Message" field containing only spaces adds no message.
export default async ({ page, expect }) => {
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('   ');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(msgs.getByText('No messages yet')).toBeVisible();
  await expect(msgs.getByRole('listitem').filter({ hasNotText: 'No messages yet' })).toHaveCount(0);
}
