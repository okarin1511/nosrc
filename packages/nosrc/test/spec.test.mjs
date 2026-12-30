import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseSpec } from '../lib/spec.mjs'

test('a flat behaviour list is one stage', () => {
  const s = parseSpec('# A\n\n## Behaviors\n\n- one\n- two\n')
  assert.equal(s.stages.length, 1)
  assert.deepEqual(s.behaviors.map(b => [b.text, b.stage]), [['one', 1], ['two', 1]])
})

test('### headings split behaviours into ordered stages', () => {
  const s = parseSpec('# A\n\n## Behaviors\n\n### Stage 1: Core\n- one\n\n### Empty\n\n### Stage 2: More\n- two\n- three\n\n## Notes\n- not a behaviour\n')
  assert.deepEqual(s.stages.map(x => [x.n, x.name, x.behaviors.length]), [[1, 'Stage 1: Core', 1], [2, 'Stage 2: More', 2]])
  assert.deepEqual(s.behaviors.map(b => b.stage), [1, 2, 2])
})

test('behaviour ids depend only on the sentence', () => {
  const a = parseSpec('## Behaviors\n- same\n').behaviors[0]
  const b = parseSpec('# Other\n## Behaviors\n### S\n- same\n').behaviors[0]
  assert.equal(a.id, b.id)
})

test('a stage key changes with the text above the behaviours and with its own or earlier behaviours only', async () => {
  const { stageKey } = await import('../lib/spec.mjs')
  const base = parseSpec('# A\n\n## Behaviors\n### One\n- a\n### Two\n- b\n')
  const later = parseSpec('# A\n\n## Behaviors\n### One\n- a\n### Two\n- b\n- c\n')
  const intro = parseSpec('# A, reworded\n\n## Behaviors\n### One\n- a\n### Two\n- b\n')
  assert.equal(stageKey(base, 1), stageKey(later, 1))
  assert.notEqual(stageKey(base, 2), stageKey(later, 2))
  assert.notEqual(stageKey(base, 1), stageKey(intro, 1))
})
