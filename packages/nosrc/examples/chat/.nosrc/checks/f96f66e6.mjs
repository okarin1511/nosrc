// After "Alice" leaves "general", the "Message" field is replaced by the text "Join this channel to post".
export default async ({ page, expect }) => {
  await page.getByRole('button', { name: 'Members' }).click();
  await page.getByRole('region', { name: 'Members panel' }).getByRole('button', { name: 'Leave' }).click();
  await expect(page.getByText('Join this channel to post')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Message' })).toHaveCount(0);
}
