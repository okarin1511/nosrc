// Each message sent by the current user shows "Edit" and "Delete" buttons; messages from other users do not show them.
export default async ({ page, expect }) => {
  const msgs = page.getByRole('list', { name: 'Messages', exact: true });
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('From Alice');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const mine = msgs.getByRole('listitem').filter({ hasText: 'From Alice' });
  await expect(mine).toBeVisible();
  await expect(mine.getByRole('button', { name: 'Edit', exact: true })).toBeVisible();
  await expect(mine.getByRole('button', { name: 'Delete', exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  await expect(mine).toBeVisible();
  await expect(mine.getByRole('button', { name: 'Edit', exact: true })).toHaveCount(0);
  await expect(mine.getByRole('button', { name: 'Delete', exact: true })).toHaveCount(0);
}
