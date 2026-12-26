// After reloading the page, the "Playing as" switcher still shows the person chosen before in that tab.
export default async ({ page, expect }) => {
  const sel = page.getByRole('combobox', { name: 'Playing as', exact: true });
  await sel.selectOption('Carol');
  await expect(sel).toHaveValue('Carol');
  await page.reload();
  await expect(sel).toHaveValue('Carol');
};
