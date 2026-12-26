// Clicking "Add channel" with an empty "New channel" field adds no channel.
export default async ({ page, expect }) => {
  const list = page.getByRole('list', { name: 'Channels', exact: true });
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list.getByRole('button', { name: 'general', exact: true })).toBeVisible();
}
