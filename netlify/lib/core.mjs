// ============================================================
//  PATIENT ZERO — serveur (logique sécurisée)
//  Tout ce qui est secret passe ici : comptes, PIN, rôles, actions de jeu,
//  demandes à l'admin. Le navigateur ne peut rien écrire dans la base.
//
//  Organisation de la base :
//   games/{code}/state        état complet (secret, serveur uniquement)
//   games/{code}/pub          vue publique (lisible par tous)
//   games/{code}/priv/{uid}   vue privée d'un joueur (lisible par lui seul)
//   accounts/{id}             nom + stats (public, pour le classement)
//   accountsSecret/{id}       PIN chiffré + blocage (secret)
//   adminSecret               code admin chiffré (secret)
//   support/{id}              demandes à l'admin (lisible par l'admin seul)
//   groups/{slug}             classements de groupe (public)
// ============================================================
import crypto from 'node:crypto'
import * as E from '../../src/engine.js'

// ---------- Erreurs ----------
class ApiError extends Error {
  constructor(key, params = {}, status = 400) { super(key); this.key = key; this.params = params; this.status = status }
}
const fail = (key, params, status) => { throw new ApiError(key, params, status) }

// ---------- Utilitaires ----------
const clean = (x) => JSON.parse(JSON.stringify(x ?? null)) // retire les undefined (refusés par la base)
const cleanName = (s) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 40)
const slugify = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
export const accountIdOf = (name) => slugify(cleanName(name).split(' ').sort().join(' '))
const randomKey = (n = 24) => crypto.randomBytes(n).toString('base64url').slice(0, n)
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')
function hashSecret(secret, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(String(secret), salt, 32).toString('hex') }
}
function checkSecret(secret, rec) {
  if (!rec?.hash || !rec?.salt) return false
  const h = crypto.scryptSync(String(secret), rec.salt, 32)
  const ref = Buffer.from(rec.hash, 'hex')
  return ref.length === h.length && crypto.timingSafeEqual(ref, h)
}
const legacyPinHash = (id, pin) => sha(`patientzero:${id}:${pin}`) // ancien format (v5/v6), migré à la connexion
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
// Lien de playlist accepté : Spotify, Deezer, YouTube (Music), Apple Music
const MUSIC_HOSTS = ['open.spotify.com', 'spotify.link', 'deezer.com', 'www.deezer.com', 'link.deezer.com', 'deezer.page.link', 'music.youtube.com', 'www.youtube.com', 'youtube.com', 'youtu.be', 'music.apple.com']
export function cleanPlaylist(u) {
  const v = String(u || '').trim().slice(0, 300)
  if (!v) return ''
  let url
  try { url = new URL(v) } catch { fail('err.playlistUrl') }
  if (url.protocol !== 'https:' || !MUSIC_HOSTS.includes(url.hostname)) fail('err.playlistUrl')
  return url.toString()
}
const TEMP_PIN_MS = 48 * 3600 * 1000
const MAX_FAILS = 5
const LOCK_MS = 10 * 60 * 1000

// ---------- Vues publique / privée d'une partie ----------
export function publicView(g) {
  const players = {}
  for (const [id, p] of Object.entries(g.players || {})) {
    players[id] = { name: p.name, guest: p.guest || null, accountId: p.accountId || id, joinedAt: p.joinedAt || 0, number: p.number ?? null, alive: p.alive ?? null, deathRound: p.deathRound ?? null, deathCause: p.deathCause ?? null }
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
  }
  if (g.status === 'ended' && g.result) pub.result = { ...g.result, roles: g.roles || {}, subs: g.subs || {}, antibody: g.antibody || null }
  return clean(pub)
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
    }
  }
  return clean(out)
}

// ---------- API ----------
// ctx = { db, auth: { createCustomToken(uid, claims), verifyIdToken(token) }, now() }
export function makeApi(ctx) {
  const { db } = ctx
  const now = () => (ctx.now ? ctx.now() : Date.now())
  const read = async (path) => { const s = await db.ref(path).get(); return s.exists() ? s.val() : null }

  // Modifie une partie de façon atomique, puis republie les vues publique et privées
  async function mutate(code, fn) {
    let error = null
    let missing = false
    const res = await db.ref(`games/${code}`).transaction((cur) => {
      error = null; missing = false
      if (cur === null) return null
      if (!cur.state) { missing = true; return undefined }
      let g = cur.state
      try {
        const out = fn(g)
        if (out && out !== g && typeof out === 'object') g = out // ex. retour au salon
      } catch (e) { error = e; return undefined }
      g.v = (cur.state.v || 0) + 1
      return clean({ state: g, pub: publicView(g), priv: privateViews(g) })
    })
    if (error) throw error
    const val = res.snapshot?.val()
    if (missing || !val?.state) fail('err.noGame', {}, 404)
    if (!res.committed) fail('err.generic')
    const g = val.state
    if (g.status === 'ended' && !g.scored && !g.demo) await scoreGame(code)
    return g
  }

  // Enregistre les points sur les comptes et dans le classement du groupe (une seule fois)
  async function scoreGame(code) {
    let game = null
    await mutateRaw(code, (g) => { if (g.status !== 'ended' || g.scored) return undefined; g.scored = true; game = g; return g })
    if (!game) return
    const res = game.result || {}
    const all = Object.entries(game.players).map(([id, p]) => ({
      id: p.accountId || id, name: p.name, pts: res.points?.[id] || 0,
      win: res.winner === E.ROLES[game.roles?.[id]]?.camp ? 1 : 0,
    }))
    const entries = all.filter((e) => !isGuest(e.id))
    // Historique détaillé de chaque joueur (comptes : history/, invités : mis de côté)
    const at = res.at || now()
    for (const [pid0, p] of Object.entries(game.players)) {
      const aid = p.accountId || pid0
      const h = clean({
        at, code: game.code || code, n: Object.keys(game.players).length, rounds: res.round || 0,
        role: game.roles?.[pid0] || null, sub: game.subs?.[pid0] || null, winner: res.winner || null,
        won: res.winner && res.winner === E.ROLES[game.roles?.[pid0]]?.camp ? true : false,
        pts: res.points?.[pid0] || 0, details: res.details?.[pid0] || [],
        alive: !!p.alive, deathRound: p.deathRound ?? null, deathCause: p.deathCause ?? null,
        antibody: game.antibody === pid0, group: game.settings?.group || null, minutes: game.settings?.roundMinutes || null,
      })
      const key = `${at}_${game.code || code}`
      if (isGuest(aid)) { if (await read(`guests/${aid}/name`)) await db.ref(`guests/${aid}/history/${key}`).set(h) }
      else await db.ref(`history/${aid}/${key}`).set(h)
    }
    for (const e of entries) {
      await db.ref(`accounts/${e.id}`).transaction((acc) => {
        if (!acc) return acc
        acc.stats = acc.stats || { points: 0, games: 0, wins: 0 }
        acc.stats.points = (acc.stats.points || 0) + e.pts
        acc.stats.games = (acc.stats.games || 0) + 1
        acc.stats.wins = (acc.stats.wins || 0) + e.win
        return acc
      })
    }
    // Invités : points mis de côté, récupérables s'ils créent un compte
    const gslug = slugify(game.settings?.group)
    for (const e of all.filter((x) => isGuest(x.id))) {
      await db.ref(`guests/${e.id}`).transaction((gu) => {
        if (!gu) return gu
        const st = gu.pending || { points: 0, games: 0, wins: 0 }
        st.points += e.pts; st.games += 1; st.wins += e.win
        gu.pending = st
        if (gslug) { gu.groups = gu.groups || {}; const x = gu.groups[gslug] || { name: game.settings.group, points: 0, games: 0, wins: 0 }; x.points += e.pts; x.games += 1; x.wins += e.win; gu.groups[gslug] = x }
        return gu
      })
    }
    const slug = slugify(game.settings?.group)
    if (slug) {
      await db.ref(`groups/${slug}`).transaction((grp) => {
        grp = grp || {}
        grp.name = game.settings.group
        grp.players = grp.players || {}
        for (const e of entries) {
          const x = grp.players[e.id] || { name: e.name, points: 0, games: 0, wins: 0 }
          x.name = e.name; x.points += e.pts; x.games += 1; x.wins += e.win
          grp.players[e.id] = x
        }
        grp.updatedAt = res.at || now()
        return grp
      })
    }
  }
  // Variante sans le calcul des points (utilisée par scoreGame elle-même)
  async function mutateRaw(code, fn) {
    await db.ref(`games/${code}`).transaction((cur) => {
      if (cur === null) return null
      if (!cur.state) return undefined
      const out = fn(cur.state)
      if (out === undefined) return undefined
      out.v = (cur.state.v || 0) + 1
      return clean({ state: out, pub: publicView(out), priv: privateViews(out) })
    })
  }

  const memberOf = (g, uid) => { if (!uid || !g.players?.[uid]) fail('err.notInGame', {}, 403) }
  const hostOf = (g, uid) => { if (g.hostId !== uid) fail('err.notHost', {}, 403) }
  const needUser = (uid) => { if (!uid || uid === 'admin') fail('err.needLogin', {}, 401) }
  const needAdmin = (claims) => { if (!claims?.admin) fail('err.notAdmin', {}, 403) }
  const isGuest = (id) => String(id || '').startsWith('guest-')
  async function accountName(uid) {
    const a = await read(isGuest(uid) ? `guests/${uid}` : `accounts/${uid}`)
    if (!a) fail('err.needLogin', {}, 401)
    return a.name
  }

  // ----- Comptes -----
  function checkInputs(name, pin) {
    const n = cleanName(name)
    if (n.length < 2 || !accountIdOf(n)) fail('err.nameShort')
    if (!/^\d{4}$/.test(String(pin || ''))) fail('err.pinFormat')
    return n
  }
  async function tokenFor(uid, claims) { return ctx.auth.createCustomToken(uid, claims) }

  // Action d'un joueur (utilisée par les vrais joueurs et par la démo admin)
  function doAct(g, uid, { kind, target, bet, ...extra }) {
    memberOf(g, uid)
    const t = now()
    switch (kind) {
      case 'shot': return E.applyShot(g, uid, target, t)
      case 'journal': return E.applyJournal(g, uid, target, t)
      case 'test': return E.applyTest(g, uid, t)
      case 'virus': return E.setVirus(g, uid, target, t)
      case 'antidote': return E.setAntidote(g, uid, target, t)
      case 'research': return E.setResearch(g, uid, target, t)
      case 'vaccine': return E.applyVaccine(g, uid, target, t)
      case 'guard': return E.setGuard(g, uid, target, t)
      case 'witness': return E.applyWitness(g, uid, target, t)
      case 'contact': return E.applyContact(g, uid, target, t)
      case 'virusVote': return E.applyVirusVote(g, uid, !!extra.yes, t)
      case 'minor': return E.applyMinor(g, uid, { target, targets: Array.isArray(extra?.targets) ? extra.targets.slice(0, 3).map(String) : [], text: String(extra?.text || '').slice(0, 200) }, t)
      case 'bet': {
        const b = bet || {}
        const terrorists = {}
        for (const k of Object.keys(b.terrorists || {})) if (g.players[k] && b.terrorists[k]) terrorists[k] = true
        return E.setBet(g, uid, { camp: b.camp, terrorists, antibody: g.players[b.antibody] ? b.antibody : null }, t)
      }
      default: fail('err.generic')
    }
  }
  const rng = () => crypto.randomInt(1e9) / 1e9
  // Contrôles de l'hôte (pause, fin de round…)
  function doHost(g, op) {
    const t = now()
    if (op === 'pause') return E.pauseGame(g, t)
    if (op === 'resume') return E.resumeGame(g, t)
    if (op === 'endRound') return E.resolveRound(g, t, { force: true })
    if (op === 'stop') return E.stopGame(g, t)
    if (op === 'reset') { if (g.status !== 'ended') fail('err.notEnded'); const ng = E.resetToLobby(g); ng.v = g.v; if (g.demo) ng.demo = true; return ng }
    if (op === 'restart' && g.demo) { const ng = E.resetToLobby(g); ng.v = g.v; ng.demo = true; return E.startGame(ng, t, rng) }
    fail('err.generic')
  }
  async function newCode() {
    for (let i = 0; i < 15; i++) {
      const c = Array.from({ length: 4 }, () => LETTERS[crypto.randomInt(LETTERS.length)]).join('')
      if (!(await read(`games/${c}/pub/code`))) return c
    }
    fail('err.generic')
  }
  const DEMO_NAMES = ['Alex', 'Sam', 'Lina', 'Max', 'Sofia', 'Yanis', 'Chloé', 'Noah', 'Inès', 'Hugo', 'Léa', 'Adam', 'Jade', 'Nathan', 'Zoé', 'Rayan', 'Emma', 'Malo', 'Nina', 'Tom']

  const actions = {
    async login({ name, pin, newPin, newPin2 }) {
      const n = checkInputs(name, pin)
      const id = accountIdOf(n)
      const acc = await read(`accounts/${id}`)
      if (!acc) return { needCreate: true }
      const sec = (await read(`accountsSecret/${id}`)) || {}
      if (sec.lockUntil && sec.lockUntil > now()) fail('err.locked', { min: Math.ceil((sec.lockUntil - now()) / 60000) }, 429)
      let ok = false
      if (sec.hash) ok = checkSecret(pin, sec)
      else if (acc.pinHash) { // ancien format : on vérifie puis on migre
        ok = acc.pinHash === legacyPinHash(id, pin)
        if (ok) { await db.ref(`accountsSecret/${id}`).set(hashSecret(pin)); await db.ref(`accounts/${id}/pinHash`).remove() }
      }
      if (!ok) {
        const fails = (sec.fails || 0) + 1
        await db.ref(`accountsSecret/${id}`).update(fails >= MAX_FAILS ? { fails: 0, lockUntil: now() + LOCK_MS } : { fails })
        if (fails >= MAX_FAILS) fail('err.locked', { min: Math.ceil(LOCK_MS / 60000) }, 429)
        fail('err.badPin', { left: MAX_FAILS - fails }, 401)
      }
      if (sec.fails || sec.lockUntil) await db.ref(`accountsSecret/${id}`).update({ fails: 0, lockUntil: null })
      // Code temporaire donné par l'admin : valable 48 h, à remplacer à la connexion
      if (sec.temp) {
        if (!sec.tempUntil || sec.tempUntil < now()) fail('err.tempExpired', {}, 401)
        if (newPin == null) return { changePin: true }
        if (!/^\d{4}$/.test(String(newPin))) fail('err.pinFormat')
        if (newPin !== newPin2) fail('err.pinMismatch')
        if (newPin === pin) fail('err.samePin')
        await db.ref(`accountsSecret/${id}`).set(hashSecret(newPin))
      }
      return { token: await tokenFor(id), account: { id, name: acc.name } }
    },

    // Mode invité : juste un pseudo, pas de code, pas de classement
    async guest({ name }) {
      const n = cleanName(name)
      if (n.length < 2 || !accountIdOf(n)) fail('err.nameShort')
      const id = `guest-${randomKey(12).replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`
      await db.ref(`guests/${id}`).set({ name: n, at: now() })
      return { token: await tokenFor(id, { guest: true }), account: { id, name: n, guest: true } }
    },

    // Invité qui crée finalement un compte : on garde ses points
    async upgradeGuest({ name, pin, pin2 }, uid) {
      if (!isGuest(uid)) fail('err.needLogin', {}, 401)
      const gu = await read(`guests/${uid}`)
      if (!gu) fail('err.needLogin', {}, 401)
      const n = checkInputs(name, pin)
      if (pin !== pin2) fail('err.pinMismatch')
      const id = accountIdOf(n)
      const st = gu.pending || { points: 0, games: 0, wins: 0 }
      let exists = false
      await db.ref(`accounts/${id}`).transaction((cur) => {
        if (cur) { exists = true; return undefined }
        exists = false
        return { name: n, createdAt: now(), stats: { points: st.points || 0, games: st.games || 0, wins: st.wins || 0 } }
      })
      if (exists) fail('err.accExists')
      await db.ref(`accountsSecret/${id}`).set(hashSecret(pin))
      for (const [slug, x] of Object.entries(gu.groups || {})) {
        await db.ref(`groups/${slug}`).transaction((grp) => {
          grp = grp || { name: x.name, players: {} }
          grp.players = grp.players || {}
          const y = grp.players[id] || { name: n, points: 0, games: 0, wins: 0 }
          y.name = n; y.points += x.points; y.games += x.games; y.wins += x.wins
          grp.players[id] = y
          return grp
        })
      }
      if (gu.history) await db.ref(`history/${id}`).update(gu.history)
      await db.ref(`guests/${uid}`).remove()
      return { token: await tokenFor(id), account: { id, name: n }, kept: st }
    },

    // Historique de mes parties (comptes inscrits uniquement)
    async myHistory(_, uid) {
      needUser(uid)
      if (isGuest(uid)) return { list: [] }
      const h = (await read(`history/${uid}`)) || {}
      return { list: Object.values(h).sort((a, b) => b.at - a.at).slice(0, 100) }
    },

    async register({ name, pin, pin2 }) {
      const n = checkInputs(name, pin)
      if (pin !== pin2) fail('err.pinMismatch')
      const id = accountIdOf(n)
      let exists = false
      await db.ref(`accounts/${id}`).transaction((cur) => {
        if (cur) { exists = true; return undefined }
        exists = false
        return { name: n, createdAt: now(), stats: { points: 0, games: 0, wins: 0 } }
      })
      if (exists) fail('err.accExists')
      await db.ref(`accountsSecret/${id}`).set(hashSecret(pin))
      return { token: await tokenFor(id), account: { id, name: n } }
    },

    // ----- Parties -----
    async create(_, uid) {
      needUser(uid)
      const name = await accountName(uid)
      let code = null
      for (let i = 0; i < 15; i++) {
        const c = Array.from({ length: 4 }, () => LETTERS[crypto.randomInt(LETTERS.length)]).join('')
        if (!(await read(`games/${c}/pub/code`))) { code = c; break }
      }
      if (!code) fail('err.generic')
      const t = now()
      const playlist = (await read('config/playlist')) || ''
      const g = {
        code, hostId: uid, createdAt: t, status: 'lobby', v: 1,
        settings: { roundMinutes: 10, decoys: true, survivalBonus: false, deadBets: true, contact: true, locations: [], spots: {}, group: '', shotDelay: E.DEFAULT_SHOT_DELAY, playlist },
        players: { [uid]: { name, accountId: uid, joinedAt: t, ...(isGuest(uid) ? { guest: true } : {}) } },
      }
      await db.ref(`games/${code}`).set(clean({ state: g, pub: publicView(g), priv: privateViews(g) }))
      return { code }
    },

    async join({ code }, uid) {
      needUser(uid)
      const name = await accountName(uid)
      await mutate(code, (g) => {
        g.players = g.players || {}
        if (g.players[uid]) return g
        const low = cleanName(name).toLowerCase()
        if (Object.values(g.players).some((p) => cleanName(p.name).toLowerCase() === low)) fail('err.nameTaken')
        if (g.status !== 'lobby') fail('err.alreadyStarted')
        if (Object.keys(g.players).length >= E.MAX_PLAYERS) fail('err.full', { n: E.MAX_PLAYERS })
        g.players[uid] = { name, accountId: uid, joinedAt: now(), ...(isGuest(uid) ? { guest: true } : {}) }
        return g
      })
      return {}
    },

    async leave({ code }, uid) {
      needUser(uid)
      await mutate(code, (g) => {
        if (g.status !== 'lobby') fail('err.alreadyStarted')
        if (g.hostId === uid) fail('err.hostCantLeave')
        delete g.players[uid]
        return g
      })
      return {}
    },

    async cancel({ code }, uid) {
      needUser(uid)
      let ok = false
      await mutate(code, (g) => {
        hostOf(g, uid)
        if (g.status !== 'lobby') fail('err.alreadyStarted')
        ok = true
        return g
      })
      if (ok) await db.ref(`games/${code}`).remove()
      return {}
    },

    async kick({ code, target }, uid) {
      needUser(uid)
      await mutate(code, (g) => {
        hostOf(g, uid)
        if (g.status !== 'lobby') fail('err.alreadyStarted')
        if (target === uid) fail('err.noSelf')
        delete g.players[target]
        return g
      })
      return {}
    },

    async settings({ code, patch }, uid) {
      needUser(uid)
      const p = patch || {}
      await mutate(code, (g) => {
        hostOf(g, uid)
        if (g.status !== 'lobby') fail('err.alreadyStarted')
        const s = g.settings || {}
        if ('roundMinutes' in p) s.roundMinutes = Math.max(3, Math.min(30, Math.round(Number(p.roundMinutes) || 10)))
        for (const k of ['decoys', 'survivalBonus', 'deadBets', 'contact', 'bilingual']) if (k in p) s[k] = !!p[k]
        if ('locations' in p) s.locations = (Array.isArray(p.locations) ? p.locations : []).map((l) => String(l).trim().slice(0, 40)).filter(Boolean).slice(0, 8)
        if ('group' in p) s.group = String(p.group || '').trim().slice(0, 30)
        if ('playlist' in p) s.playlist = cleanPlaylist(p.playlist)
        if ('shotDelay' in p) s.shotDelay = E.SHOT_DELAYS.includes(Number(p.shotDelay)) ? Number(p.shotDelay) : E.DEFAULT_SHOT_DELAY
        if ('missionsPerPower' in p) s.missionsPerPower = Math.max(1, Math.min(E.MAX_MISSIONS_PER_POWER, Math.round(Number(p.missionsPerPower) || 1)))
        if ('gestures' in p) {
          const off = (Array.isArray(p.gestures?.off) ? p.gestures.off : []).map(Number).filter((i) => Number.isInteger(i) && i >= 0 && i < E.GESTURE_COUNT)
          const custom = (Array.isArray(p.gestures?.custom) ? p.gestures.custom : []).map((c) => String(c || '').trim().slice(0, 80)).filter(Boolean).slice(0, 30)
          s.gestures = { off: [...new Set(off)], custom }
        }
        if ('spots' in p) { const sp = {}; for (const k of E.SPOTS) sp[k] = String(p.spots?.[k] || '').trim().slice(0, 40); s.spots = sp }
        if ('subPool' in p) s.subPool = p.subPool == null ? null : (Array.isArray(p.subPool) ? p.subPool : []).filter((x) => E.SUBS.includes(x))
        if ('customDist' in p) {
          if (!p.customDist) s.customDist = null
          else { const d = {}; for (const r of E.ROLE_ORDER) d[r] = Math.max(0, Math.min(30, Math.round(Number(p.customDist[r]) || 0))); s.customDist = d }
        }
        g.settings = s
        return g
      })
      return {}
    },

    async start({ code }, uid) {
      needUser(uid)
      await mutate(code, (g) => { hostOf(g, uid); return E.startGame(g, now(), () => crypto.randomInt(1e9) / 1e9) })
      return {}
    },

    async act({ code, kind, target, bet, targets, text, yes }, uid) {
      needUser(uid)
      await mutate(code, (g) => { if (g.demo) fail('err.notInGame', {}, 403); return doAct(g, uid, { kind, target, bet, targets, text, yes }) })
      return {}
    },

    // Fin de round quand le minuteur est écoulé (n'importe qui peut le demander, le serveur vérifie l'heure)
    async tick({ code }) {
      try {
        await mutate(code, (g) => {
          const t = now()
          const shots = E.resolveShots(g, t)
          if (g.status === 'playing' && g.pausedRemaining == null && t >= g.roundEndsAt) return E.resolveRound(g, t)
          if (!shots) { const e = new Error('silent'); e.silent = true; throw e }
          return g
        })
      } catch (e) { if (!e.silent) throw e }
      return {}
    },

    async host({ code, op }, uid) {
      needUser(uid)
      await mutate(code, (g) => { hostOf(g, uid); return doHost(g, op) })
      return {}
    },

    // ----- Demandes à l'admin -----
    async ticketOpen({ name, discord, phone, text, type }) {
      const n = cleanName(name)
      if (n.length < 2) fail('sup.needName')
      const id = randomKey(16)
      const key = randomKey(24)
      const t = now()
      await db.ref(`support/${id}`).set(clean({
        type: type === 'pin' ? 'pin' : 'contact', name: n, accountId: accountIdOf(n) || null,
        discord: String(discord || phone || '').trim().slice(0, 40) || null, keyHash: sha(key),
        status: 'open', at: t, lastAt: t, unreadAdmin: true, unreadUser: false,
        messages: { [`${t}_u`]: { from: 'user', text: String(text || '').trim().slice(0, 500) || '…', at: t } },
      }))
      return { id, key }
    },
    async ticketGet({ id, key }) {
      const tk = await read(`support/${id}`)
      if (!tk || tk.keyHash !== sha(String(key || ''))) return { gone: true }
      if (tk.unreadUser) await db.ref(`support/${id}`).update({ unreadUser: false })
      return { ticket: { name: tk.name, status: tk.status, unreadUser: !!tk.unreadUser, messages: tk.messages || {} } }
    },
    async ticketPeek({ id, key }) { // pour la pastille « nouvelle réponse »
      const tk = await read(`support/${id}`)
      if (!tk || tk.keyHash !== sha(String(key || ''))) return { gone: true }
      return { unread: !!tk.unreadUser }
    },
    async ticketSend({ id, key, text }) {
      const tk = await read(`support/${id}`)
      if (!tk || tk.keyHash !== sha(String(key || ''))) fail('err.generic', {}, 404)
      const t = now()
      const msg = String(text || '').trim().slice(0, 500)
      if (!msg) return {}
      await db.ref(`support/${id}`).update({ [`messages/${t}_u`]: { from: 'user', text: msg, at: t }, lastAt: t, unreadAdmin: true, status: 'open' })
      return {}
    },

    // ----- Admin -----
    async adminStatus() { return { set: !!(await read('adminSecret/hash')) } },
    async adminLogin({ secret: code, secret2: code2, create }) {
      const sec = (await read('adminSecret')) || {}
      if (!sec.hash) {
        if (!create) return { needCreate: true }
        if (String(code || '').length < 6) fail('adm.short')
        if (code !== code2) fail('err.pinMismatch')
        let exists = false
        await db.ref('adminSecret').transaction((cur) => { if (cur?.hash) { exists = true; return undefined } return hashSecret(code) })
        if (exists) fail('adm.exists')
      } else {
        if (sec.lockUntil && sec.lockUntil > now()) fail('err.locked', { min: Math.ceil((sec.lockUntil - now()) / 60000) }, 429)
        if (!checkSecret(code, sec)) {
          const fails = (sec.fails || 0) + 1
          await db.ref('adminSecret').update(fails >= MAX_FAILS ? { fails: 0, lockUntil: now() + LOCK_MS } : { fails })
          fail('adm.bad', {}, 401)
        }
        if (sec.fails || sec.lockUntil) await db.ref('adminSecret').update({ fails: 0, lockUntil: null })
      }
      return { token: await tokenFor('admin', { admin: true }) }
    },
    // Playlist conseillée par défaut (proposée dans chaque nouvelle partie)
    async adminGetPlaylist(_, uid, claims) { needAdmin(claims); return { url: (await read('config/playlist')) || '' } },
    async adminSetPlaylist({ url }, uid, claims) { needAdmin(claims); const v = cleanPlaylist(url); await db.ref('config/playlist').set(v || null); return { url: v } },
    async adminChangeCode({ secret: code }, uid, claims) {
      needAdmin(claims)
      if (String(code || '').length < 6) fail('adm.short')
      await db.ref('adminSecret').set(hashSecret(code))
      return {}
    },
    async adminReply({ id, text }, uid, claims) {
      needAdmin(claims)
      const t = now()
      const msg = String(text || '').trim().slice(0, 500)
      if (msg) await db.ref(`support/${id}`).update({ [`messages/${t}_a`]: { from: 'admin', text: msg, at: t }, lastAt: t, unreadUser: true })
      return {}
    },
    async adminTicket({ id, op }, uid, claims) {
      needAdmin(claims)
      if (op === 'read') await db.ref(`support/${id}`).update({ unreadAdmin: false })
      else if (op === 'resolve') await db.ref(`support/${id}`).update({ status: 'resolved' })
      else if (op === 'reopen') await db.ref(`support/${id}`).update({ status: 'open' })
      else if (op === 'delete') await db.ref(`support/${id}`).remove()
      return {}
    },
    async adminAccount({ id, op }, uid, claims) {
      needAdmin(claims)
      if (!(await read(`accounts/${id}`))) fail('err.generic', {}, 404)
      if (op === 'resetPin') {
        const pin = String(crypto.randomInt(10000)).padStart(4, '0')
        await db.ref(`accountsSecret/${id}`).set({ ...hashSecret(pin), temp: true, tempUntil: now() + TEMP_PIN_MS })
        await db.ref(`accounts/${id}/pinHash`).remove()
        return { pin, hours: TEMP_PIN_MS / 3600000 }
      }
      if (op === 'resetStats') { await db.ref(`accounts/${id}/stats`).set({ points: 0, games: 0, wins: 0 }); return {} }
      if (op === 'delete') { await db.ref(`accounts/${id}`).remove(); await db.ref(`accountsSecret/${id}`).remove(); await db.ref(`history/${id}`).remove(); return {} }
      fail('err.generic')
    },
    // ----- Partie de démonstration (admin) -----
    async adminDemoCreate({ n, minutes, decoys, deadBets, survivalBonus, shotDelay, contact }, uid, claims) {
      needAdmin(claims)
      const count = Math.max(E.MIN_PLAYERS, Math.min(E.MAX_PLAYERS, Math.round(Number(n) || 8)))
      const code = await newCode()
      const t = now()
      const players = {}
      for (let i = 1; i <= count; i++) players[`demo-${i}`] = { name: DEMO_NAMES[i - 1] || `Joueur ${i}`, accountId: `demo-${i}`, joinedAt: t + i }
      const g = {
        code, hostId: 'admin', createdAt: t, status: 'lobby', demo: true, v: 1, players,
        settings: { roundMinutes: Math.max(3, Math.min(30, Math.round(Number(minutes) || 10))), decoys: !!decoys, contact: contact !== false, survivalBonus: !!survivalBonus, deadBets: deadBets !== false, locations: [], spots: { depistage: 'la salle de bain', labo: 'la cuisine', radio: 'le canapé', quarantaine: 'le couloir' }, group: '', shotDelay: E.SHOT_DELAYS.includes(Number(shotDelay)) ? Number(shotDelay) : E.DEFAULT_SHOT_DELAY },
      }
      E.startGame(g, t, rng)
      g.demo = true
      await db.ref(`games/${code}`).set(clean({ state: g, pub: publicView(g), priv: privateViews(g) }))
      return { code }
    },
    async adminDemoView({ code }, uid, claims) {
      needAdmin(claims)
      const cur = await read(`games/${code}`)
      if (!cur?.state?.demo) fail('err.noGame', {}, 404)
      const g = cur.state
      return { pub: cur.pub, priv: cur.priv || {}, secret: { roles: g.roles || {}, subs: g.subs || {}, vaccine: g.vaccine || {}, guard: g.guard || {}, pendingShots: g.pendingShots || {}, antibody: g.antibody || null, infection: g.infection || {}, pending: g.pending || {}, used: g.used || {} } }
    },
    async adminDemo({ code, as, sub, op, kind, target, bet, targets, text, yes }, uid, claims) {
      needAdmin(claims)
      await mutate(code, (g) => {
        if (!g.demo) fail('err.notInGame', {}, 403)
        if (sub === 'host') return doHost(g, op)
        return doAct(g, String(as || ''), { kind, target, bet, targets, text, yes })
      })
      return {}
    },

    async adminGames(_, uid, claims) {
      needAdmin(claims)
      const all = (await read('games')) || {}
      const list = Object.entries(all).map(([code, x]) => {
        const p = x.pub || {}
        return { code, demo: !!x.state?.demo, status: p.status, createdAt: p.createdAt || 0, round: p.round || null, players: Object.values(p.players || {}).map((q) => q.name) }
      })
      return { games: list }
    },
    async adminDeleteGames({ codes }, uid, claims) {
      needAdmin(claims)
      for (const c of (Array.isArray(codes) ? codes : []).slice(0, 200)) await db.ref(`games/${String(c).replace(/[^A-Z]/g, '')}`).remove()
      return {}
    },
  }

  // Point d'entrée HTTP (format Netlify Functions)
  return async function handleHttp(event) {
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
    if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: JSON.stringify({ error: { key: 'err.generic' } }) }
    try {
      let body = {}
      try { body = JSON.parse(event.body || '{}') } catch { fail('err.generic') }
      const fn = actions[body.action]
      if (!fn) fail('err.generic', {}, 404)
      let uid = null, claims = {}
      const authz = event.headers?.authorization || event.headers?.Authorization || ''
      if (authz.startsWith('Bearer ')) {
        try { const d = await ctx.auth.verifyIdToken(authz.slice(7)); uid = d.uid; claims = d } catch { fail('err.needLogin', {}, 401) }
      }
      if (body.code) body.code = String(body.code).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4)
      const data = await fn(body, uid, claims)
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true, ...(data || {}) }) }
    } catch (e) {
      const key = e.key && e.key !== 'silent' ? e.key : 'err.generic'
      if (!e.key) console.error(e)
      return { statusCode: e.status || 400, headers, body: JSON.stringify({ error: { key, params: e.params || {} } }) }
    }
  }
}
