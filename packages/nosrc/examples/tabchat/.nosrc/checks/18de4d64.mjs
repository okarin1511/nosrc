// After typing "zzz" in "Search messages", the message list shows "No matching messages".
export default async ({ page, expect }) => {
  await page.getByRole('searchbox', { name: 'Search messages', exact: true }).fill('zzz');
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByText('No matching messages')).toBeVisible();
}
