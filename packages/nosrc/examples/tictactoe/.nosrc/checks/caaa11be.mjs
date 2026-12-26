// After "Carol" spectates and "Alice" plays the top-left square in the other tab, the spectating tab shows "X" in the top-left square within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  const sel = (p) => p.getByRole('combobox', { name: 'Playing as', exact: true });
  const sq = (p) => p.getByRole('grid', { name: 'Board', exact: true }).getByRole('button');
  await sel(page).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await sel(second).selectOption('Bob');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  const third = await newPage();
  await sel(third).selectOption('Carol');
  await expect(third.getByText('Spectating', { exact: true })).toBeVisible({ timeout: 8000 });
  await sq(page).nth(0).click();
  await expect(sq(third).nth(0)).toHaveText('X', { timeout: 8000 });
};
