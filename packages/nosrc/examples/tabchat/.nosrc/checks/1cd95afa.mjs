// After clicking "Edit" on "Helo", changing the text to "Hello" and clicking "Save", the message list shows "Hello" and no longer shows "Helo".
export default async ({ page, expect }) => {
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Helo');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(msgs.getByText('Helo', { exact: true })).toBeVisible();
  await msgs.getByRole('button', { name: 'Edit', exact: true }).click();
  await msgs.getByRole('textbox').fill('Hello');
  await msgs.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(msgs.getByText('Hello', { exact: true })).toBeVisible();
  await expect(msgs.getByText('Helo', { exact: true })).toHaveCount(0);
}
