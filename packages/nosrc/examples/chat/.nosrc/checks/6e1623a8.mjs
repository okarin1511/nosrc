// After clicking "Edit" on "Hello team", changing the text to "Hello everyone" and clicking "Save", the message shows "Hello everyone" and the label "(edited)".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const list = page.getByRole('list', { name: 'Messages' });
  const item = list.getByRole('listitem').first();
  await item.getByRole('button', { name: 'Edit' }).click();
  await item.getByRole('textbox').fill('Hello everyone');
  await item.getByRole('button', { name: 'Save' }).click();
  await expect(item).toContainText('Hello everyone');
  await expect(item).toContainText('(edited)');
}
