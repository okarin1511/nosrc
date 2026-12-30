#!/usr/bin/env node
import { readFile, writeFile, rm, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { readSpec, stageKey } from '../lib/spec.mjs'
import { generate } from '../lib/build.mjs'
import { compileChecks, readChecks, runChecks, writeProbe } from '../lib/checks.mjs'
import { serve, startAppServer, SERVER } from '../lib/serve.mjs'
import { expandIdea } from '../lib/new.mjs'
import { hiddenNames, withNames } from '../lib/names.mjs'
import { reviewChecks } from '../lib/review.mjs'
import { approveServer, pendingChecks, uncheckedBehaviours } from '../lib/approve.mjs'
import { appStatus, formatStatus, changeSummary } from '../lib/status.mjs'
import { spawn } from 'node:child_process'
import { setBudget, spentSoFar, BudgetSpent } from '../lib/claude.mjs'

const FIX_ROUNDS = Number(process.env.NOSRC_FIX_ROUNDS ?? 3)
const say = s => process.stdout.write(`${s}\n`)

const USAGE = `nosrc — your app is its spec; code is a build artifact.

  nosrc new "<idea>" <dir>   write dir/app.md from a one-line idea: pages, data, staged behaviours
  nosrc build [dir] [--auto] [--budget <usd>]
                             build stage by stage until every behaviour passes; earlier stages' checks keep running.
                             New checks wait for \`nosrc approve\` unless --auto. --budget stops the build cleanly
                             once about that much is spent (exit 3); the next build carries on where it stopped
  nosrc rebuild [dir] [--budget <usd>]   delete the generated code, then build it again from app.md alone
  nosrc names [dir] [--write]  list names the frozen checks use that app.md never states; --write adds them to app.md
  nosrc serve [dir]          run the built app (its own server.mjs if it has one, data kept in .nosrc/data)
  nosrc approve [dir]        open a local page to approve or reject checks waiting to be frozen
  nosrc review [dir]         re-read every frozen check against its sentence, without the app, and flag wrong ones
  nosrc status [dir]         each behaviour: frozen and passing, failing, waiting for approval, no check, or new;
                             what changed in app.md since the last build, and the total spent so far. No model calls
  nosrc check [dir] [--app <dir>]   run the frozen checks against the build, or another app, with no model calls (CI);
                                    exits 1 if any behaviour fails or has no check`

async function newApp(idea, dir) {
  if (!idea || !dir) throw new Error('usage: nosrc new "<one-line idea>" <dir>')
  const spec = join(resolve(dir), 'app.md')
  if (existsSync(spec)) throw new Error(`${spec} already exists`)
  say(`expanding "${idea}" into app.md…`)
  const r = await expandIdea(idea)
  await mkdir(resolve(dir), { recursive: true })
  await writeFile(spec, r.text)
  for (const s of r.spec.stages) say(`  ${s.name}: ${s.behaviors.length} behaviours`)
  say(`${r.spec.behaviors.length} behaviours in ${r.spec.stages.length} stages · $${r.cost.toFixed(2)} · ${spec}`)
  if (r.problems.length) say(`warning: ${r.problems.join('; ')}`)
}

const line = r => `  ${r.pass ? '✓' : '✗'} ${r.text}`

async function names(dir, write) {
  const root = resolve(dir)
  const spec = await readSpec(join(root, 'app.md'))
  const checks = join(root, '.nosrc', 'checks')
  const hidden = hiddenNames(spec.text, await readChecks(spec.behaviors.filter(b => existsSync(join(checks, `${b.id}.mjs`))), checks))
  for (const h of hidden) say(`  ${h.role} "${h.name}"  (${h.checks.length} check${h.checks.length > 1 ? 's' : ''})`)
  say(`${hidden.length} name${hidden.length === 1 ? '' : 's'} the checks rely on that app.md does not state`)
  if (write && hidden.length) {
    await writeFile(join(root, 'app.md'), withNames(spec.text, hidden))
    say('added them to app.md')
  }
}

async function review(dir) {
  const root = resolve(dir)
  const spec = await readSpec(join(root, 'app.md'))
  const checks = join(root, '.nosrc', 'checks')
  let cost = 0, flagged = 0
  const runs = await Promise.all(spec.stages.map(async s =>
    reviewChecks(spec.text, await readChecks(s.behaviors.filter(b => existsSync(join(checks, `${b.id}.mjs`))), checks))))
  for (const r of runs) {
    cost += r.cost
    if (r.unreadable) say(`  ? unreadable review: ${r.unreadable}`)
    for (const f of r.flagged) {
      flagged++
      say(`  ! ${f.id}: ${spec.behaviors.find(b => b.id === f.id).text}\n    ${f.why}`)
    }
  }
  say(`${flagged} of ${spec.behaviors.length} checks flagged · $${cost.toFixed(2)}`)
}

async function approve(dir) {
  const root = resolve(dir)
  const paths = { checks: join(root, '.nosrc', 'checks'), pending: join(root, '.nosrc', 'pending'), spec: join(root, 'app.md') }
  const waiting = await pendingChecks(paths)
  const gaps = await uncheckedBehaviours(paths)
  if (!waiting.length && !gaps.length) return say('no checks are waiting for approval and every behaviour has a check')
  const server = await approveServer(paths)
  say(`${waiting.length} check${waiting.length === 1 ? '' : 's'} to approve and ${gaps.length} behaviour${gaps.length === 1 ? '' : 's'} with no check at ${server.url}\nverdicts go to ${join(paths.checks, 'approvals.json')}; press Ctrl-C when done, then run nosrc build again`)
  if (process.platform === 'darwin' && !process.env.NOSRC_NO_OPEN) spawn('open', [server.url], { stdio: 'ignore', detached: true }).unref()
  await new Promise(r => process.on('SIGINT', r))
  server.close()
}

async function status(dir) {
  const root = resolve(dir)
  const nosrc = join(root, '.nosrc')
  const paths = { checks: join(nosrc, 'checks'), pending: join(nosrc, 'pending'), state: join(nosrc, 'state.json'), report: join(nosrc, 'report.json') }
  if (!existsSync(join(root, 'app.md'))) throw new Error(`no app.md in ${root}`)
  const spec = await readSpec(join(root, 'app.md'))
  say(formatStatus(spec, await appStatus(spec, paths)))
}

async function serveApp(dir) {
  const root = resolve(dir)
  const build = join(root, '.nosrc', 'build')
  if (!existsSync(join(build, 'index.html'))) throw new Error(`nothing built in ${build}: run nosrc build first`)
  let app
  if (existsSync(join(build, SERVER))) {
    const data = join(root, '.nosrc', 'data')
    await mkdir(data, { recursive: true })
    app = await startAppServer(build, { dataDir: data })
    say(`${SERVER} running at ${app.url} (data in ${data}); Ctrl-C to stop`)
  } else {
    app = await serve(build)
    say(`static app at ${app.url}; Ctrl-C to stop`)
  }
  await new Promise(r => process.on('SIGINT', r))
  await app.close()
}

async function main([cmd, dir = '.', ...rest]) {
  if (cmd === 'serve') return serveApp(dir)
  if (cmd === 'approve') return approve(dir)
  if (cmd === 'review') return review(dir)
  if (cmd === 'status') return status(dir)
  if (cmd === 'new') return newApp(dir === '.' ? undefined : dir, rest[0])
  if (cmd === 'names') return names(dir.startsWith('--') ? '.' : dir, [dir, ...rest].includes('--write'))
  if (!['build', 'rebuild', 'check'].includes(cmd)) return say(USAGE)
  if (dir.startsWith('--')) { rest.unshift(dir); dir = '.' }
  const root = resolve(dir)
  const appAt = rest.indexOf('--app')
  const paths = {
    spec: join(root, 'app.md'),
    build: appAt >= 0 ? resolve(rest[appAt + 1]) : join(root, '.nosrc', 'build'),
    checks: join(root, '.nosrc', 'checks'),
    shots: join(root, '.nosrc', 'shots'),
    work: join(root, '.nosrc', 'work'),
    pending: join(root, '.nosrc', 'pending'),
    state: join(root, '.nosrc', 'state.json'),
    report: join(root, '.nosrc', 'report.json'),
  }
  if (!existsSync(paths.spec)) throw new Error(`no app.md in ${root}`)
  const spec = await readSpec(paths.spec)
  if (!spec.behaviors.length) throw new Error('app.md has no "## Behaviors" list, so nothing can be checked')

  const budgetAt = rest.indexOf('--budget')
  const budget = budgetAt >= 0 ? Number(rest[budgetAt + 1]) : Infinity
  if (!(budget > 0)) throw new Error('--budget takes a number of dollars greater than 0, for example --budget 5')
  setBudget(budget)
  // Read before anything runs: what an edited app.md is about to cost.
  const changes = cmd === 'build' ? changeSummary(await appStatus(spec, paths)) : ''
  if (cmd === 'rebuild') await rm(paths.build, { recursive: true, force: true })
  await mkdir(join(root, '.nosrc'), { recursive: true })
  const prior = existsSync(paths.state) ? JSON.parse(await readFile(paths.state, 'utf8')) : {}
  // A rebuild forgets which stages were built, not what building them cost.
  const state = cmd === 'rebuild' ? { spent: prior.spent } : prior
  state.stages ??= {}
  const auto = rest.includes('--auto') || process.env.NOSRC_AUTO === '1'
  const started = Date.now()
  const spent = { tokens: 0, cost: 0 }
  const add = r => { spent.tokens += r.tokens; spent.cost += r.cost; return r }
  // state.json keeps the total spent on builds of this app, across every build and rebuild.
  const priorSpent = state.spent ?? 0
  const save = () => writeFile(paths.state, JSON.stringify({ ...state, spent: +(priorSpent + spentSoFar()).toFixed(4) }, null, 2))

  const server = await serve(paths.build)
  try {
    // No model calls: just the frozen checks against what is on disk, for CI.
    if (cmd === 'check') {
      if (!existsSync(join(paths.build, 'index.html'))) throw new Error(`no app to check: ${paths.build} has no index.html (build it, or pass --app <dir>)`)
      const results = await runChecks(spec.behaviors, paths.checks, server, paths.shots)
      for (const s of spec.stages) {
        const rs = results.filter(r => r.stage === s.n)
        say(`\n${s.name}: ${rs.filter(r => r.pass).length}/${rs.length}`)
        for (const r of rs) say(line(r))
      }
      const failed = results.filter(r => !r.pass)
      for (const r of failed) {
        say(`\n✗ ${r.text}\n  ${(r.error ?? '').replace(/\n/g, '\n  ')}`)
        // GitHub Actions shows these as annotations on the run.
        if (process.env.GITHUB_ACTIONS) say(`::error title=nosrc check::${r.text.replace(/[\r\n%]/g, ' ')}`)
      }
      const passed = results.length - failed.length
      say(`\n${passed}/${results.length} behaviours pass · ${((Date.now() - started) / 1000).toFixed(1)}s · no model calls`)
      await writeFile(paths.report, JSON.stringify({ cmd, stages: stageSummary(spec, results), passed, total: results.length,
        passing: results.filter(r => r.pass).map(r => r.id), failing: failed.map(r => ({ id: r.id, stage: r.stage, text: r.text, error: r.error })) }, null, 2))
      if (failed.length) process.exitCode = 1
      return
    }

    if (changes) say(changes)
    if (budget < Infinity) say(`budget: $${budget.toFixed(2)} for this build`)
    const probe = await writeProbe(join(root, '.nosrc', 'probe'), paths.build)
    const report = []
    let results = []
    try {
      for (const stage of spec.stages) {
        const t0 = Date.now(), c0 = spent.cost
        const upto = spec.behaviors.filter(b => b.stage <= stage.n)
        const key = stageKey(spec, stage.n)
        const built = existsSync(join(paths.build, 'index.html'))
        const known = state.stages[stage.n]
        const row = { stage: stage.n, name: stage.name, behaviours: stage.behaviors.length, generated: false, rounds: 0 }
        say(`\n== ${stage.name} (${stage.behaviors.length} behaviours, ${upto.length} checked) ==`)

        const frozen = async () => readChecks(upto.filter(b => existsSync(join(paths.checks, `${b.id}.mjs`))), paths.checks)
        const context = { dir: paths.build, stage, probe, checksDir: paths.checks, shots: paths.shots }
        // A stage built before whose behaviours changed (a sentence reworded, one added) is not
      // regenerated up front: its checks run first and only failures go to a fix round.
      if (!(built && known && (known.key === key ? (known.passed || known.awaiting || known.generated) : true))) {
          say(built ? 'extending the app…' : 'generating the app…')
          add(await generate(spec, { ...context, fresh: !built, checks: await frozen() }))
          row.generated = true
          // A build stopped after this point (its budget spent, an error) resumes at the checks.
          state.stages[stage.n] = { key, passed: false, generated: true }
          await save()
          // Bench hook: a module that edits the fresh build (bench/regress.mjs seeds a regression with it).
          if (process.env.NOSRC_AFTER_GENERATE) {
            await (await import(resolve(process.env.NOSRC_AFTER_GENERATE))).default({ dir: paths.build, stage: stage.n })
          }
        }
        const c = add(await compileChecks(spec, stage.behaviors, paths, server, { auto }))
        if (c.compiled) say(`${auto ? 'froze' : 'compiled'} ${c.compiled} new check${c.compiled > 1 ? 's' : ''} ($${c.cost.toFixed(2)})`)
        for (const r of c.rejected) say(`  ! no check for "${r.text}": ${r.why}`)
        // Names the new checks took from this build go into app.md, so a rebuild (or any other
        // builder) from app.md alone can meet them.
        const hidden = hiddenNames(spec.text, await frozen())
        if (hidden.length) {
          spec.text = withNames(spec.text, hidden)
          await writeFile(paths.spec, spec.text)
          say(`app.md now states ${hidden.length} name${hidden.length > 1 ? 's' : ''} the checks rely on`)
        }
        // Without --auto, new checks are frozen only once a person approves them.
        if (c.pending) {
          state.stages[stage.n] = { key, passed: false, awaiting: true }
          await save()
          say(`\n${c.pending} new check${c.pending > 1 ? 's' : ''} for "${stage.name}" wait for approval: run \`nosrc approve ${dir}\`, then build again (or build with --auto to freeze checks unreviewed).`)
          process.exitCode = 2
          return
        }
        row.checksCompiled = c.compiled
        row.checksRejected = c.rejected.length
        row.checkCost = +c.cost.toFixed(4)

        const before = new Set(results.filter(r => r.pass).map(r => r.id))
        for (let round = 0; ; round++) {
          results = await runChecks(upto, paths.checks, server, paths.shots)
          const failed = results.filter(r => !r.pass)
          const regressed = failed.filter(r => before.has(r.id))
          if (round === 0) row.regressionsIntroduced = regressed.length
          say(`round ${round + 1}: ${upto.length - failed.length}/${upto.length} pass${regressed.length ? ` (${regressed.length} earlier-stage regressions)` : ''}`)
          for (const r of failed) say(line(r))
          const fixable = failed.filter(r => !r.nocheck)
          if (!fixable.length || round === FIX_ROUNDS) break
          say('fixing…')
          add(await generate(spec, { ...context, checks: await frozen(), failures: fixable }))
          row.rounds++
        }
        const mine = results.filter(r => r.stage === stage.n)
        Object.assign(row, {
          passed: mine.filter(r => r.pass).length,
          cumulativePassed: results.filter(r => r.pass).length,
          cumulative: upto.length,
          regressionsRemaining: results.filter(r => !r.pass && before.has(r.id)).length,
          secs: Math.round((Date.now() - t0) / 1000),
          cost: +(spent.cost - c0).toFixed(4),
        })
        report.push(row)
        state.stages[stage.n] = { key, passed: results.every(r => r.pass) }
        await save()
      }
    } catch (e) {
      if (e instanceof BudgetSpent) {
        // Not a failure: every finished stage and every frozen check is kept, and the next
        // build starts at the stage that was cut short.
        await save()
        const stoppedAt = spec.stages[report.length]
        await writeFile(paths.report, JSON.stringify({ cmd, stopped: 'budget', budget, secs: Math.round((Date.now() - started) / 1000),
          cost: +spentSoFar().toFixed(4), tokens: spent.tokens, stages: report }, null, 2))
        say(`\nstopped: ${e.message} during "${stoppedAt.name}". ${report.length} of ${spec.stages.length} stages finished.\nRun \`nosrc build ${dir}\` again (with a new --budget, or none) to carry on from there.`)
        process.exitCode = 3
        return
      }
      // A build stopped by an error (a usage limit, the network) still spent money and
      // finished some stages: record them before giving up.
      await save()
      await writeFile(paths.report, JSON.stringify({ cmd, error: e.message.split('\n')[0], secs: Math.round((Date.now() - started) / 1000),
        cost: +spent.cost.toFixed(4), tokens: spent.tokens, stages: report }, null, 2))
      throw e
    }

    const secs = Math.round((Date.now() - started) / 1000)
    say('\nstage                                   pass   cumulative  rounds  time    cost')
    for (const r of report) {
      say(`${r.name.slice(0, 38).padEnd(38)} ${`${r.passed}/${r.behaviours}`.padStart(6)} ${`${r.cumulativePassed}/${r.cumulative}`.padStart(11)} ${String(r.rounds).padStart(7)} ${`${r.secs}s`.padStart(6)} ${`$${r.cost.toFixed(2)}`.padStart(7)}`)
    }
    const passed = results.filter(r => r.pass).length
    const gaps = results.filter(r => r.nocheck).length
    if (gaps) say(`\n${gaps} behaviour${gaps > 1 ? 's have' : ' has'} no check: run \`nosrc approve ${dir}\` to reword ${gaps > 1 ? 'them' : 'it'} or write the check by hand`)
    say(`\n${passed}/${results.length} behaviours pass · ${secs}s · ${spent.tokens.toLocaleString()} output tokens · $${spent.cost.toFixed(2)} · app at ${paths.build}/index.html`)
    await writeFile(paths.report, JSON.stringify({ cmd, secs, cost: +spent.cost.toFixed(4), tokens: spent.tokens, passed, total: results.length, stages: report,
      passing: results.filter(r => r.pass).map(r => r.id), failing: results.filter(r => !r.pass).map(r => ({ id: r.id, stage: r.stage, text: r.text, error: r.error })) }, null, 2))
    if (passed < results.length) process.exitCode = 1
  } finally {
    server.close()
  }
}

function stageSummary(spec, results) {
  return spec.stages.map(s => {
    const rs = results.filter(r => r.stage === s.n)
    return { stage: s.n, name: s.name, passed: rs.filter(r => r.pass).length, behaviours: rs.length }
  })
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write(`nosrc: ${e.stack ?? e.message}\n`)
  process.exitCode = 1
})
