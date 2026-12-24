// Clicking "Cancel" in the new channel form closes it and adds no channel.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'New channel', exact: true }).click();
  await page.getByRole('textbox', { name: 'Channel name', exact: true }).fill('design');
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Channel name', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Create', exact: true })).toHaveCount(0);
  const channels = page.getByRole('list', { name: 'Channels', exact: true });
  await expect(channels.getByRole('listitem')).toHaveCount(2);
  await expect(channels.getByRole('button', { name: 'design', exact: true })).toHaveCount(0);
}
