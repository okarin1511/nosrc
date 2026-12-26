// Clicking a square as "Bob" while the status line shows "Alice's turn (X)" does nothing and the square stays empty.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await second.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(second.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  const squares = second.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  await squares.nth(4).click();
  await expect(squares.nth(4)).toHaveText('');
  await expect(second.getByRole('status')).toHaveText("Alice's turn (X)");
};
