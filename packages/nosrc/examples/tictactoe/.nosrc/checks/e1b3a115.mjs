// The "Play again" button is not shown while a game is in progress.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await second.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  await expect(second.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  const again = (p) => p.getByRole('button', { name: 'Play again', exact: true });
  const sq = (p) => p.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  await expect(again(page)).toHaveCount(0);
  await expect(again(second)).toHaveCount(0);
  await sq(page).nth(0).click();
  await expect(sq(second).nth(0)).toHaveText('X', { timeout: 8000 });
  await expect(again(page)).toHaveCount(0);
  await expect(again(second)).toHaveCount(0);
};
