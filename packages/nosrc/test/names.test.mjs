import { test } from 'node:test'
import assert from 'node:assert/strict'
import { namesIn, hiddenNames, withNames, NAMES_HEADING } from '../lib/names.mjs'
import { parseSpec } from '../lib/spec.mjs'

const check = `export default async ({ page, expect }) => {
  await page.getByRole('textbox', { name: 'Message' }).fill('hi')
  await page.getByRole('list', { name: "Messages", exact: true }).getByText('hi')
  await page.getByLabel('Current user').selectOption('Bob')
  await page.getByRole('heading', { name: /^To do/ })
}`

test('finds role names, labels and placeholders, skipping regex names', () => {
  assert.deepEqual(namesIn(check), [
    { role: 'textbox', name: 'Message' }, { role: 'list', name: 'Messages' }, { role: 'label', name: 'Current user' }])
})

test('a name is hidden when app.md never mentions it', () => {
  const spec = 'The "Message" field and the "Current user" switcher.'
  assert.deepEqual(hiddenNames(spec, [{ id: 'a', source: check }]).map(h => h.name), ['Messages'])
})

test('withNames adds the section after Behaviors without changing behaviours, and replaces it on rewrite', () => {
  const spec = '# A\n\n## Behaviors\n\n- one\n'
  const once = withNames(spec, [{ role: 'list', name: 'Messages' }])
  assert.match(once, new RegExp(`${NAMES_HEADING}[\\s\\S]*a list named "Messages"`))
  assert.deepEqual(parseSpec(once).behaviors.map(b => b.text), ['one'])
  const twice = withNames(once, [{ role: 'label', name: 'Amount' }])
  assert.equal(twice.split(NAMES_HEADING).length, 2)
  assert.match(twice, /labelled "Amount"/)
  assert.doesNotMatch(twice, /Messages/)
})

test('a container name counts as stated only next to its role word', () => {
  const src = `getByRole('list', { name: 'Channels' }); getByRole('dialog', { name: 'New channel' })`
  assert.deepEqual(hiddenNames('the "Channels" heading and the "New channel" dialog', [{ id: 'a', source: src }]).map(h => h.name), ['Channels'])
  assert.deepEqual(hiddenNames('the "Channels" list', [{ id: 'a', source: src }]).map(h => h.name), ['New channel'])
})

test('names already written to app.md are still reported, so a rewrite keeps them', () => {
  const src = `getByRole('list', { name: 'Messages' })`
  const spec = withNames('# A\n\n## Behaviors\n\n- one\n', [{ role: 'list', name: 'Messages' }])
  assert.deepEqual(hiddenNames(spec, [{ id: 'a', source: src }]).map(h => h.name), ['Messages'])
})
