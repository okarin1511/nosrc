// After adding the channel "random", the heading above the messages reads "random" and its message list shows "No messages yet".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'New channel', exact: true }).fill('random');
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'random', exact: true })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Messages', exact: true })).toContainText('No messages yet');
}
