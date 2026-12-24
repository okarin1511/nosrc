// On a fresh visit, the "general" channel shows the text "No messages yet" and no messages.
export default async ({ page, expect }) => {
  await expect(page.getByRole('heading', { name: 'general', level: 1 })).toBeVisible();
  await expect(page.getByText('No messages yet')).toBeVisible();
  await expect(page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem')).toHaveCount(0);
}
