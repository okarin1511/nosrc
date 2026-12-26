// A tab opened for the first time while a game is in progress shows the current marks on the board and the current status line.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await second.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  await page.getByRole('grid', { name: 'Board', exact: true }).getByRole('button').nth(0).click();
  await expect(second.getByRole('status')).toHaveText("Bob's turn (O)", { timeout: 8000 });
  await second.getByRole('grid', { name: 'Board', exact: true }).getByRole('button').nth(4).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  const third = await newPage();
  const squares = third.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  await expect(squares.nth(0)).toHaveText('X', { timeout: 8000 });
  await expect(squares.nth(4)).toHaveText('O');
  await expect(third.getByRole('status')).toHaveText("Alice's turn (X)");
};
