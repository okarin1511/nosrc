// Messages the first tab sends itself do not add to the unread count of the channel it is viewing.
export default async ({ page, expect }) => {
  const list = page.getByRole('list', { name: 'Channels', exact: true });
  const entry = list.getByRole('listitem').filter({ hasText: 'general' });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Mine');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Mine')).toBeVisible();
  await expect(entry).not.toContainText('1');
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Mine again');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('Mine again')).toBeVisible();
  await expect(entry).not.toContainText('1');
  await expect(entry).not.toContainText('2');
}
