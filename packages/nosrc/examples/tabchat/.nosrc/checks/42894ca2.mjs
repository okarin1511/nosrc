// On a fresh visit the message list of "general" shows the text "No messages yet".
export default async ({ page, expect }) => {
  await expect(page.getByText('No messages yet')).toBeVisible();
}
