// ============================================================
//  VIRUS GAME — moteur de règles (fonctions pures, sans Firebase)
//  Inspiré du 1er match de "The Devil's Plan" (S1E1)
// ============================================================

export const ROLES = {
  terroriste: {
    label: 'Terroriste', camp: 'terroristes', emoji: '💣', color: '#ff4d5e',
    pouvoir: "Tu as 1 balle et 1 antidote (une seule fois chacun dans la partie). Ton équipe a 1 virus à lancer (une seule fois). Tu connais les autres terroristes.",
    objectif: "Éliminer tout le monde sauf le porteur d'anticorps. Au moins un terroriste doit être en vie.",
  },
  enqueteur: {
    label: 'Enquêteur', camp: 'neutre', emoji: '🔫', color: '#f4a261',
    pouvoir: 'Tu peux tirer sur une personne à chaque round.',
    objectif: 'Éliminer toi-même tous les terroristes. (Rôle neutre : tu joues pour toi.)',
  },
  journaliste: {
    label: 'Journaliste', camp: 'civils', emoji: '📰', color: '#4cc9f0',
    pouvoir: "À chaque round, tu peux découvrir le rôle d'une personne (tu ne sais pas si elle a l'anticorps).",
    objectif: 'Éliminer tous les terroristes ou faire développer le remède.',
  },
  chercheur: {
    label: 'Chercheur', camp: 'civils', emoji: '🧪', color: '#2ec4b6',
    pouvoir: "Une fois par round (pour toute l'équipe), faites une recherche avec quelqu'un. Si c'est le porteur d'anticorps 2 rounds de suite, le remède est prêt. Si un chercheur meurt, le remède devient impossible. Tu connais les autres chercheurs.",
    objectif: 'Éliminer tous les terroristes ou développer le remède.',
  },
  civil: {
    label: 'Civil', camp: 'civils', emoji: '🙂', color: '#c9c9d6',
    pouvoir: "Pas de pouvoir. L'un des civils porte l'anticorps sans le savoir : s'il est infecté, il guérit tout seul.",
    objectif: 'Éliminer tous les terroristes ou faire développer le remède.',
  },
  fanatique: {
    label: 'Fanatique', camp: 'neutre', emoji: '🕯️', color: '#b388ff',
    pouvoir: 'Pas de pouvoir. Fais-toi passer pour un terroriste pour te faire tuer !',
    objectif: 'Mourir avant la fin du round 3. (Rôle neutre : tu joues pour toi.)',
  },
}

export const ROLE_ORDER = ['terroriste', 'enqueteur', 'journaliste', 'chercheur', 'fanatique', 'civil']
export const CAMP_LABEL = { civils: 'Civils', terroristes: 'Terroristes', neutre: 'Neutre', egalite: 'Égalité' }
export const MIN_PLAYERS = 3
export const RECOMMENDED_MIN = 6

export function modeFor(minutes) {
  if (minutes >= 20) return 'long'
  if (minutes >= 10) return 'moyen'
  return 'court'
}
export const MODE_INFO = {
  long: { label: 'Long', desc: 'Missions physiques avec lieux dans la pièce, leurres possibles.' },
  moyen: { label: 'Moyen', desc: 'Missions physiques simples (des gestes), sans lieux.' },
  court: { label: 'Court', desc: 'Pas de mission : on agit directement par bouton.' },
}

// ---------- Répartition des rôles ----------
export function defaultDistribution(n) {
  let t = 1, e = 1, j = 1, c = 1, f = 0
  if (n < 6) { // déconseillé : version mini
    j = n >= 5 ? 1 : 0; c = 0
  } else if (n === 6) { t = 1; c = 1; f = 0 }
  else if (n === 7) { t = 1; c = 1; f = 1 }
  else if (n <= 9) { t = 1; c = 2; f = 1 }
  else if (n <= 14) { t = 2; c = 2; f = 1 }
  else { t = 3; c = 2; f = 1; j = 2 }
  const civil = Math.max(n - (t + e + j + c + f), 0)
  return { terroriste: t, enqueteur: e, journaliste: j, chercheur: c, fanatique: f, civil }
}
export const distTotal = (d) => ROLE_ORDER.reduce((a, r) => a + (Number(d?.[r]) || 0), 0)
export function validateDistribution(d, n) {
  if (distTotal(d) !== n) return `La répartition doit faire ${n} rôles (actuellement ${distTotal(d)}).`
  if ((d.terroriste || 0) < 1) return 'Il faut au moins 1 terroriste.'
  if ((d.civil || 0) < 1) return "Il faut au moins 1 civil (pour le porteur d'anticorps)."
  return null
}
export function activeDistribution(g) {
  const n = Object.keys(g.players || {}).length
  const c = g.settings?.customDist
  if (c && distTotal(c) === n) return { dist: c, custom: true }
  return { dist: defaultDistribution(n), custom: false }
}

// ---------- Missions ----------
const GESTES = [
  "Touche ton oreille gauche pendant 3 secondes",
  'Croise les bras pendant 10 secondes',
  'Tape deux fois sur une table',
  'Fais semblant de passer un appel pendant 5 secondes',
  'Frotte-toi les mains pendant 5 secondes',
  'Lève-toi et étire-toi',
  'Bois une gorgée (ou fais semblant)',
  'Regarde ton reflet (vitre, miroir, écran éteint) pendant 5 secondes',
  'Pose la main sur ton cœur pendant 5 secondes',
  'Retourne ton téléphone face contre la table pendant 5 secondes',
  'Gratte-toi le menton pendant 3 secondes',
  'Fais craquer tes doigts',
  'Recoiffe-toi',
  'Tapote ton épaule droite trois fois',
  'Remonte tes manches',
  'Regarde le plafond pendant 5 secondes',
]
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1)

export function generateMissions(role, settings, rng = Math.random) {
  const mode = modeFor(Number(settings?.roundMinutes) || 10)
  if (mode === 'court') return {}
  const pool = shuffle([...GESTES], rng)
  const locs = (Array.isArray(settings?.locations) ? settings.locations : Object.values(settings?.locations || {}))
    .map((l) => String(l || '').trim()).filter(Boolean)
  const loc = () => (mode === 'long' && locs.length ? locs[Math.floor(rng() * locs.length)] : null)
  const withLoc = (txt) => { const l = loc(); return l ? `Va vers ${l}, puis : ${lowerFirst(txt)}.` : `${txt}.` }
  const m = {}
  const tir = 'Vise ta cible avec un pistolet de doigts pendant 3 secondes.'
  if (role === 'terroriste') { m.tir = tir; m.virus = withLoc(pool.pop()); m.antidote = withLoc(pool.pop()) }
  if (role === 'enqueteur') m.tir = tir
  if (role === 'journaliste') m.enquete = withLoc(pool.pop())
  if (role === 'chercheur') { const l = loc(); m.recherche = `Tiens la main de ta cible pendant 5 secondes${l ? ` (vers ${l})` : ''}.` }
  const tl = loc(); if (tl) m.test = `Va vers ${tl} pour faire ton test.`
  if (settings?.decoys && (role === 'civil' || role === 'fanatique')) m.leurres = [withLoc(pool.pop()), withLoc(pool.pop())]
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
  for (const k of ['bullet', 'antidote', 'test', 'shotRound', 'journalRound', 'bet']) g.used[k] = obj(g.used[k])
  g.notes = obj(g.notes); g.feed = obj(g.feed); g.cure = obj(g.cure); g.bets = obj(g.bets)
  g.missions = obj(g.missions); g.settings = obj(g.settings)
  return g
}
let seq = 0
const key = (now) => `${String(now).padStart(14, '0')}_${(seq++).toString(36).padStart(4, '0')}${Math.random().toString(36).slice(2, 5)}`
function addFeed(g, now, text, type = 'info') { g.feed[key(now)] = { text, type, round: g.round || 0, at: now } }
function addNote(g, pid, now, text, type = 'info') {
  g.notes[pid] = obj(g.notes[pid]); g.notes[pid][key(now)] = { text, type, round: g.round || 0, at: now }
}
export const sortedEntries = (o) => Object.entries(o || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, v]) => v)

export const isAlive = (g, id) => !!(g.players?.[id] && g.players[id].alive)
export const label = (g, id) => { const p = g.players?.[id]; return p ? `${p.name} (n°${p.number})` : '?' }
export const publicRoleLabel = (role) => ROLES[role]?.label || '?'
export const byNumber = (g) => Object.keys(g.players || {}).sort((a, b) => (g.players[a].number || 0) - (g.players[b].number || 0))
export const isInfected = (g, id) => g.infection?.[id] != null && g.infection[id] <= g.round
export const roleOf = (g, id) => g.roles?.[id]

function err(msg) { return new Error(msg) }
function assertPlaying(g) {
  if (g.status !== 'playing') throw err("La partie n'est pas en cours.")
  if (g.pausedRemaining != null) throw err('La partie est en pause.')
}
function assertAliveActor(g, pid) { if (!isAlive(g, pid)) throw err('Tu es mort(e), tu ne peux plus agir.') }
function assertTarget(g, target, { self = null, allowSelf = false } = {}) {
  if (!g.players[target]) throw err('Cible inconnue.')
  if (!isAlive(g, target)) throw err('Cette personne est déjà morte.')
  if (!allowSelf && target === self) throw err('Tu ne peux pas te cibler toi-même.')
}
function kill(g, id, cause, by = null) {
  const p = g.players[id]
  p.alive = false; p.deathRound = g.round; p.deathCause = cause; p.killedBy = by
  delete g.infection[id]
}

// ---------- Début de partie ----------
export function startGame(g, now, rng = Math.random) {
  norm(g)
  if (g.status !== 'lobby') throw err('La partie a déjà commencé.')
  const ids = Object.keys(g.players)
  const n = ids.length
  if (n < MIN_PLAYERS) throw err(`Il faut au moins ${MIN_PLAYERS} joueurs.`)
  const { dist } = activeDistribution(g)
  const e = validateDistribution(dist, n); if (e) throw err(e)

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
  addFeed(g, now, '🎬 La partie commence ! Regardez votre rôle en secret.', 'round')
  addFeed(g, now, '—— Round 1 ——', 'round')
  return g
}

// ---------- Actions immédiates ----------
export function applyShot(g, shooter, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, shooter); assertTarget(g, target, { self: shooter })
  const role = g.roles[shooter]
  if (role === 'terroriste') {
    if (g.used.bullet[shooter]) throw err('Tu as déjà utilisé ta balle.')
    g.used.bullet[shooter] = true
  } else if (role === 'enqueteur') {
    if (g.used.shotRound[shooter] === g.round) throw err('Tu as déjà tiré ce round.')
    g.used.shotRound[shooter] = g.round
  } else throw err("Tu n'as pas d'arme.")
  kill(g, target, 'balle', shooter)
  addFeed(g, now, `💥 ${label(g, target)} a été abattu(e). C'était : ${publicRoleLabel(g.roles[target])}.`, 'death')
  addNote(g, shooter, now, `💥 Tu as tiré sur ${label(g, target)} (${publicRoleLabel(g.roles[target])}).`, 'action')
  checkWin(g, now)
  return g
}

export function applyJournal(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { self: pid })
  if (g.roles[pid] !== 'journaliste') throw err("Tu n'es pas journaliste.")
  if (g.used.journalRound[pid] === g.round) throw err('Tu as déjà enquêté ce round.')
  g.used.journalRound[pid] = g.round
  addNote(g, pid, now, `🔎 ${label(g, target)} est : ${publicRoleLabel(g.roles[target])}.`, 'secret')
  return g
}

export function applyTest(g, pid, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid)
  if (g.used.test[pid]) throw err('Tu as déjà fait ton test.')
  g.used.test[pid] = true
  addNote(g, pid, now, isInfected(g, pid) ? '🦠 Test POSITIF : tu es infecté(e).' : '✅ Test négatif : tu n\'es pas infecté(e).', 'secret')
  return g
}

// ---------- Actions résolues en fin de round ----------
export function setVirus(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { allowSelf: true })
  if (g.roles[pid] !== 'terroriste') throw err("Tu n'es pas terroriste.")
  if (g.used.virus) throw err('Le virus a déjà été lancé.')
  if (g.pending.virus) throw err(`Le virus est déjà programmé ce round (par ${label(g, g.pending.virus.by)}).`)
  g.pending.virus = { by: pid, target }
  for (const id of Object.keys(g.players)) {
    if (g.roles[id] === 'terroriste') addNote(g, id, now, `🦠 ${label(g, pid)} a lancé le virus sur ${label(g, target)}. Effet à la fin du round.`, 'action')
  }
  return g
}

export function setAntidote(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { allowSelf: true })
  if (g.roles[pid] !== 'terroriste') throw err("Tu n'es pas terroriste.")
  if (g.used.antidote[pid]) throw err('Tu as déjà utilisé ton antidote.')
  if (g.pending.antidote[pid]) throw err('Ton antidote est déjà programmé ce round.')
  g.pending.antidote[pid] = target
  addNote(g, pid, now, `💉 Antidote programmé sur ${label(g, target)}. Effet à la fin du round (guérit et bloque la propagation).`, 'action')
  return g
}

export function setResearch(g, pid, target, now) {
  norm(g); assertPlaying(g); assertAliveActor(g, pid); assertTarget(g, target, { self: pid })
  if (g.roles[pid] !== 'chercheur') throw err("Tu n'es pas chercheur.")
  if (g.cure.impossible) throw err('Le remède est devenu impossible.')
  if (g.pending.research) throw err(`Une recherche a déjà été faite ce round (par ${label(g, g.pending.research.by)}).`)
  g.pending.research = { by: pid, target }
  addNote(g, target, now, `🧪 ${label(g, pid)} a fait une recherche avec toi.`, 'secret')
  for (const id of Object.keys(g.players)) {
    if (g.roles[id] === 'chercheur') addNote(g, id, now, `🧪 Recherche faite par ${label(g, pid)} avec ${label(g, target)}. Résultat annoncé au prochain round.`, 'action')
  }
  return g
}

export function setBet(g, pid, bet, now) {
  norm(g)
  if (g.status !== 'playing') throw err("La partie n'est pas en cours.")
  if (!g.settings.deadBets) throw err('Les paris des morts sont désactivés.')
  if (isAlive(g, pid)) throw err('Seuls les morts peuvent parier.')
  if (g.bets[pid]) throw err('Tu as déjà parié.')
  if (!['civils', 'terroristes'].includes(bet.camp)) throw err('Choisis le camp gagnant.')
  g.bets[pid] = { camp: bet.camp, terrorists: bet.terrorists || {}, antibody: bet.antibody || null, round: g.round }
  addNote(g, pid, now, '🎲 Pari enregistré.', 'action')
  return g
}

// ---------- Fin de round ----------
export function resolveRound(g, now, { force = false } = {}) {
  norm(g)
  if (g.status !== 'playing') { const e = err('Pas en cours'); e.silent = true; throw e }
  if (!force && (g.pausedRemaining != null || now < g.roundEndsAt)) { const e = err('Pas encore'); e.silent = true; throw e }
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
  // 3. Propagation aux voisins vivants (numéros des morts sautés, 12 et 1 voisins)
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
      if (g.cure.streak >= 2) cureDone = true
    } else g.cure.streak = 0
  }
  g.pending = {}
  norm(g)

  const postDeaths = () => { for (const id of virusDeaths) addFeed(g, now, `☠️ ${label(g, id)} est mort(e) du virus. C'était : ${publicRoleLabel(g.roles[id])}.`, 'death') }
  if (cureDone) { postDeaths(); return endGame(g, now, 'civils', '🧬 Le remède a été développé !') }
  const ws = winState(g)
  if (ws) { postDeaths(); return endGame(g, now, ws.winner, ws.reason) }

  // Round suivant + annonces
  g.round = r + 1
  g.roundEndsAt = now + (Number(g.settings.roundMinutes) || 10) * 60000
  addFeed(g, now, `—— Round ${g.round} ——`, 'round')
  postDeaths()
  addFeed(g, now, g.cure.impossible ? '🧪 Remède : impossible.' : `🧪 Remède : étape ${g.cure.streak || 0}/2.`, 'info')
  if (!virusDeaths.length) addFeed(g, now, '☠️ Morts du virus : aucun.', 'info')
  const nInf = Object.keys(g.players).filter((id) => alive(id) && isInfected(g, id)).length
  addFeed(g, now, `🦠 Infectés actuellement : ${nInf}.`, 'info')
  return g
}

// ---------- Victoire ----------
export function winState(g) {
  const ids = Object.keys(g.players)
  const terrAlive = ids.filter((id) => g.roles[id] === 'terroriste' && isAlive(g, id))
  if (terrAlive.length === 0) return { winner: 'civils', reason: 'Tous les terroristes ont été éliminés.' }
  const others = ids.filter((id) => isAlive(g, id) && g.roles[id] !== 'terroriste' && id !== g.antibody)
  if (others.length === 0) return { winner: 'terroristes', reason: "Il ne reste plus que les terroristes (et peut-être le porteur d'anticorps)." }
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
  addFeed(g, now, `🏁 Fin de la partie — ${winner === 'egalite' ? 'Égalité' : `Victoire des ${CAMP_LABEL[winner]}`} ! ${reason}`, 'round')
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
    if (winner && winner === ROLES[role]?.camp) { p++; d.push('Camp gagnant +1') }
    if (role === 'enqueteur' && terr.length && terr.every((t) => !isAlive(g, t) && g.players[t].killedBy === id)) { p++; d.push('A éliminé tous les terroristes +1') }
    if (role === 'fanatique' && !P.alive && P.deathRound <= 3) { p++; d.push('Mort avant la fin du round 3 +1') }
    if (g.settings?.survivalBonus && P.alive) { p++; d.push('Survivant +1') }
    const b = g.bets?.[id]
    if (b) {
      if (b.camp === winner) { p++; d.push('Pari camp gagnant +1') }
      const bt = Object.keys(b.terrorists || {}).filter((k) => b.terrorists[k]).sort().join(',')
      if (bt && bt === [...terr].sort().join(',')) { p++; d.push('Pari terroristes +1') }
      if (b.antibody && b.antibody === g.antibody) { p++; d.push('Pari anticorps +1') }
    }
    points[id] = p; details[id] = d
  }
  return { points, details }
}

// ---------- Contrôles de l'hôte ----------
export function pauseGame(g, now) {
  norm(g); if (g.status !== 'playing' || g.pausedRemaining != null) return g
  g.pausedRemaining = Math.max(0, g.roundEndsAt - now)
  addFeed(g, now, '⏸️ Partie en pause.', 'info'); return g
}
export function resumeGame(g, now) {
  norm(g); if (g.status !== 'playing' || g.pausedRemaining == null) return g
  g.roundEndsAt = now + g.pausedRemaining; g.pausedRemaining = null
  addFeed(g, now, '▶️ Reprise de la partie.', 'info'); return g
}
export function stopGame(g, now) { norm(g); if (g.status !== 'playing') return g; return endGame(g, now, 'egalite', "Partie arrêtée par l'hôte.") }

export function resetToLobby(g) {
  const players = {}
  for (const [id, p] of Object.entries(g.players || {})) players[id] = { name: p.name, joinedAt: p.joinedAt || 0 }
  return { code: g.code, hostId: g.hostId, createdAt: g.createdAt, status: 'lobby', settings: g.settings || {}, players }
}
