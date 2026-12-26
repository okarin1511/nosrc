// A "Search messages" field is shown above the message list.
export default async ({ page, expect }) => {
  const search = page.getByRole('searchbox', { name: 'Search messages', exact: true });
  const list = page.getByRole('list', { name: 'Messages', exact: true });
  await expect(search).toBeVisible();
  const a = await search.boundingBox();
  const b = await list.boundingBox();
  expect(a.y + a.height).toBeLessThanOrEqual(b.y + 1);
}
