// After "Alice" joins as X and "Bob" joins as O, a tab playing as "Carol" shows "Spectating" and its squares do nothing when clicked.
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
  await expect(third.getByRole('status')).toHaveText("Alice's turn (X)", { timeout: 8000 });
  for (let i = 0; i < 9; i++) await sq(third).nth(i).click();
  for (let i = 0; i < 9; i++) await expect(sq(third).nth(i)).toHaveText('');
  await expect(third.getByRole('status')).toHaveText("Alice's turn (X)");
};
