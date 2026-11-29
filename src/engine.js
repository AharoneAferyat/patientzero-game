// ============================================================
//  PATIENT ZERO — moteur de règles (fonctions pures, sans Firebase)
//  Les messages sont stockés sous forme { k: clé, p: paramètres }
//  et traduits à l'affichage (voir i18n.js), pour que chaque joueur
//  les lise dans sa langue.
// ============================================================

export const ROLES = {
  // Couleurs franches par camp : rouges = terroristes, bleus/verts = civils, jaune/violet = neutres
  terroriste: { camp: 'terroristes', color: '#ff2d40' },
  complice: { camp: 'terroristes', color: '#ff6b9d' },
  enqueteur: { camp: 'neutre', color: '#ffb020' },
  fanatique: { camp: 'neutre', color: '#b97aff' },
  journaliste: { camp: 'civils', color: '#3ea8ff' },
  chercheur: { camp: 'civils', color: '#2fd88c' },
  medecin: { camp: 'civils', color: '#26e0e8' },
  garde: { camp: 'civils', color: '#7d8dff' },
  temoin: { camp: 'civils', color: '#ffe14d' },
  civil: { camp: 'civils', color: '#f4f1ea' },
}
export const CAMP_COLORS = { terroristes: '#ff2d40', civils: '#3ea8ff', neutre: '#ffb020' }
export const ROLE_ORDER = ['terroriste', 'complice', 'enqueteur', 'journaliste', 'chercheur', 'medecin', 'garde', 'temoin', 'fanatique', 'civil']
// Petits rôles donnés aux civils (chacun a quelque chose à faire)
export const SUBS = ['sentinelle', 'infirmier', 'eclaireur', 'archiviste', 'messager', 'portebonheur', 'jumeau', 'ermite', 'confident', 'cobaye']
// Petits rôles cochés par l'hôte (tous par défaut)
export function subPoolOf(settings) {
  const raw = settings?.subPool
  const list = (Array.isArray(raw) ? raw : raw ? Object.values(raw) : SUBS).filter((x) => SUBS.includes(x))
  return raw == null ? [...SUBS] : list
}
export const SUB_ACTIVE = { infirmier: 'target', eclaireur: 'three', archiviste: 'none', messager: 'text', cobaye: 'none' } // pouvoirs à usage unique
export const MIN_PLAYERS = 6
export const MAX_PLAYERS = 16
export const RECOMMENDED_MIN = 6
export const GESTURE_COUNT = 16
// Chiffres clés des règles (utilisés aussi par les règles et la vidéo d'explication)
export const CURE_STEPS = 2          // recherches réussies d'affilée pour le remède
export const FANATIC_MAX_ROUND = 3   // le fanatique doit mourir avant la fin de ce round
// Lieux du jeu (mode Long) : l'hôte associe chacun à un endroit réel de la pièce
export const SPOTS = ['depistage', 'labo', 'radio', 'armurerie', 'quarantaine', 'archives']
export function activeSpots(settings) {
  const m = settings?.spots || {}
  return SPOTS.filter((k) => String(m[k] || '').trim())
}
// Gestes des missions : les 16 de base (décochables) + ceux ajoutés par l'hôte
const asList = (x) => (Array.isArray(x) ? x : x ? Object.values(x) : [])
export function gesturePool(settings) {
  const off = new Set(asList(settings?.gestures?.off).map(Number))
  const base = [...Array(GESTURE_COUNT).keys()].filter((i) => !off.has(i)).map((g) => ({ g }))
  const custom = asList(settings?.gestures?.custom).map((c) => String(c || '').trim()).filter(Boolean).slice(0, 30).map((c) => ({ c }))
  const all = [...base, ...custom]
  return all.length ? all : [...Array(GESTURE_COUNT).keys()].map((g) => ({ g }))
}
export const MAX_MISSIONS_PER_POWER = 4

// ---------- Prise de contact (option) ----------
// Sans l'option, les terroristes, les chercheurs et les jumeaux se connaissent d'office.
// Avec l'option, chacun doit retrouver ses alliés : il désigne quelqu'un sur son téléphone,
// si c'est un allié les deux se découvrent (et partagent les alliés qu'ils connaissaient déjà),
// sinon l'essai est raté. Le Complice fait partie de l'équipe des terroristes.
export const contactOn = (g) => !!g?.settings?.contact
export function contactGroup(g, id) {
  const r = g.roles?.[id]
  if (r === 'terroriste' || r === 'complice') return 'T'
  if (r === 'chercheur') return 'R'
  if (r === 'civil' && g.subs?.[id] === 'jumeau') return 'J'
  return null
}
// Partenaires « à retrouver » (sans l'option, le complice et les terroristes ne se connaissent pas)
export function partnersOf(g, id) {
  const gr = contactGroup(g, id)
  if (!gr) return []
  return Object.keys(g.players || {}).filter((o) => o !== id && contactGroup(g, o) === gr)
}
// Nombre d'erreurs permises : dépend du nombre de joueurs, d'alliés à trouver et de la durée des rounds
export function contactMaxFails(nPlayers, nPartners, roundMinutes) {
  if (!nPartners) return 0
  let f = 1
  if (nPlayers >= 11) f++              // plus de suspects possibles
  if (nPartners >= 3) f++              // grosse équipe à reconstituer
  if ((Number(roundMinutes) || 10) <= 5) f++ // rounds courts : moins de temps pour observer
  return Math.min(f, 4)
}
// Alliés connus d'un joueur
export function knownAllies(g, id) {
  const role = g.roles?.[id]
  if (!role) return []
  if (contactOn(g)) return Object.keys(g.contact?.known?.[id] || {}).filter((o) => g.players?.[o])
  if (role === 'terroriste' || role === 'chercheur') return Object.keys(g.players || {}).filter((o) => o !== id && g.roles[o] === role)
  if (role === 'civil' && g.subs?.[id] === 'jumeau') return Object.keys(g.players || {}).filter((o) => o !== id && g.roles[o] === 'civil' && g.subs?.[o] === 'jumeau')
  return []
}
export const knows = (g, a, b) => a === b || knownAllies(g, a).includes(b)
export function contactInfo(g, id) {
  if (!contactOn(g)) return null
  const partners = partnersOf(g, id)
  if (!partners.length) return null
  const known = knownAllies(g, id)
  const max = g.contact?.max?.[id] || 0
  const fails = g.contact?.fails?.[id] || 0
  return { max, fails, left: Math.max(0, max - fails), toFind: partners.filter((o) => !known.includes(o)).length, total: partners.length }
}
export const SHOT_DELAYS = [0, 3, 5, 10] // délai possible entre le tir et l'impact (secondes)
export const DEFAULT_SHOT_DELAY = 5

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
  const d = { terroriste: 1, complice: 0, enqueteur: 1, journaliste: 1, chercheur: 1, medecin: 0, garde: 0, temoin: 0, fanatique: 0, civil: 0 }
  if (n === 7) d.fanatique = 1
  if (n >= 8) { d.chercheur = 2; d.fanatique = 1 }
  if (n >= 10) { d.terroriste = 2; d.medecin = 1 }
  if (n >= 13) d.garde = 1
  if (n >= 14) d.temoin = 1
  if (n >= 15) { d.terroriste = 3; d.complice = 1 }
  if (n >= 16) d.journaliste = 2
  const used = ROLE_ORDER.reduce((a, r) => a + (r === 'civil' ? 0 : d[r]), 0)
  d.civil = Math.max(n - used, 0)
  return d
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
export function generateMissions(role, settings, rng = Math.random, sub = null) {
  const mode = modeFor(Number(settings?.roundMinutes) || 10)
  if (mode === 'court') return {}
  const source = gesturePool(settings)
  let pool = shuffle(source, rng)
  const draw = () => { if (!pool.length) pool = shuffle(source, rng); return pool.pop() }
  const perPower = Math.max(1, Math.min(MAX_MISSIONS_PER_POWER, Math.round(Number(settings?.missionsPerPower) || 1)))
  // Lieux : ceux du jeu que l'hôte a associés à un endroit réel (sinon anciens lieux écrits à la main)
  const spots = activeSpots(settings)
  const legacy = (Array.isArray(settings?.locations) ? settings.locations : Object.values(settings?.locations || {})).map((l) => String(l || '').trim()).filter(Boolean)
  const general = spots.length ? (spots.filter((k) => k !== 'depistage' && k !== 'labo').length ? spots.filter((k) => k !== 'depistage' && k !== 'labo') : spots) : legacy
  const loc = () => (mode === 'long' && general.length ? general[Math.floor(rng() * general.length)] : null)
  const fixed = (k) => (mode === 'long' && spots.includes(k) ? k : loc()) // test → dépistage, recherche → laboratoire
  // Une série de missions par pouvoir : on passe à la suivante à chaque utilisation
  const geste = () => ({ t: 'geste', seq: Array.from({ length: perPower }, () => { const l = loc(); return l ? { ...draw(), loc: l } : { ...draw() } }) })
  const m = {}
  if (role === 'terroriste') { m.tir = { t: 'tir' }; m.virus = geste(); m.antidote = geste() }
  if (role === 'enqueteur') m.tir = { t: 'tir' }
  if (role === 'journaliste') m.enquete = geste()
  if (role === 'chercheur') { const l = fixed('labo'); m.recherche = l ? { t: 'recherche', loc: l } : { t: 'recherche' } }
  if (role === 'medecin') m.vaccine = geste()
  if (role === 'garde') m.guard = geste()
  if (role === 'temoin') m.witness = geste()
  if (role === 'civil') m.minor = geste() // utilisé si son petit rôle a un pouvoir actif
  if (settings?.contact && (['terroriste', 'complice', 'chercheur'].includes(role) || sub === 'jumeau')) m.contact = geste()
  const tl = fixed('depistage'); if (tl) m.test = { t: 'test', loc: tl }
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
  for (const k of ['bullet', 'antidote', 'test', 'shotRound', 'journalRound', 'vaccine', 'witness', 'minor', 'luck']) g.used[k] = obj(g.used[k])
  g.missionUses = obj(g.missionUses)
  g.contact = obj(g.contact); for (const k of ['known', 'fails', 'max']) g.contact[k] = obj(g.contact[k])
  g.subs = obj(g.subs); g.fakeSub = obj(g.fakeSub); g.vaccine = obj(g.vaccine); g.guard = obj(g.guard); g.pendingShots = obj(g.pendingShots)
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
// Ce que les autres découvrent d'un joueur (à sa mort, ou via le journaliste) : { role, sub }
export function shownIdentity(g, id, { forJournalist = false } = {}) {
  const role = g.roles?.[id]
  if (forJournalist && role === 'complice') return { role: 'civil', sub: g.fakeSub?.[id] || null }
  return { role, sub: role === 'civil' ? (g.subs?.[id] || null) : null }
}
const vaccinated = (g, id, r) => (g.vaccine?.[id] ?? -1) >= r
const terroristsAlive = (g) => Object.keys(g.players).filter((id) => g.roles[id] === 'terroriste' && isAlive(g, id))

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
// Compte les utilisations d'un pouvoir (pour passer à la mission suivante)
function bumpMission(g, pid, kind) {
  g.missionUses[pid] = obj(g.missionUses[pid])
  g.missionUses[pid][kind] = (g.missionUses[pid][kind] || 0) + 1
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
  // Petits rôles des civils (sans doublon ; les jumeaux vont par deux)
  g.subs = {}
  const chosen = subPoolOf(g.settings)
  let pool = shuffle(chosen, rng)
  const todo = shuffle(civils, rng)
  let twinsDone = false, guard = 0
  while (todo.length && chosen.length && guard++ < 200) {
    if (!pool.length) pool = shuffle(chosen.filter((x) => x !== 'jumeau'), rng) // plus assez : on recommence (sauf jumeaux)
    if (!pool.length) break
    const sub = pool.shift()
    if (sub === 'jumeau') { if (!twinsDone && todo.length >= 2) { g.subs[todo.shift()] = 'jumeau'; g.subs[todo.shift()] = 'jumeau'; twinsDone = true } continue }
    g.subs[todo.shift()] = sub
  }
  // Le complice se fait passer pour un civil auprès du journaliste
  g.fakeSub = {}
  for (const id of ids) if (g.roles[id] === 'complice') g.fakeSub[id] = SUBS.filter((x) => x !== 'jumeau')[Math.floor(rng() * (SUBS.length - 1))]
  g.missions = {}
  for (const id of ids) g.missions[id] = generateMissions(g.roles[id], g.settings, rng, g.roles[id] === 'civil' ? g.subs[id] : null)

  g.status = 'playing'; g.round = 1
  g.roundEndsAt = now + (Number(g.settings.roundMinutes) || 10) * 60000
  g.pausedRemaining = null
  g.cure = { streak: 0, impossible: !ids.some((id) => g.roles[id] === 'chercheur') }
  g.infection = {}; g.pending = {}; g.used = {}; g.notes = {}; g.feed = {}; g.bets = {}
  g.vaccine = {}; g.guard = {}; g.pendingShots = {}
  g.contact = { known: {}, fails: {}, max: {} }
  if (contactOn(g)) for (const id of ids) {
    const n = partnersOf(g, id).length
    if (n) g.contact.max[id] = contactMaxFails(ids.length, n, g.settings.roundMinutes)
  }
  g.result = null; g.scored = null
  norm(g)
  // Confident : un joueur garanti « pas terroriste »
  for (const id of ids) {
    if (g.subs[id] !== 'confident') continue
    const ok = shuffle(ids.filter((o) => o !== id && g.roles[o] !== 'terroriste'), rng)[0]
    if (ok) addNote(g, id, now, 'n.confident', { target: ok }, 'secret')
  }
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
  const delay = SHOT_DELAYS.includes(Number(g.settings.shotDelay)) ? Number(g.settings.shotDelay) : DEFAULT_SHOT_DELAY
  if (delay > 0) {
    // Le tir part : tout le monde l'entend, l'impact arrive dans quelques secondes
    const resolveAt = now + delay * 1000
    g.pendingShots[key(now)] = { shooter, target, resolveAt }
    addFeed(g, now, 'f.shotFired', { resolveAt }, 'shot')
    addNote(g, shooter, now, 'n.shotAway', { target, s: delay }, 'action')
    return g
  }
  hitTarget(g, shooter, target, now, false)
  checkWin(g, now)
  return g
}

export function applyJournal(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { self: pid })
  if (g.roles[pid] !== 'journaliste') fail('err.notRole')
  if (g.used.journalRound[pid] === g.round) fail('err.investigatedThisRound')
  g.used.journalRound[pid] = g.round
  bumpMission(g, pid, 'enquete')
  addNote(g, pid, now, 'n.journal', { target, ...shownIdentity(g, target, { forJournalist: true }) }, 'secret')
  return g
}

export function applyTest(g, pid, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid)
  if (g.used.test[pid]) fail('err.testUsed')
  g.used.test[pid] = true
  addNote(g, pid, now, isInfected(g, pid) ? 'n.testPos' : 'n.testNeg', {}, 'secret')
  return g
}

// Impact d'un tir (garde du corps, porte-bonheur, sinon mort)
function hitTarget(g, shooter, target, now, announced) {
  if (!isAlive(g, target)) { addNote(g, shooter, now, 'n.shotMissed', { target }, 'action'); if (announced) addFeed(g, now, 'f.shotNoVictim', {}, 'shot'); return }
  const guard = Object.keys(g.guard).find((gid) => isAlive(g, gid) && g.guard[gid]?.round === g.round && g.guard[gid]?.target === target)
  if (guard) {
    addNote(g, shooter, now, 'n.shotMissed', { target }, 'action')
    addNote(g, guard, now, 'n.guardSaved', { target }, 'secret')
    if (announced) addFeed(g, now, 'f.shotNoVictim', {}, 'shot')
    return
  }
  if (g.subs[target] === 'portebonheur' && !g.used.luck[target]) {
    g.used.luck[target] = true
    addNote(g, shooter, now, 'n.shotMissed', { target }, 'action')
    addNote(g, target, now, 'n.luckSaved', {}, 'secret')
    if (announced) addFeed(g, now, 'f.shotNoVictim', {}, 'shot')
    return
  }
  kill(g, target, 'balle', shooter)
  addFeed(g, now, 'f.shot', { target, ...shownIdentity(g, target) }, 'death')
  addNote(g, shooter, now, 'n.youShot', { target, ...shownIdentity(g, target) }, 'action')
}
// Résout les tirs dont le délai est écoulé (ou tous si force). Renvoie true si quelque chose a changé.
export function resolveShots(g, now, { force = false } = {}) {
  norm(g)
  if (g.status !== 'playing') return false
  const due = Object.entries(g.pendingShots).filter(([, s]) => force || s.resolveAt <= now).sort((a, b) => (a[0] < b[0] ? -1 : 1))
  for (const [k, s] of due) {
    delete g.pendingShots[k]
    if (g.status !== 'playing') break
    hitTarget(g, s.shooter, s.target, now, true)
    checkWin(g, now)
  }
  return due.length > 0
}

// Médecin : vaccine un joueur (ne peut pas être infecté ce round ni le suivant)
export function applyVaccine(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { allowSelf: true })
  if (g.roles[pid] !== 'medecin') fail('err.notRole')
  if (g.used.vaccine[pid]) fail('err.oneShotUsed')
  g.used.vaccine[pid] = true
  g.vaccine[target] = g.round + 1
  addNote(g, pid, now, 'n.vaccine', { target, n: g.round + 1 }, 'action')
  return g
}
// Garde du corps : protège un joueur contre les tirs pendant ce round
export function setGuard(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { self: pid })
  if (g.roles[pid] !== 'garde') fail('err.notRole')
  if (g.guard[pid]?.round === g.round) fail('err.guardDone')
  g.guard[pid] = { round: g.round, target }
  bumpMission(g, pid, 'guard')
  addNote(g, pid, now, 'n.guard', { target }, 'action')
  return g
}
// Témoin : découvre qui a tiré sur une victime
export function applyWitness(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid)
  if (g.roles[pid] !== 'temoin') fail('err.notRole')
  if (g.used.witness[pid]) fail('err.oneShotUsed')
  const v = g.players[target]
  if (!v || v.alive || v.deathCause !== 'balle' || !v.killedBy) fail('err.notShot')
  g.used.witness[pid] = true
  addNote(g, pid, now, 'n.witness', { target, by: v.killedBy }, 'secret')
  return g
}
// Petits rôles civils à usage unique
export function applyMinor(g, pid, { target, targets, text } = {}, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid)
  const sub = g.roles[pid] === 'civil' ? g.subs[pid] : null
  if (!sub || !SUB_ACTIVE[sub]) fail('err.notRole')
  if (g.used.minor[pid]) fail('err.oneShotUsed')
  if (sub === 'infirmier') {
    assertTarget(g, target, { self: pid })
    addNote(g, pid, now, isInfected(g, target) ? 'n.nursePos' : 'n.nurseNeg', { target }, 'secret')
  } else if (sub === 'eclaireur') {
    if (g.round < 2) fail('err.fromRound2')
    const list = [...new Set(Array.isArray(targets) ? targets : [])]
    if (list.length !== 3) fail('err.pickThree')
    list.forEach((t) => assertTarget(g, t, { self: pid }))
    const yes = list.some((t) => g.roles[t] === 'terroriste')
    addNote(g, pid, now, yes ? 'n.scoutYes' : 'n.scoutNo', { a: list[0], b: list[1], c: list[2] }, 'secret')
  } else if (sub === 'archiviste') {
    addNote(g, pid, now, 'n.archivist', { n: terroristsAlive(g).length }, 'secret')
  } else if (sub === 'messager') {
    const msg = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 120)
    if (msg.length < 2) fail('err.msgEmpty')
    addFeed(g, now, 'f.anon', { text: msg }, 'anon')
    addNote(g, pid, now, 'n.messageSent', {}, 'action')
  } else if (sub === 'cobaye') { // « Généticien » : l'anticorps est-il l'un de mes deux voisins ?
    const ring = byNumber(g).filter((id) => isAlive(g, id))
    const i = ring.indexOf(pid), L = ring.length
    const nbs = [...new Set([ring[(i + 1) % L], ring[(i - 1 + L) % L]])].filter((x) => x !== pid)
    addNote(g, pid, now, nbs.includes(g.antibody) ? 'n.guineaYes' : 'n.guineaNo', {}, 'secret')
  }
  g.used.minor[pid] = true
  return g
}

// Prise de contact : « je pense que X est mon allié »
export function applyContact(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { self: pid })
  if (!contactOn(g)) fail('err.contactOff')
  const info = contactInfo(g, pid)
  if (!info) fail('err.notRole')
  if (!info.toFind) fail('err.contactAll')
  if (!info.left) fail('err.contactNoTry')
  if (knows(g, pid, target)) fail('err.contactKnown')
  bumpMission(g, pid, 'contact')
  if (contactGroup(g, target) !== contactGroup(g, pid)) {
    g.contact.fails[pid] = (g.contact.fails[pid] || 0) + 1
    addNote(g, pid, now, 'n.contactNo', { target, n: Math.max(0, info.max - g.contact.fails[pid]) }, 'secret')
    return g
  }
  // Réussite : les deux réseaux fusionnent
  const net = new Set([pid, target, ...knownAllies(g, pid), ...knownAllies(g, target)])
  const before = {}
  for (const a of net) before[a] = new Set(knownAllies(g, a))
  for (const a of net) { g.contact.known[a] = {}; for (const b of net) if (b !== a) g.contact.known[a][b] = true }
  addNote(g, pid, now, 'n.contactYes', { target, ...shownIdentity(g, target) }, 'secret')
  addNote(g, target, now, 'n.contactFound', { by: pid, ...shownIdentity(g, pid) }, 'secret')
  for (const a of net) {
    for (const b of net) {
      if (b === a || before[a].has(b)) continue
      if ((a === pid && b === target) || (a === target && b === pid)) continue
      addNote(g, a, now, 'n.contactJoin', { target: b, ...shownIdentity(g, b) }, 'secret')
    }
  }
  return g
}

// ---------- Actions résolues en fin de round ----------
export function setVirus(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { allowSelf: true })
  if (g.roles[pid] !== 'terroriste') fail('err.notRole')
  if (g.used.virus) fail('err.virusUsed')
  if (g.pending.virus) { if (knows(g, pid, g.pending.virus.by)) fail('err.virusPending', { by: g.pending.virus.by }); fail('err.virusPendingAnon') }
  if (g.pending.virusVote) fail('err.virusVotePending')
  // Le virus est commun à l'équipe : les autres terroristes vivants doivent accepter (sans connaître la cible)
  const others = livingTerrorists(g).filter((id) => id !== pid)
  if (!others.length) {
    g.pending.virus = { by: pid, target }
    addNote(g, pid, now, 'n.virusSolo', { target }, 'action')
    for (const id of Object.keys(g.players)) {
      if (g.roles[id] === 'complice' && isAlive(g, id) && knows(g, id, pid)) addNote(g, id, now, 'n.virusComplice', { by: pid, target }, 'action')
    }
    return g
  }
  g.pending.virusVote = { by: pid, target, at: now, votes: { [pid]: true } }
  addNote(g, pid, now, 'n.virusAsked', { target, n: others.length }, 'action')
  // Ceux qui connaissent le terroriste qui propose voient la cible ; les autres non
  for (const id of others) {
    if (knows(g, id, pid)) addNote(g, id, now, 'n.virusVoteT', { by: pid, target }, 'action')
    else addNote(g, id, now, 'n.virusVoteAnon', {}, 'action')
  }
  return g
}

export const livingTerrorists = (g) => Object.keys(g.players || {}).filter((id) => g.roles?.[id] === 'terroriste' && isAlive(g, id))

// Vérifie le vote : tout le monde a dit oui → le virus est programmé pour la fin du round
function checkVirusVote(g, now) {
  const v = g.pending.virusVote
  if (!v) return
  if (!isAlive(g, v.by)) { delete g.pending.virusVote; return }
  const voters = livingTerrorists(g)
  if (voters.every((id) => v.votes?.[id] === true)) {
    g.pending.virus = { by: v.by, target: v.target }
    delete g.pending.virusVote
    for (const id of voters) addNote(g, id, now, knows(g, id, v.by) ? 'n.virusGo' : 'n.virusGoSecret', { target: v.target }, 'action')
    // Le Complice ne vote pas, mais s'il connaît celui qui a lancé le virus, il est prévenu de la cible
    for (const id of Object.keys(g.players)) {
      if (g.roles[id] === 'complice' && isAlive(g, id) && knows(g, id, v.by)) addNote(g, id, now, 'n.virusComplice', { by: v.by, target: v.target }, 'action')
    }
  }
}

// Réponse d'un terroriste : « j'accepte d'utiliser le virus » oui / non
export function applyVirusVote(g, pid, yes, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid)
  if (g.roles[pid] !== 'terroriste') fail('err.notRole')
  const v = g.pending.virusVote
  if (!v) fail('err.noVirusVote')
  if (v.votes?.[pid] != null) fail('err.alreadyVoted')
  if (!yes) {
    delete g.pending.virusVote
    for (const id of livingTerrorists(g)) addNote(g, id, now, id === v.by ? 'n.virusRefusedMine' : 'n.virusRefused', {}, 'action')
    return g
  }
  v.votes = { ...(v.votes || {}), [pid]: true }
  addNote(g, pid, now, 'n.virusVoted', {}, 'action')
  checkVirusVote(g, now)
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
  if (g.pending.research) { if (knows(g, pid, g.pending.research.by)) fail('err.researchDone', { by: g.pending.research.by }); fail('err.researchDoneAnon') }
  g.pending.research = { by: pid, target }
  addNote(g, target, now, 'n.researchWithYou', { by: pid }, 'secret')
  for (const id of Object.keys(g.players)) {
    if (g.roles[id] !== 'chercheur') continue
    if (knows(g, id, pid)) addNote(g, id, now, 'n.researchDone', { by: pid, target }, 'action')
    else addNote(g, id, now, 'n.researchDoneAnon', { target }, 'action')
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
  resolveShots(g, now, { force: true })
  if (g.status !== 'playing') return g
  const r = g.round
  const inf = g.infection
  const pend = g.pending
  const alive = (id) => isAlive(g, id)

  // 1. Virus (un vote encore incomplet en fin de round est annulé ; le virus reste disponible)
  checkVirusVote(g, now)
  if (pend.virusVote) {
    for (const id of livingTerrorists(g)) addNote(g, id, now, 'n.virusVoteExpired', {}, 'action')
    delete pend.virusVote
  }
  if (pend.virus) {
    g.used.virus = true
    const t = pend.virus.target
    if (alive(t) && inf[t] == null && !vaccinated(g, t, r)) inf[t] = r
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
      if (nb !== s && inf[nb] == null && !walls[nb] && !vaccinated(g, nb, r) && g.subs[nb] !== 'ermite') newly.add(nb)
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

  const postDeaths = () => { for (const id of virusDeaths) addFeed(g, now, 'f.virusDeath', { target: id, ...shownIdentity(g, id) }, 'death') }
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
  // Sentinelle : un de mes voisins est-il infecté ?
  const ring2 = byNumber(g).filter(alive)
  for (const id of ring2) {
    if (g.subs[id] !== 'sentinelle' || g.roles[id] !== 'civil') continue
    const i = ring2.indexOf(id), L = ring2.length
    const nbs = [...new Set([ring2[(i + 1) % L], ring2[(i - 1 + L) % L]])].filter((x) => x !== id)
    addNote(g, id, now, nbs.some((x) => isInfected(g, x)) ? 'n.sentinelYes' : 'n.sentinelNo', {}, 'secret')
  }
  return g
}

// ---------- Victoire ----------
export function winState(g) {
  const ids = Object.keys(g.players)
  const terrAlive = ids.filter((id) => g.roles[id] === 'terroriste' && isAlive(g, id))
  if (terrAlive.length === 0) return { winner: 'civils', reason: 'r.allTerroDead' }
  const others = ids.filter((id) => isAlive(g, id) && g.roles[id] !== 'terroriste' && g.roles[id] !== 'complice' && id !== g.antibody)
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
  for (const [id, p] of Object.entries(g.players || {})) players[id] = { name: p.name, accountId: p.accountId || id, joinedAt: p.joinedAt || 0, ...(p.guest ? { guest: true } : {}) }
  return { code: g.code, hostId: g.hostId, createdAt: g.createdAt, status: 'lobby', settings: g.settings || {}, players }
}
