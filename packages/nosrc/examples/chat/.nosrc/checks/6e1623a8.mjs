// After clicking "Edit" on "Hello team", changing the text to "Hello everyone" and clicking "Save", the message shows "Hello everyone" and the label "(edited)".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const list = page.getByRole('list', { name: 'Messages', exact: true });
  const item = list.getByRole('listitem').first();
  await item.getByRole('button', { name: 'Edit', exact: true }).click();
  await item.getByRole('textbox').fill('Hello everyone');
  await item.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(item).toContainText('Hello everyone');
  await expect(item).toContainText('(edited)');
}
