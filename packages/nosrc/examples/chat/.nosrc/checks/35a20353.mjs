// After clicking "Edit" and then "Cancel edit", the message text is unchanged and has no "(edited)" label.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').first();
  await item.getByRole('button', { name: 'Edit' }).click();
  await item.getByRole('textbox').fill('Changed');
  await item.getByRole('button', { name: 'Cancel edit' }).click();
  await expect(item).toContainText('Hello team');
  await expect(item).not.toContainText('Changed');
  await expect(item).not.toContainText('(edited)');
}
