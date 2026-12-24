// Clicking "Save" in an edit with the text cleared keeps the original text and shows "Message cannot be empty".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').first();
  await item.getByRole('button', { name: 'Edit', exact: true }).click();
  await item.getByRole('textbox').fill('');
  await item.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Message cannot be empty')).toBeVisible();
  await item.getByRole('button', { name: 'Cancel edit', exact: true }).click();
  await expect(item).toContainText('Hello team');
}
