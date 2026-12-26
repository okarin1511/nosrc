// After "Bob" (O) completes a column or a diagonal, both tabs show the status line "Bob wins!".
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await second.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  const sq = (p) => p.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  // Bob completes the middle column (squares 2, 5, 8 by index 1, 4, 7)
  const moves = [['A', 0], ['B', 1], ['A', 3], ['B', 4], ['A', 8], ['B', 7]];
  for (const [who, i] of moves) {
    const p = who === 'A' ? page : second;
    await sq(p).nth(i).click();
    await expect(sq(page).nth(i)).not.toHaveText('', { timeout: 8000 });
    await expect(sq(second).nth(i)).not.toHaveText('', { timeout: 8000 });
  }
  await expect(page.getByRole('status')).toHaveText('Bob wins!', { timeout: 8000 });
  await expect(second.getByRole('status')).toHaveText('Bob wins!', { timeout: 8000 });
};
