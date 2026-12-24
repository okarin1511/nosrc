// After clicking "Edit" and then "Cancel edit", the message text is unchanged and has no "(edited)" label.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').first();
  await item.getByRole('button', { name: 'Edit', exact: true }).click();
  await item.getByRole('textbox').fill('Changed');
  await item.getByRole('button', { name: 'Cancel edit', exact: true }).click();
  await expect(item).toContainText('Hello team');
  await expect(item).not.toContainText('Changed');
  await expect(item).not.toContainText('(edited)');
}
