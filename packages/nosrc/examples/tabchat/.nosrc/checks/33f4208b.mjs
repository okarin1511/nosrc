// After clicking "Edit" on a message and then clicking "Cancel", the original text is unchanged.
export default async ({ page, expect }) => {
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Original');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(msgs.getByText('Original', { exact: true })).toBeVisible();
  await msgs.getByRole('button', { name: 'Edit', exact: true }).click();
  await msgs.getByRole('textbox').fill('Changed');
  await msgs.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(msgs.getByText('Original', { exact: true })).toBeVisible();
  await expect(msgs.getByText('Changed')).toHaveCount(0);
}
