// ============================================================
//  PATIENT ZÉRO — moteur de règles (fonctions pures, sans Firebase)
//  Les messages sont stockés sous forme { k: clé, p: paramètres }
//  et traduits à l'affichage (voir i18n.js), pour que chaque joueur
//  les lise dans sa langue.
// ============================================================

export const ROLES = {
  terroriste: { camp: 'terroristes', color: '#e0313f' },
  enqueteur: { camp: 'neutre', color: '#d9a441' },
  journaliste: { camp: 'civils', color: '#7fb2d6' },
  chercheur: { camp: 'civils', color: '#6fc29b' },
  civil: { camp: 'civils', color: '#e8e6e1' },
  fanatique: { camp: 'neutre', color: '#c58fd1' },
}
export const ROLE_ORDER = ['terroriste', 'enqueteur', 'journaliste', 'chercheur', 'fanatique', 'civil']
export const MIN_PLAYERS = 6
export const MAX_PLAYERS = 16
export const RECOMMENDED_MIN = 6
export const GESTURE_COUNT = 16
// Chiffres clés des règles (utilisés aussi par les règles et la vidéo d'explication)
export const CURE_STEPS = 2          // recherches réussies d'affilée pour le remède
export const FANATIC_MAX_ROUND = 3   // le fanatique doit mourir avant la fin de ce round

export function modeFor(minutes) {
  if (minutes >= 20) return 'long'
  if (minutes >= 10) return 'moyen'
  return 'court'
}

// ---------- Erreurs traduisibles ----------
export class GameError extends Error {
  constructor(key, params = {}) { super(key); this.key = key; this.params = params }
}
const fail = (key, params) => { throw new GameError(key, params) }

// ---------- Répartition des rôles ----------
export function defaultDistribution(n) {
  let t = 1, e = 1, j = 1, c = 1, f = 0
  if (n < 6) { j = n >= 5 ? 1 : 0; c = 0 }
  else if (n === 6) { t = 1; c = 1; f = 0 }
  else if (n === 7) { t = 1; c = 1; f = 1 }
  else if (n <= 9) { t = 1; c = 2; f = 1 }
  else if (n <= 14) { t = 2; c = 2; f = 1 }
  else { t = 3; c = 2; f = 1; j = 2 }
  const civil = Math.max(n - (t + e + j + c + f), 0)
  return { terroriste: t, enqueteur: e, journaliste: j, chercheur: c, fanatique: f, civil }
}
export const distTotal = (d) => ROLE_ORDER.reduce((a, r) => a + (Number(d?.[r]) || 0), 0)
export function validateDistribution(d, n) {
  if (distTotal(d) !== n) return { key: 'err.distTotal', params: { n, total: distTotal(d) } }
  if ((d.terroriste || 0) < 1) return { key: 'err.distTerro' }
  if ((d.civil || 0) < 1) return { key: 'err.distCivil' }
  return null
}
export function activeDistribution(g) {
  const n = Object.keys(g.players || {}).length
  const c = g.settings?.customDist
  if (c && distTotal(c) === n) return { dist: c, custom: true }
  return { dist: defaultDistribution(n), custom: false }
}

// ---------- Missions (stockées en données, traduites à l'affichage) ----------
export function generateMissions(role, settings, rng = Math.random) {
  const mode = modeFor(Number(settings?.roundMinutes) || 10)
  if (mode === 'court') return {}
  const pool = shuffle([...Array(GESTURE_COUNT).keys()], rng)
  const locs = (Array.isArray(settings?.locations) ? settings.locations : Object.values(settings?.locations || {}))
    .map((l) => String(l || '').trim()).filter(Boolean)
  const loc = () => (mode === 'long' && locs.length ? locs[Math.floor(rng() * locs.length)] : null)
  const geste = () => { const l = loc(); return l ? { t: 'geste', g: pool.pop(), loc: l } : { t: 'geste', g: pool.pop() } }
  const m = {}
  if (role === 'terroriste') { m.tir = { t: 'tir' }; m.virus = geste(); m.antidote = geste() }
  if (role === 'enqueteur') m.tir = { t: 'tir' }
  if (role === 'journaliste') m.enquete = geste()
  if (role === 'chercheur') { const l = loc(); m.recherche = l ? { t: 'recherche', loc: l } : { t: 'recherche' } }
  const tl = loc(); if (tl) m.test = { t: 'test', loc: tl }
  if (settings?.decoys && (role === 'civil' || role === 'fanatique')) m.leurres = [geste(), geste()]
  return m
}

// ---------- Utilitaires ----------
export function shuffle(arr, rng = Math.random) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
const obj = (x) => (x && typeof x === 'object' ? x : {})
export function norm(g) {
  g.players = obj(g.players); g.roles = obj(g.roles); g.infection = obj(g.infection)
  g.pending = obj(g.pending); g.pending.antidote = obj(g.pending.antidote)
  g.used = obj(g.used)
  for (const k of ['bullet', 'antidote', 'test', 'shotRound', 'journalRound']) g.used[k] = obj(g.used[k])
  g.notes = obj(g.notes); g.feed = obj(g.feed); g.cure = obj(g.cure); g.bets = obj(g.bets)
  g.missions = obj(g.missions); g.settings = obj(g.settings)
  return g
}
let seq = 0
const key = (now) => `${String(now).padStart(14, '0')}_${(seq++).toString(36).padStart(4, '0')}${Math.random().toString(36).slice(2, 5)}`
function addFeed(g, now, k, p = {}, type = 'info') { g.feed[key(now)] = { k, p, type, round: g.round || 0, at: now } }
function addNote(g, pid, now, k, p = {}, type = 'info') {
  g.notes[pid] = obj(g.notes[pid]); g.notes[pid][key(now)] = { k, p, type, round: g.round || 0, at: now }
}
export const sortedEntries = (o) => Object.entries(o || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, v]) => v)
export const isAlive = (g, id) => !!(g.players?.[id] && g.players[id].alive)
export const byNumber = (g) => Object.keys(g.players || {}).sort((a, b) => (g.players[a].number || 0) - (g.players[b].number || 0))
export const isInfected = (g, id) => g.infection?.[id] != null && g.infection[id] <= g.round

function assertPlaying(g) {
  if (g.status !== 'playing') fail('err.notPlaying')
  if (g.pausedRemaining != null) fail('err.paused')
}
function assertAliveActor(g, pid) { if (!isAlive(g, pid)) fail('err.youAreDead') }
function assertTarget(g, target, { self = null, allowSelf = false } = {}) {
  if (!g.players[target]) fail('err.unknownTarget')
  if (!isAlive(g, target)) fail('err.targetDead')
  if (!allowSelf && target === self) fail('err.noSelf')
}
function kill(g, id, cause, by = null) {
  const p = g.players[id]
  p.alive = false; p.deathRound = g.round; p.deathCause = cause; p.killedBy = by
  delete g.infection[id]
}

// ---------- Début de partie ----------
export function startGame(g, now, rng = Math.random) {
  norm(g)
  if (g.status !== 'lobby') fail('err.alreadyStarted')
  const ids = Object.keys(g.players)
  const n = ids.length
  if (n < MIN_PLAYERS) fail('err.minPlayers', { n: MIN_PLAYERS })
  if (n > MAX_PLAYERS) fail('err.full', { n: MAX_PLAYERS })
  const { dist } = activeDistribution(g)
  const e = validateDistribution(dist, n); if (e) fail(e.key, e.params)

  shuffle(ids, rng).forEach((id, i) => {
    Object.assign(g.players[id], { number: i + 1, alive: true, deathRound: null, deathCause: null, killedBy: null })
  })
  const roleList = []
  for (const r of ROLE_ORDER) for (let k = 0; k < (Number(dist[r]) || 0); k++) roleList.push(r)
  const rl = shuffle(roleList, rng)
  g.roles = {}
  shuffle(ids, rng).forEach((id, i) => { g.roles[id] = rl[i] })
  const civils = ids.filter((id) => g.roles[id] === 'civil')
  g.antibody = civils[Math.floor(rng() * civils.length)]
  g.missions = {}
  for (const id of ids) g.missions[id] = generateMissions(g.roles[id], g.settings, rng)

  g.status = 'playing'; g.round = 1
  g.roundEndsAt = now + (Number(g.settings.roundMinutes) || 10) * 60000
  g.pausedRemaining = null
  g.cure = { streak: 0, impossible: !ids.some((id) => g.roles[id] === 'chercheur') }
  g.infection = {}; g.pending = {}; g.used = {}; g.notes = {}; g.feed = {}; g.bets = {}
  g.result = null; g.scored = null
  norm(g)
  addFeed(g, now, 'f.start')
  addFeed(g, now, 'f.round', { n: 1 }, 'round')
  return g
}

// ---------- Actions immédiates ----------
export function applyShot(g, shooter, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, shooter); assertTarget(g, target, { self: shooter })
  const role = g.roles[shooter]
  if (role === 'terroriste') {
    if (g.used.bullet[shooter]) fail('err.bulletUsed')
    g.used.bullet[shooter] = true
  } else if (role === 'enqueteur') {
    if (g.used.shotRound[shooter] === g.round) fail('err.shotThisRound')
    g.used.shotRound[shooter] = g.round
  } else fail('err.noWeapon')
  kill(g, target, 'balle', shooter)
  addFeed(g, now, 'f.shot', { target, role: g.roles[target] }, 'death')
  addNote(g, shooter, now, 'n.youShot', { target, role: g.roles[target] }, 'action')
  checkWin(g, now)
  return g
}

export function applyJournal(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { self: pid })
  if (g.roles[pid] !== 'journaliste') fail('err.notRole')
  if (g.used.journalRound[pid] === g.round) fail('err.investigatedThisRound')
  g.used.journalRound[pid] = g.round
  addNote(g, pid, now, 'n.journal', { target, role: g.roles[target] }, 'secret')
  return g
}

export function applyTest(g, pid, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid)
  if (g.used.test[pid]) fail('err.testUsed')
  g.used.test[pid] = true
  addNote(g, pid, now, isInfected(g, pid) ? 'n.testPos' : 'n.testNeg', {}, 'secret')
  return g
}

// ---------- Actions résolues en fin de round ----------
export function setVirus(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { allowSelf: true })
  if (g.roles[pid] !== 'terroriste') fail('err.notRole')
  if (g.used.virus) fail('err.virusUsed')
  if (g.pending.virus) fail('err.virusPending', { by: g.pending.virus.by })
  g.pending.virus = { by: pid, target }
  for (const id of Object.keys(g.players)) {
    if (g.roles[id] === 'terroriste') addNote(g, id, now, 'n.virus', { by: pid, target }, 'action')
  }
  return g
}

export function setAntidote(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { allowSelf: true })
  if (g.roles[pid] !== 'terroriste') fail('err.notRole')
  if (g.used.antidote[pid]) fail('err.antidoteUsed')
  if (g.pending.antidote[pid]) fail('err.antidotePending')
  g.pending.antidote[pid] = target
  addNote(g, pid, now, 'n.antidote', { target }, 'action')
  return g
}

export function setResearch(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { self: pid })
  if (g.roles[pid] !== 'chercheur') fail('err.notRole')
  if (g.cure.impossible) fail('err.cureImpossible')
  if (g.pending.research) fail('err.researchDone', { by: g.pending.research.by })
  g.pending.research = { by: pid, target }
  addNote(g, target, now, 'n.researchWithYou', { by: pid }, 'secret')
  for (const id of Object.keys(g.players)) {
    if (g.roles[id] === 'chercheur') addNote(g, id, now, 'n.researchDone', { by: pid, target }, 'action')
  }
  return g
}

export function setBet(g, pid, bet, now) {
  norm(g)
  if (g.status !== 'playing') fail('err.notPlaying')
  if (!g.settings.deadBets) fail('err.betsOff')
  if (isAlive(g, pid)) fail('err.betAlive')
  if (g.bets[pid]) fail('err.betDone')
  if (!['civils', 'terroristes'].includes(bet.camp)) fail('err.betCamp')
  g.bets[pid] = { camp: bet.camp, terrorists: bet.terrorists || {}, antibody: bet.antibody || null, round: g.round }
  addNote(g, pid, now, 'n.bet', {}, 'action')
  return g
}

// ---------- Fin de round ----------
export function resolveRound(g, now, { force = false } = {}) {
  norm(g)
  if (g.status !== 'playing') { const e = new GameError('silent'); e.silent = true; throw e }
  if (!force && (g.pausedRemaining != null || now < g.roundEndsAt)) { const e = new GameError('silent'); e.silent = true; throw e }
  const r = g.round
  const inf = g.infection
  const pend = g.pending
  const alive = (id) => isAlive(g, id)

  // 1. Virus
  if (pend.virus) {
    g.used.virus = true
    const t = pend.virus.target
    if (alive(t) && inf[t] == null) inf[t] = r
  }
  // 2. Antidotes (guérit + bloque la propagation ce round)
  const walls = {}
  for (const [by, t] of Object.entries(pend.antidote || {})) {
    g.used.antidote[by] = true
    if (alive(t)) { delete inf[t]; walls[t] = true }
  }
  // 3. Propagation aux voisins vivants (numéros des morts sautés, dernier et n°1 voisins)
  const ring = byNumber(g).filter(alive)
  const len = ring.length
  const spreaders = ring.filter((id) => inf[id] != null && inf[id] <= r && !walls[id])
  const newly = new Set()
  for (const s of spreaders) {
    const i = ring.indexOf(s)
    for (const dir of [1, -1]) {
      const nb = ring[(i + dir + len) % len]
      if (nb !== s && inf[nb] == null && !walls[nb]) newly.add(nb)
    }
  }
  newly.forEach((id) => { inf[id] = r + 1 })
  // 4. Morts du virus / guérison de l'anticorps
  const virusDeaths = []
  for (const id of ring) {
    if (inf[id] == null) continue
    if (id === g.antibody) { if (inf[id] <= r) delete inf[id]; continue }
    if (inf[id] <= r - 1) { kill(g, id, 'virus'); virusDeaths.push(id) }
  }
  // 5. Recherche
  const researchers = Object.keys(g.players).filter((id) => g.roles[id] === 'chercheur')
  let cureDone = false
  if (!g.cure.impossible) {
    if (researchers.length === 0 || researchers.some((id) => !alive(id))) {
      g.cure.impossible = true; g.cure.streak = 0
    } else if (pend.research && alive(pend.research.target) && pend.research.target === g.antibody) {
      g.cure.streak = (g.cure.streak || 0) + 1
      if (g.cure.streak >= CURE_STEPS) cureDone = true
    } else g.cure.streak = 0
  }
  g.pending = {}
  norm(g)

  const postDeaths = () => { for (const id of virusDeaths) addFeed(g, now, 'f.virusDeath', { target: id, role: g.roles[id] }, 'death') }
  if (cureDone) { postDeaths(); return endGame(g, now, 'civils', 'r.cure') }
  const ws = winState(g)
  if (ws) { postDeaths(); return endGame(g, now, ws.winner, ws.reason) }

  // Round suivant + annonces
  g.round = r + 1
  g.roundEndsAt = now + (Number(g.settings.roundMinutes) || 10) * 60000
  addFeed(g, now, 'f.round', { n: g.round }, 'round')
  postDeaths()
  addFeed(g, now, g.cure.impossible ? 'f.cureImpossible' : 'f.cureStep', { n: g.cure.streak || 0 })
  if (!virusDeaths.length) addFeed(g, now, 'f.noVirusDeath')
  const nInf = Object.keys(g.players).filter((id) => alive(id) && isInfected(g, id)).length
  addFeed(g, now, 'f.infected', { n: nInf })
  return g
}

// ---------- Victoire ----------
export function winState(g) {
  const ids = Object.keys(g.players)
  const terrAlive = ids.filter((id) => g.roles[id] === 'terroriste' && isAlive(g, id))
  if (terrAlive.length === 0) return { winner: 'civils', reason: 'r.allTerroDead' }
  const others = ids.filter((id) => isAlive(g, id) && g.roles[id] !== 'terroriste' && id !== g.antibody)
  if (others.length === 0) return { winner: 'terroristes', reason: 'r.onlyTerro' }
  return null
}
export function checkWin(g, now) {
  if (g.status !== 'playing') return true
  const ws = winState(g)
  if (ws) { endGame(g, now, ws.winner, ws.reason); return true }
  return false
}

export function endGame(g, now, winner, reason) {
  norm(g)
  g.status = 'ended'
  g.pausedRemaining = null
  g.result = { winner, reason, at: now, round: g.round }
  const { points, details } = computePoints(g)
  g.result.points = points
  g.result.details = details
  addFeed(g, now, 'f.end', { winner, reason }, 'end')
  return g
}

export function computePoints(g) {
  const points = {}, details = {}
  const ids = Object.keys(g.players)
  const terr = ids.filter((id) => g.roles[id] === 'terroriste')
  const winner = g.result?.winner
  for (const id of ids) {
    let p = 0; const d = []
    const role = g.roles[id]
    const P = g.players[id]
    if (winner && winner === ROLES[role]?.camp) { p++; d.push('pt.camp') }
    if (role === 'enqueteur' && terr.length && terr.every((t) => !isAlive(g, t) && g.players[t].killedBy === id)) { p++; d.push('pt.enq') }
    if (role === 'fanatique' && !P.alive && P.deathRound <= FANATIC_MAX_ROUND) { p++; d.push('pt.fan') }
    if (g.settings?.survivalBonus && P.alive) { p++; d.push('pt.surv') }
    const b = g.bets?.[id]
    if (b) {
      if (b.camp === winner) { p++; d.push('pt.betCamp') }
      const bt = Object.keys(b.terrorists || {}).filter((k) => b.terrorists[k]).sort().join(',')
      if (bt && bt === [...terr].sort().join(',')) { p++; d.push('pt.betTerro') }
      if (b.antibody && b.antibody === g.antibody) { p++; d.push('pt.betAnti') }
    }
    points[id] = p; details[id] = d
  }
  return { points, details }
}

// ---------- Contrôles de l'hôte ----------
export function pauseGame(g, now) {
  norm(g); if (g.status !== 'playing' || g.pausedRemaining != null) return g
  g.pausedRemaining = Math.max(0, g.roundEndsAt - now)
  addFeed(g, now, 'f.paused'); return g
}
export function resumeGame(g, now) {
  norm(g); if (g.status !== 'playing' || g.pausedRemaining == null) return g
  g.roundEndsAt = now + g.pausedRemaining; g.pausedRemaining = null
  addFeed(g, now, 'f.resumed'); return g
}
export function stopGame(g, now) { norm(g); if (g.status !== 'playing') return g; return endGame(g, now, 'egalite', 'r.hostStop') }

export function resetToLobby(g) {
  const players = {}
  for (const [id, p] of Object.entries(g.players || {})) players[id] = { name: p.name, accountId: p.accountId || id, joinedAt: p.joinedAt || 0 }
  return { code: g.code, hostId: g.hostId, createdAt: g.createdAt, status: 'lobby', settings: g.settings || {}, players }
}
