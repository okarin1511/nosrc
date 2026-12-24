// Each message you authored has "Edit" and "Delete" buttons, and a message by another person shows neither.
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello team');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await expect(item.getByRole('button', { name: 'Edit', exact: true })).toBeVisible();
  await expect(item.getByRole('button', { name: 'Delete', exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  await expect(item).toHaveCount(1);
  await expect(item.getByRole('button', { name: 'Edit', exact: true })).toHaveCount(0);
  await expect(item.getByRole('button', { name: 'Delete', exact: true })).toHaveCount(0);
}
