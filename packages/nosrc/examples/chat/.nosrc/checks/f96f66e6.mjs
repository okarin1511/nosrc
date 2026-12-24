// After "Alice" leaves "general", the "Message" field is replaced by the text "Join this channel to post".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Members', exact: true }).click();
  await page.getByRole('region', { name: 'Members panel', exact: true }).getByRole('button', { name: 'Leave', exact: true }).click();
  await expect(page.getByText('Join this channel to post')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toHaveCount(0);
}
