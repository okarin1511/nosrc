// On a fresh visit, the "Channels" heading lists "general" and "random", the "Current user" switcher shows "Alice", the "Direct messages" heading lists "Bob" and "Carol", and "general" is selected with the heading "general".
export default async ({ page, expect }) => {
  await expect(page.getByRole('heading', { name: 'Channels' })).toBeVisible();
  const channels = page.getByRole('list', { name: 'Channels' });
  await expect(channels.getByRole('button', { name: 'general', exact: true })).toBeVisible();
  await expect(channels.getByRole('button', { name: 'random', exact: true })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Current user' }).getByRole('option', { selected: true })).toHaveText('Alice');
  await expect(page.getByRole('heading', { name: 'Direct messages' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Bob', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Carol', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'general', exact: true })).toBeVisible();
}
