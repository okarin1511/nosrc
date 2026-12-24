// Clicking "Create" with an empty "Channel name" field creates no channel and the form stays open with the text "Channel name is required".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'New channel' }).click();
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByText('Channel name is required')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Channel name' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Channels' }).getByRole('listitem')).toHaveCount(2);
}
