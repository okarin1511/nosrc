// After "Alice" reacts "👍" on a message and then "Bob" reacts "👍" on it, the message shows "👍 2".
export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('Hello team');
  await page.getByRole('button', { name: 'Send' }).click();
  const item = page.getByRole('list', { name: 'Messages' }).getByRole('listitem').filter({ hasText: 'Hello team' });
  await item.getByRole('button', { name: '👍' }).click();
  await expect(item).toContainText('👍 1');
  await page.getByRole('combobox', { name: 'Current user' }).selectOption('Bob');
  await expect(item).toHaveCount(1);
  await item.getByRole('button', { name: '👍' }).click();
  await expect(item).toContainText('👍 2');
}
