// After clicking the "👍" button twice on the same message as the same person, the "👍 1" count disappears.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: '👍' }).click();
  await expect(item).toContainText('👍 1');
  await item.getByRole('button', { name: '👍' }).click();
  await expect(item).not.toContainText('👍 1');
}
