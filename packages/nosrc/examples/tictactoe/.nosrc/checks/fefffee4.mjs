// After "Alice" joins as X, choosing "Alice" as the current user in the second tab and clicking "Join as O" is rejected and the status line stays "Waiting for opponent".
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  const sel = (p) => p.getByRole('combobox', { name: 'Playing as', exact: true });
  await sel(page).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Waiting for opponent', { timeout: 8000 });
  await sel(second).selectOption('Alice');
  await second.getByRole('button', { name: 'Join as O', exact: true }).click();
  await expect(second.getByRole('status')).toHaveText('Waiting for opponent', { timeout: 8000 });
  await expect(page.getByRole('status')).toHaveText('Waiting for opponent');
};
