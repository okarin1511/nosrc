// After a new channel "design" is created and the page is reloaded, "design" is still in the "Channels" list.
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'New channel' }).click();
  await page.getByRole('textbox', { name: 'Channel name' }).fill('design');
  await page.getByRole('button', { name: 'Create' }).click();
  const btn = page.getByRole('list', { name: 'Channels' }).getByRole('button', { name: 'design' });
  await expect(btn).toBeVisible();
  await page.reload();
  await expect(btn).toBeVisible();
}
