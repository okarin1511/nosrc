// After the first tab sends "One" and the second tab sends "Two", both tabs show "One" above "Two" within a few seconds.
export default async ({ page, expect, newPage }) => {
  const second = await newPage();
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('One');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(second.getByText('One', { exact: true })).toBeVisible({ timeout: 8000 });
  await second.getByRole('textbox', { name: 'Message', exact: true }).fill('Two');
  await second.getByRole('button', { name: 'Send', exact: true }).click();
  for (const p of [page, second]) {
    await expect(p.getByText('One', { exact: true })).toBeVisible({ timeout: 8000 });
    await expect(p.getByText('Two', { exact: true })).toBeVisible({ timeout: 8000 });
    const a = await p.getByText('One', { exact: true }).boundingBox();
    const b = await p.getByText('Two', { exact: true }).boundingBox();
    expect(a.y).toBeLessThan(b.y);
  }
}
