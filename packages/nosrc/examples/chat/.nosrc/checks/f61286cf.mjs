// After reacting "👍" on a message and reloading the page, the message still shows "👍 1".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: '👍', exact: true }).click();
  await expect(item).toContainText('👍 1');
  await page.reload();
  await expect(item).toContainText('👍 1');
}
