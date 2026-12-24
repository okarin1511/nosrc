// After "Alice" sends "Lunch?" to "Bob" and the current user is switched to "Bob", the "Alice" entry under "Direct messages" shows an unread count of "1".
export default async ({ page, expect }) => {
  const people = page.getByRole('list', { name: 'People' });
  await people.getByRole('button', { name: 'Bob' }).click();
  await expect(page.getByRole('heading', { name: 'Bob', level: 1 })).toBeVisible();
  await page.getByRole('textbox', { name: 'Message' }).fill('Lunch?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('list', { name: 'Messages' })).toContainText('Lunch?');
  await page.getByRole('combobox', { name: 'Current user' }).selectOption('Bob');
  const alice = people.getByRole('listitem').filter({ hasText: 'Alice' });
  await expect(alice).toContainText('1');
}
