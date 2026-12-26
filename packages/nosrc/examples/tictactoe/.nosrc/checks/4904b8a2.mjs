// After "Reset game", both "Join as X" and "Join as O" are available again.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await second.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  await expect(page.getByRole('button', { name: 'Join as X', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset game', exact: true }).click();
  for (const p of [page, second]) {
    await expect(p.getByRole('button', { name: 'Join as X', exact: true })).toBeVisible({ timeout: 8000 });
    await expect(p.getByRole('button', { name: 'Join as O', exact: true })).toBeVisible({ timeout: 8000 });
  }
};
