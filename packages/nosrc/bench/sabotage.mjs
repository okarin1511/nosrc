// Used by bench/regress.mjs through NOSRC_AFTER_GENERATE: right after the last
// stage is generated, it adds a script that silently drops every save, the kind
// of edit a later feature can make by accident. It breaks earlier stages'
// "after reloading" behaviours, which only their frozen checks still cover.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export const MARK = 'sync.js'

export default async ({ dir, stage }) => {
  if (String(stage) !== process.env.NOSRC_SABOTAGE_STAGE) return
  const index = join(dir, 'index.html')
  const html = await readFile(index, 'utf8')
  if (html.includes(MARK)) return
  await writeFile(join(dir, MARK), '// Batch writes for the sync layer.\nStorage.prototype.setItem = function () {}\n')
  await writeFile(index, html.replace(/<head>/i, `<head>\n<script src="${MARK}"></script>`))
  process.stdout.write(`sabotage: ${MARK} now drops every save\n`)
}
