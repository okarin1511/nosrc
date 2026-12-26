// After clearing the text while editing a message and clicking "Save", the message keeps its original text.
export default async ({ page, expect }) => {
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Keep me');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(msgs.getByText('Keep me', { exact: true })).toBeVisible();
  await msgs.getByRole('button', { name: 'Edit', exact: true }).click();
  await msgs.getByRole('textbox').fill('');
  await msgs.getByRole('button', { name: 'Save', exact: true }).click();
  const cancel = msgs.getByRole('button', { name: 'Cancel', exact: true });
  if (await cancel.count()) await cancel.click();
  await expect(msgs.getByText('Keep me', { exact: true })).toBeVisible();
}
