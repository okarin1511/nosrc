#!/usr/bin/env node
// Records a real nosrc session as an asciinema v2 cast: each command's output
// with the time it appeared. Paths are made relative to the working directory
// so no home directory ends up in the recording.
//
//   node docs/record.mjs <out.cast> <workdir> :: <command> [args] :: <command> [args] ...
import { spawn } from 'node:child_process'
import { writeFile, mkdir } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'

const argv = process.argv.slice(2)
const [out, workdir] = argv
const commands = []
for (const a of argv.slice(2)) a === '::' ? commands.push([]) : commands.at(-1)?.push(a)
const cwd = resolve(workdir)
await mkdir(cwd, { recursive: true })
const scrub = s => s.split(`${cwd}/`).join('').split(cwd).join('.').split(process.env.HOME).join('~')

const events = []
const t0 = Date.now()
const emit = text => events.push([(Date.now() - t0) / 1000, 'o', text])
for (const [cmd, ...args] of commands) {
  const shown = [cmd === 'node' ? 'nosrc' : cmd, ...args.slice(cmd === 'node' ? 1 : 0)]
  emit(`$ ${shown.map(a => (/\s/.test(a) ? `"${a}"` : a)).join(' ')}\r\n`)
  await new Promise((done, fail) => {
    const p = spawn(cmd, args, { cwd, env: { ...process.env, NOSRC_NO_OPEN: '1' } })
    const pipe = d => { const s = scrub(d.toString()); process.stdout.write(s); emit(s.replace(/\n/g, '\r\n')) }
    p.stdout.on('data', pipe)
    p.stderr.on('data', pipe)
    p.on('error', fail)
    p.on('close', done)
  })
}
const header = { version: 2, width: 110, height: 32, timestamp: Math.round(t0 / 1000), title: 'nosrc new + nosrc build' }
await mkdir(dirname(resolve(out)), { recursive: true })
await writeFile(out, [JSON.stringify(header), ...events.map(e => JSON.stringify(e))].join('\n') + '\n')
