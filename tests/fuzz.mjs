import * as E from '../src/engine.js'
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
const pick = (a) => a[Math.floor(rnd() * a.length)]
const problems = []; let checks = 0, games = 0, ends = {}
const OPTS = Object.keys(E.OPTION_DEFAULTS)
for (let gi = 0; gi < (Number(process.env.N) || 500); gi++) {
  const n = 6 + Math.floor(rnd() * 11)
  const players = {}; for (let i = 0; i < n; i++) players['p' + i] = { name: 'P' + i, accountId: 'p' + i }
  const settings = { roundSeconds: pick([120, 180, 300]), missions: rnd() < .5, breakSeconds: pick([0, 15, 60]), lockSeconds: pick([0, 30]), cooldownSeconds: pick([0, 30, 60]), contact: rnd() < .5, decoys: true, deadBets: true, shotDelay: pick([0, 5]), spots: rnd() < .5 ? { labo: 'cuisine', radio: 'canapé' } : {} }
  for (const k of OPTS) settings[k] = rnd() < .5
  const g = { code: 'TEST', hostId: 'p0', status: 'lobby', settings, players }
  E.setLaterRng(rnd)
  let now = 1e12
  try { E.startGame(g, now, rnd) } catch (e) { problems.push('start ' + e.message); continue }
  games++
  const ids = Object.keys(players)
  let steps = 0
  while (g.status === 'playing' && steps++ < 6000) {
    now += Math.floor(rnd() * 20000)
    const r = rnd()
    try {
      if (r < 0.08) { E.resolveShots(g, now); E.releaseLater(g, now); if (g.phase === 'break') { if (now >= g.breakEndsAt) E.endBreak(g, now, { rng: rnd }) } else if (now >= g.roundEndsAt) E.resolveRound(g, now) }
      else {
        const pid = pick(ids), tgt = pick(ids)
        const kind = pick(['shot', 'journal', 'test', 'virus', 'antidote', 'research', 'vaccine', 'guard', 'witness', 'contact', 'virusVote', 'minor', 'claim', 'scramble', 'follow', 'suspect', 'quarantine', 'lastWords', 'bet'])
        E.resolveShots(g, now); E.releaseLater(g, now)
        if (g.status !== 'playing') break
        const f = { shot: () => E.applyShot(g, pid, tgt, now), journal: () => E.applyJournal(g, pid, tgt, now), test: () => E.applyTest(g, pid, now), virus: () => E.setVirus(g, pid, tgt, now), antidote: () => E.setAntidote(g, pid, tgt, now), research: () => E.setResearch(g, pid, tgt, now), vaccine: () => E.applyVaccine(g, pid, tgt, now), guard: () => E.setGuard(g, pid, tgt, now), witness: () => E.applyWitness(g, pid, tgt, now), contact: () => E.applyContact(g, pid, tgt, now), virusVote: () => E.applyVirusVote(g, pid, rnd() < .8, now), minor: () => E.applyMinor(g, pid, { target: tgt, targets: [pick(ids), pick(ids), pick(ids)], text: 'hello there' }, now), claim: () => E.applyClaim(g, pid, tgt, now), scramble: () => E.applyScramble(g, pid, tgt, now), follow: () => E.applyFollow(g, pid, tgt, now), suspect: () => E.setSuspect(g, pid, tgt, now), quarantine: () => E.setQuarantineVote(g, pid, tgt, now), lastWords: () => E.setLastWords(g, pid, 'un deux trois quatre', now), bet: () => E.setBet(g, pid, { camp: 'civils', terrorists: {}, antibody: null }, now) }[kind]
        const wasDead = !E.isAlive(g, pid), st0 = g.status
        f()
        if (wasDead && st0 === 'playing' && !['lastWords', 'bet', 'suspect', 'quarantine'].includes(kind)) problems.push(`mort qui agit : ${kind} (${g.roles[pid]})`)
        if (wasDead && kind === 'quarantine') problems.push('mort qui vote la quarantaine')
      }
    } catch (e) { if (!(e instanceof E.GameError)) problems.push(`g${gi} crash ${e.stack.split('\n').slice(0, 3).join(' | ')}`) }
    // invariants
    checks++
    if (g.status === 'playing') {
      if (!['round', 'break'].includes(g.phase)) problems.push('phase ' + g.phase)
      if (g.phase === 'break' && !g.breakEndsAt) problems.push('break sans fin')
      for (const id of ids) if (!E.isAlive(g, id) && g.infection[id] != null) problems.push('mort infecté')
      if (g.roles[g.antibody] !== 'civil') problems.push('anticorps pas citoyen')
      const ws = E.winState(g)
      if (ws && !Object.keys(g.pendingShots || {}).length) problems.push(`partie pas finie alors que ${ws.reason} (phase ${g.phase})`)
    }
    for (const [r, rc] of Object.entries(g.recaps || {})) { if (rc.infNext < 0 || rc.infDuring < 0) problems.push('recap neg') }
  }
  if (g.status === 'playing') { ends.stalled = (ends.stalled || 0) + 1; E.stopGame(g, now) }
  else {
    ends[g.result.reason] = (ends[g.result.reason] || 0) + 1
    const ws = E.winState(g)
    if (['r.allTerroDead', 'r.onlyTerro', 'r.allDead'].includes(g.result.reason) && (!ws || ws.reason !== g.result.reason)) problems.push(`fin incohérente : ${g.result.reason} vs ${ws?.reason}`)
    for (const id of ids) {
      const d = g.result.details[id] || []
      if (d.includes('pt.fan') && E.isAlive(g, id)) problems.push('point fanatique vivant')
      if (d.includes('pt.camp') && g.result.winner === 'egalite') problems.push('point camp sur égalité')
      if (g.result.points[id] !== d.length) problems.push('points ≠ détail')
    }
  }
  if (Object.keys(g.later).length) problems.push('later restant')
  JSON.stringify(g)
  if (problems.length > 20) break
}
console.log({ games, checks, ends })
console.log(problems.length ? problems.slice(0, 20) : 'AUCUN PROBLÈME'); if (problems.length) process.exitCode = 1
