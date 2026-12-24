// Clicking "Send" with an empty "Message" field adds no message, and clicking "Send" with only spaces also adds no message.
export default async ({ page, expect }) => {
  const box = page.getByRole('textbox', { name: 'Message' });
  const items = page.getByRole('list', { name: 'Messages' }).getByRole('listitem');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(items).toHaveCount(0);
  await box.fill('   ');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(items).toHaveCount(0);
  await expect(page.getByText('No messages yet')).toBeVisible();
}
