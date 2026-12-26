// After reloading the page in the middle of a game, the board, the players, whose turn it is and the "Scoreboard" are all still shown as before.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  const sel = (p) => p.getByRole('combobox', { name: 'Playing as', exact: true });
  const sq = (p) => p.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  await sel(page).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await sel(second).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  await sq(page).nth(0).click();
  await expect(sq(second).nth(0)).toHaveText('X', { timeout: 8000 });
  await sq(second).nth(4).click();
  await expect(sq(page).nth(4)).toHaveText('O', { timeout: 8000 });
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  await page.reload();
  await expect(sq(page).nth(0)).toHaveText('X', { timeout: 8000 });
  await expect(sq(page).nth(4)).toHaveText('O');
  for (const i of [1, 2, 3, 5, 6, 7, 8]) await expect(sq(page).nth(i)).toHaveText('');
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)");
  await expect(page.getByRole('button', { name: 'Join as X', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Join as O', exact: true })).toHaveCount(0);
  const sb = page.getByRole('list', { name: 'Scoreboard', exact: true });
  for (const t of ['Alice: 0', 'Bob: 0', 'Carol: 0', 'Draws: 0']) {
    await expect(sb.getByRole('listitem').filter({ hasText: t })).toBeVisible();
  }
};
