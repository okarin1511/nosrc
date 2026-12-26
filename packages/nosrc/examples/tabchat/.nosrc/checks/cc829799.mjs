// After clicking "Delete" on the message "Oops", the message list no longer shows "Oops".
export default async ({ page, expect }) => {
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Oops');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(msgs.getByText('Oops', { exact: true })).toBeVisible();
  await msgs.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByText('Oops', { exact: true })).toHaveCount(0);
}
