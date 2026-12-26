// After a win, clicking any empty square does nothing and no further mark appears.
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
  await expect(page.getByRole('status')).toHaveText('Alice wins!', { timeout: 8000 });
  await expect(second.getByRole('status')).toHaveText('Alice wins!', { timeout: 8000 });
  await sq(second).nth(8).click();
  await sq(page).nth(5).click();
  await sq(page).nth(6).click();
  await sq(second).nth(7).click();
  for (const i of [5, 6, 7, 8]) {
    await expect(sq(page).nth(i)).toHaveText('');
    await expect(sq(second).nth(i)).toHaveText('');
  }
};
