// Clicking "Reset game" after some moves clears all nine squares in both tabs and the status line shows "Waiting for players".
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await second.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  const sq = (p) => p.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  const moves = [['A', 0], ['B', 4]];
  for (const [who, i] of moves) {
    const p = who === 'A' ? page : second;
    await sq(p).nth(i).click();
    await expect(sq(page).nth(i)).not.toHaveText('', { timeout: 8000 });
    await expect(sq(second).nth(i)).not.toHaveText('', { timeout: 8000 });
  }
  await page.getByRole('button', { name: 'Reset game', exact: true }).click();
  for (const p of [page, second]) {
    for (let i = 0; i < 9; i++) await expect(sq(p).nth(i)).toHaveText('', { timeout: 8000 });
    await expect(p.getByRole('status')).toHaveText('Waiting for players', { timeout: 8000 });
  }
};
