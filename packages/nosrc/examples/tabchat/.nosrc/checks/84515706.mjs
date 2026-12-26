// Adding a channel named "general" when "general" already exists shows the message "Channel already exists" and adds no second "general".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'New channel', exact: true }).fill('general');
  await page.getByRole('button', { name: 'Add channel', exact: true }).click();
  await expect(page.getByText('Channel already exists')).toBeVisible();
  await expect(page.getByRole('list', { name: 'Channels', exact: true }).getByRole('button', { name: 'general', exact: true })).toHaveCount(1);
}
