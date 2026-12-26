// After "Alice" (X) clicks the top-left square in the first tab, the second tab shows "X" in its top-left square within a few seconds, without reloading.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await second.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  await page.getByRole('grid', { name: 'Board', exact: true }).getByRole('button').nth(0).click();
  await expect(second.getByRole('grid', { name: 'Board', exact: true }).getByRole('button').nth(0)).toHaveText('X', { timeout: 8000 });
};
