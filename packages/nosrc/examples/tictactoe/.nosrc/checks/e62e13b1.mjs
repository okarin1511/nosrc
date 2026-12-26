// After "Alice" wins once, the "Scoreboard" shows "Alice: 1" in both tabs and "Bob: 0".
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
  for (const p of [page, second]) {
    const sb = p.getByRole('list', { name: 'Scoreboard', exact: true });
    await expect(sb.getByRole('listitem').filter({ hasText: 'Alice: 1' })).toBeVisible({ timeout: 8000 });
    await expect(sb.getByRole('listitem').filter({ hasText: 'Bob: 0' })).toBeVisible();
  }
};
