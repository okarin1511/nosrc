// Clicking "Cancel" in the new channel form closes it and adds no channel.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'New channel' }).click();
  await page.getByRole('textbox', { name: 'Channel name' }).fill('design');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('textbox', { name: 'Channel name' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Create' })).toHaveCount(0);
  const channels = page.getByRole('list', { name: 'Channels' });
  await expect(channels.getByRole('listitem')).toHaveCount(2);
  await expect(channels.getByRole('button', { name: 'design' })).toHaveCount(0);
}
