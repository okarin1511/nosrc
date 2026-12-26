// After closing every tab and visiting the app again on the same server, the finished game's "Scoreboard" counts are still shown.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  const sel = (p) => p.getByRole('combobox', { name: 'Playing as', exact: true });
  const sq = (p) => p.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  await sel(page).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await sel(second).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  for (const [who, i] of [['A', 0], ['B', 3], ['A', 1], ['B', 4], ['A', 2]]) {
    await sq(who === 'A' ? page : second).nth(i).click();
    await expect(sq(page).nth(i)).not.toHaveText('', { timeout: 8000 });
    await expect(sq(second).nth(i)).not.toHaveText('', { timeout: 8000 });
  }
  await expect(page.getByRole('status')).toHaveText('Alice wins!', { timeout: 8000 });
  await expect(page.getByRole('list', { name: 'Scoreboard', exact: true }).getByRole('listitem').filter({ hasText: 'Alice: 1' })).toBeVisible({ timeout: 8000 });
  await second.close();
  await page.close();
  const fresh = await newPage();
  const sb = fresh.getByRole('list', { name: 'Scoreboard', exact: true });
  await expect(sb.getByRole('listitem').filter({ hasText: 'Alice: 1' })).toBeVisible({ timeout: 8000 });
  await expect(sb.getByRole('listitem').filter({ hasText: 'Bob: 0' })).toBeVisible();
  await expect(sb.getByRole('listitem').filter({ hasText: 'Draws: 0' })).toBeVisible();
};
