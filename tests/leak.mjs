import * as E from '../src/engine.js'
import { publicView, privateViews } from '../netlify/lib/core.mjs'
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
const pick = (a) => a[Math.floor(rnd() * a.length)]
const leaks = []; let checks = 0
for (let gi = 0; gi < (Number(process.env.N) || 300); gi++) {
  const n = 6 + Math.floor(rnd() * 11)
  const players = {}; for (let i = 0; i < n; i++) players['p' + i] = { name: 'P' + i }
  const settings = { roundSeconds: 180, missions: true, breakSeconds: 30, contact: rnd() < .5, knownMissions: true, quarantine: true, ghosts: true, events: true, enqPlus: true, notifDelay: true, shotDelay: 0 }
  const g = { code: 'T', hostId: 'p0', status: 'lobby', settings, players }
  E.setLaterRng(rnd); let now = 1e12
  E.startGame(g, now, rnd)
  const ids = Object.keys(players)
  for (let s = 0; s < 400 && g.status === 'playing'; s++) {
    now += Math.floor(rnd() * 15000)
    const pid = pick(ids), tgt = pick(ids)
    try {
      E.resolveShots(g, now); E.releaseLater(g, now)
      if (g.phase === 'break' && now >= g.breakEndsAt) E.endBreak(g, now, { rng: rnd })
      else if (g.phase !== 'break' && now >= g.roundEndsAt) E.resolveRound(g, now)
      const k = pick(['shot', 'journal', 'virus', 'research', 'minor', 'claim', 'scramble', 'suspect', 'quarantine', 'contact', 'antidote', 'vaccine', 'virusVote'])
      ;({ shot: () => E.applyShot(g, pid, tgt, now), journal: () => E.applyJournal(g, pid, tgt, now), virus: () => E.setVirus(g, pid, tgt, now), research: () => E.setResearch(g, pid, tgt, now), minor: () => E.applyMinor(g, pid, { target: tgt, targets: [pick(ids), pick(ids), pick(ids)], text: 'coucou toi' }, now), claim: () => E.applyClaim(g, pid, tgt, now), scramble: () => E.applyScramble(g, pid, tgt, now), suspect: () => E.setSuspect(g, pid, tgt, now), quarantine: () => E.setQuarantineVote(g, pid, tgt, now), contact: () => E.applyContact(g, pid, tgt, now), antidote: () => E.setAntidote(g, pid, tgt, now), vaccine: () => E.applyVaccine(g, pid, tgt, now), virusVote: () => E.applyVirusVote(g, pid, true, now) })[k]()
    } catch (e) { if (!(e instanceof E.GameError)) leaks.push('crash ' + e.stack.split('\n')[0]) }
    if (g.status !== 'playing') break
    const pub = publicView(g); const js = JSON.stringify(pub); checks++
    // aucun rôle de vivant, pas d'anticorps, pas de votes secrets, pas de notifications en attente
    for (const id of ids) if (E.isAlive(g, id) && pub.deadRoles?.[id]) leaks.push('role vivant')
    if (js.includes('"antibody"')) leaks.push('antibody')
    for (const bad of ['later', 'reconnect', 'susp', 'ghost', 'scramble', 'isolate', 'extraLuck', 'lastActAt', 'actedRound', 'pending', 'infection', 'notes', 'missions', 'roles', 'subs', 'antibody', 'used', 'vaccine', 'guard']) if (pub[bad] !== undefined) leaks.push('champ ' + bad)
    if (pub.quar && pub.quar.votes) leaks.push('votes quarantaine')
    if (pub.infHist) leaks.push('historique du virus pendant la partie')
    for (const p of Object.values(pub.players || {})) if (p.killedBy) leaks.push('tireur révélé pendant la partie')
    for (const rc of Object.values(pub.recaps || {})) { for (const k of ['susp', 'ghost']) if (rc[k] && Object.keys(rc[k]).some((x) => !['top', 'n'].includes(x))) leaks.push('recap ' + k) }
    if (js.includes('"later"') || js.includes('"reconnect"')) leaks.push('later/reconnect dans le JSON')
    if (pub.missions) leaks.push('missions'); if (pub.settings?.missions !== undefined && typeof pub.settings.missions !== 'boolean') leaks.push('settings.missions')
    // la chronologie ne nomme personne pour les actions secrètes
    for (const r of Object.values(pub.log || {})) for (const e of Object.values(r)) {
      if (e.m != null && Object.keys(e.p || {}).length) leaks.push('action secrète avec données ' + e.k)
      if (['tl.journal', 'tl.test', 'tl.vaccine', 'tl.guard', 'tl.research', 'tl.minor', 'tl.witness'].includes(e.k) && e.t != null) leaks.push('heure exacte pour action secrète ' + e.k)
    }
    // vues privées : la cible d'une recherche ne voit jamais qui
    const priv = privateViews(g)
    for (const [id, v] of Object.entries(priv)) for (const nt of Object.values(v.notes || {})) if (nt.k === 'n.researchWithYouAnon' && nt.p?.by) leaks.push('recherche nominative')
    if (leaks.length > 10) break
  }
  if (leaks.length > 10) break
}
console.log({ checks })
console.log(leaks.length ? [...new Set(leaks)].slice(0, 10) : 'AUCUNE FUITE'); if (leaks.length) process.exitCode = 1
