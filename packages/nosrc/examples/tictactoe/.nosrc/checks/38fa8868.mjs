// After a finished game, a "Play again" button appears in both tabs, and clicking it clears the board, keeps the same two players in the same roles, and shows "Alice's turn (X)" when "Alice" is X.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await second.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  const sq = (p) => p.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  const moves = [['A', 0], ['B', 3], ['A', 1], ['B', 4], ['A', 2]];
  for (const [who, i] of moves) {
    const p = who === 'A' ? page : second;
    await sq(p).nth(i).click();
    await expect(sq(page).nth(i)).not.toHaveText('', { timeout: 8000 });
    await expect(sq(second).nth(i)).not.toHaveText('', { timeout: 8000 });
  }
  const again = (p) => p.getByRole('button', { name: 'Play again', exact: true });
  await expect(again(page)).toBeVisible({ timeout: 8000 });
  await expect(again(second)).toBeVisible({ timeout: 8000 });
  await again(page).click();
  for (const p of [page, second]) {
    for (let i = 0; i < 9; i++) await expect(sq(p).nth(i)).toHaveText('', { timeout: 8000 });
    await expect(p.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  }
  // same roles: Alice still plays X and Bob still plays O
  await sq(page).nth(0).click();
  await expect(sq(second).nth(0)).toHaveText('X', { timeout: 8000 });
  await expect(second.getByRole('status')).toHaveText("Bob's turn (O)", { timeout: 8000 });
  await sq(second).nth(4).click();
  await expect(sq(page).nth(4)).toHaveText('O', { timeout: 8000 });
};
