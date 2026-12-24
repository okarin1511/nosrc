// Clicking "Save" in an edit with the text cleared keeps the original text and shows "Message cannot be empty".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').first();
  await item.getByRole('button', { name: 'Edit' }).click();
  await item.getByRole('textbox').fill('');
  await item.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Message cannot be empty')).toBeVisible();
  await item.getByRole('button', { name: 'Cancel edit' }).click();
  await expect(item).toContainText('Hello team');
}
