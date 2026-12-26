// After "Bob" is chosen as current user in the second tab and sends "Hi" in "general", the first tab shows "Hi" with "Bob" within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await second.getByRole('combobox', { name: 'Current user', exact: true }).selectOption('Bob');
  await second.getByRole('textbox', { name: 'Message', exact: true }).fill('Hi');
  await second.getByRole('button', { name: 'Send', exact: true }).click();
  const item = page.getByRole('list', { name: 'Messages', exact: true }).getByRole('listitem').filter({ hasText: 'Hi' });
  await expect(item).toBeVisible({ timeout: 8000 });
  await expect(item).toContainText('Bob');
}
