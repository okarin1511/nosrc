// After choosing "Alice" and clicking "Join as X", the status line shows "Waiting for opponent" and the "Join as X" button is no longer available.
export default async ({ page, expect }) => {
  await page.getByRole('combobox', { name: 'Playing as', exact: true }).selectOption('Alice');
  await page.getByRole('button', { name: 'Join as X', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Waiting for opponent');
  await expect(page.getByRole('button', { name: 'Join as X', exact: true })).toHaveCount(0);
};
