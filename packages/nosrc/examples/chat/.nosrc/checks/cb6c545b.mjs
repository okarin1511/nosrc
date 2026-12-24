// After typing "Hello team" in the "Message" field and clicking "Send" in "general", the message list shows "Hello team" with the author "Alice" and the "Message" field is empty.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('Alice');
  await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toHaveValue('');
}
