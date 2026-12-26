// Clicking a square that already holds a mark leaves it unchanged and does not change whose turn it is.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await second.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  const squares = page.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  await squares.nth(0).click();
  await expect(squares.nth(0)).toHaveText('X');
  await expect(page.getByRole('status')).toHaveText("Bob's turn (O)");
  // Bob clicks the occupied square
  await second.getByRole('grid', { name: 'Board', exact: true }).getByRole('button').nth(0).click();
  await expect(squares.nth(0)).toHaveText('X');
  await expect(page.getByRole('status')).toHaveText("Bob's turn (O)");
  await expect(second.getByRole('status')).toHaveText("Bob's turn (O)");
  await expect(second.getByRole('grid', { name: 'Board', exact: true }).getByRole('button').nth(0)).toHaveText('X');
};
