// After "Alice" joins as X in the first tab, the second tab shows "Join as X" as no longer available within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await expect(second.getByRole('button', { name: 'Join as X', exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await expect(second.getByRole('button', { name: 'Join as X', exact: true })).toHaveCount(0, { timeout: 8000 });
};
