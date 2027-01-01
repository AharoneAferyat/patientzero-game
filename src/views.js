// Vues d'une partie : ce que tout le monde voit (pub) et ce que chaque joueur voit en plus (priv).
// Utilisé par le serveur (netlify/lib/core.mjs) et par le tutoriel, qui joue une partie sans serveur.
import * as E from './engine.js'

const clean = (x) => JSON.parse(JSON.stringify(x ?? null)) // retire les undefined

export function publicView(g) {
  const players = {}
  for (const [id, p] of Object.entries(g.players || {})) {
    players[id] = { name: p.name, guest: p.guest || null, accountId: p.accountId || id, joinedAt: p.joinedAt || 0, number: p.number ?? null, alive: p.alive ?? null, deathRound: p.deathRound ?? null, deathCause: p.deathCause ?? null, deathAt: p.deathAt ?? null, ready: g.status === 'lobby' ? !!p.ready : null, killedBy: p.alive === false && p.deathCause === 'balle' && g.status === 'ended' ? p.killedBy || null : null }
  }
  const deadRoles = {}, deadSubs = {}
  for (const [id, p] of Object.entries(g.players || {})) {
    if (p.alive === false && g.roles?.[id]) { const s = E.shownIdentity(g, id); deadRoles[id] = s.role; if (s.sub) deadSubs[id] = s.sub }
  }
  const pub = {
    code: g.code, hostId: g.hostId, status: g.status, createdAt: g.createdAt || 0, v: g.v || 0,
    settings: g.settings || {}, players, deadRoles, deadSubs,
    round: g.round ?? null, roundEndsAt: g.roundEndsAt ?? null, pausedRemaining: g.pausedRemaining ?? null,
    feed: g.feed || {}, cure: g.cure || {}, scored: g.scored || null, demo: !!g.demo,
    // tirs en cours : seulement l'heure d'impact (ni tireur ni cible)
    pendingShots: Object.values(g.pendingShots || {}).map((x) => x.resolveAt).sort(),
    // v2 : temps mort, récaps et chronologie (publics, sans nommer les auteurs des actions secrètes)
    phase: g.phase || 'round', breakEndsAt: g.breakEndsAt ?? null, roundStartedAt: g.roundStartedAt ?? null,
    recaps: g.recaps || {}, log: g.log || {}, lastWords: g.lastWords || {}, events: g.events || {},
    quar: g.quar ? { who: g.quar.who || null, round: g.quar.round || null, nVotes: Object.keys(g.quar.votes || {}).length } : null,
    knownMissions: E.opt(g, 'knownMissions') && g.missions ? (g.settings?.knownMissionsMode === 'pool' ? E.gesturePool(g.settings).map((x) => ({ g: x.g ?? null, c: x.c ?? null, loc: null })) : knownMissionList(g)) : null,
    knownMissionsMode: g.settings?.knownMissionsMode === 'pool' ? 'pool' : 'game',
    // replay du virus : seulement une fois la partie finie
    infHist: g.status === 'ended' ? g.infHist || {} : null,
  }
  if (g.status === 'ended' && g.result) pub.result = { ...g.result, roles: g.roles || {}, subs: g.subs || {}, antibody: g.antibody || null }
  return clean(pub)
}

// Liste des gestes / lieux utilisés dans la partie (option « missions connues ») : sans dire qui ni pour quoi
export function knownMissionList(g) {
  const seen = new Map()
  const addStep = (x) => { if (!x || typeof x !== 'object') return; const k = JSON.stringify({ g: x.g ?? null, c: x.c ?? null, loc: x.loc ?? null }); if (!seen.has(k)) seen.set(k, { g: x.g ?? null, c: x.c ?? null, loc: x.loc ?? null }) }
  const walk = (m) => { if (!m || typeof m !== 'object') return; if (Array.isArray(m.seq)) m.seq.forEach(addStep); else if (Array.isArray(m)) m.forEach(walk); else Object.values(m).forEach((v) => { if (v && typeof v === 'object' && (Array.isArray(v.seq) || Array.isArray(v))) walk(v) }) }
  for (const m of Object.values(g.missions || {})) walk(m)
  return [...seen.values()].sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)
}

export function privateViews(g) {
  const out = {}
  const ids = Object.keys(g.players || {})
  for (const id of ids) {
    const role = g.roles?.[id]
    if (!role) { out[id] = { joined: true }; continue }
    const isT = role === 'terroriste', isR = role === 'chercheur'
    const sub = role === 'civil' ? (g.subs?.[id] || null) : null
    const u = g.used || {}
    out[id] = {
      role, sub,
      twins: sub === 'jumeau' ? E.knownAllies(g, id) : [],
      missions: g.missions?.[id] || {},
      notes: g.notes?.[id] || {},
      allies: sub === 'jumeau' ? [] : E.knownAllies(g, id),
      allyRoles: Object.fromEntries((sub === 'jumeau' ? [] : E.knownAllies(g, id)).map((o) => [o, g.roles[o]])),
      contact: E.contactInfo(g, id),
      used: {
        bullet: !!u.bullet?.[id], antidote: !!u.antidote?.[id], test: !!u.test?.[id],
        shotRound: u.shotRound?.[id] ?? null, journalRound: u.journalRound?.[id] ?? null, virus: isT ? !!u.virus : null,
        vaccine: !!u.vaccine?.[id], witness: !!u.witness?.[id], minor: !!u.minor?.[id], luck: !!u.luck?.[id],
        claim: !!u.claim?.[id], scramble: !!u.scramble?.[id], follow: !!u.follow?.[id],
        guardRound: g.guard?.[id]?.round ?? null, guardTarget: g.guard?.[id]?.target ?? null,
      },
      // Seul celui qui a proposé le virus connaît la cible
      pendingVirus: isT && g.pending?.virus ? (E.knows(g, id, g.pending.virus.by) ? g.pending.virus : { secret: true }) : null,
      virusVote: isT && g.pending?.virusVote ? {
        mine: g.pending.virusVote.by === id,
        by: g.pending.virusVote.by === id || E.knows(g, id, g.pending.virusVote.by) ? g.pending.virusVote.by : null,
        target: E.knows(g, id, g.pending.virusVote.by) ? g.pending.virusVote.target : null,
        voted: g.pending.virusVote.votes?.[id] === true,
        yes: Object.keys(g.pending.virusVote.votes || {}).filter((v) => E.livingTerrorists(g).includes(v)).length,
        total: E.livingTerrorists(g).length,
      } : null,
      pendingAntidote: g.pending?.antidote?.[id] || null,
      research: isR && g.pending?.research ? (E.knows(g, id, g.pending.research.by) ? g.pending.research : { target: g.pending.research.target }) : null,
      bet: g.bets?.[id] || null,
      missionUses: g.missionUses?.[id] || {},
      // v2
      lastActAt: g.lastActAt?.[id] || null,
      suspect: g.susp?.[g.round]?.[id] || null,
      ghostVote: g.ghost?.[g.round]?.[id] || null,
      quarVote: g.quar?.votes?.[id] || null,
      // Mode spectateur (option) : un mort voit tous les rôles et les infectés en direct
      spect: E.opt(g, 'deadSee') && g.status === 'playing' && !E.isAlive(g, id) ? {
        roles: g.roles || {}, subs: g.subs || {}, antibody: g.antibody || null,
        infected: Object.keys(g.players).filter((x) => E.isAlive(g, x) && g.infection?.[x] != null && g.infection[x] <= g.round),
      } : null,
    }
  }
  return clean(out)
}
