// Creating a channel named "general" when it already exists shows the text "Channel name already exists" and adds no second "general".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'New channel', exact: true }).click();
  await page.getByRole('textbox', { name: 'Channel name', exact: true }).fill('general');
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await expect(page.getByText('Channel name already exists')).toBeVisible();
  await expect(page.getByRole('list', { name: 'Channels', exact: true }).getByRole('button', { name: 'general', exact: true })).toHaveCount(1);
}
