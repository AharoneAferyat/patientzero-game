// ============================================================
//  Connexion à Firebase côté navigateur
//  Le navigateur ne fait que LIRE : la vue publique d'une partie et
//  la vue privée du joueur connecté. Toutes les actions passent par
//  le serveur (/.netlify/functions/api).
// ============================================================
import { initializeApp } from 'firebase/app'
import { getDatabase, ref, onValue } from 'firebase/database'
import { getAuth, initializeAuth, inMemoryPersistence, signInWithCustomToken, signOut, onAuthStateChanged } from 'firebase/auth'
import { useEffect, useState, useRef, useMemo } from 'react'
import { firebaseConfig } from './firebaseConfig'
import { GameError } from './engine'

export const configOk = !!firebaseConfig.apiKey && !String(firebaseConfig.apiKey).startsWith('COLLE') && !!firebaseConfig.databaseURL
const app = configOk ? initializeApp(firebaseConfig) : null
export const db = app ? getDatabase(app) : null
// Démo admin : chaque faux joueur s'ouvre dans un cadre avec sa propre session, gardée en mémoire
// (elle ne touche ni au compte du navigateur ni à la session admin)
const qs = (() => { try { return new URLSearchParams(window.location.search) } catch { return new URLSearchParams() } })()
const demoToken = qs.get('demoAs')
export const demoFrame = demoToken ? { name: qs.get('demoName') || '' } : null
export const auth = app ? (demoToken ? initializeAuth(app, { persistence: inMemoryPersistence }) : getAuth(app)) : null
const demoReady = demoToken && auth ? signInWithCustomToken(auth, demoToken).catch(() => null) : null
// Session admin séparée (pour ne pas déconnecter le joueur du même navigateur)
const adminApp = configOk ? initializeApp(firebaseConfig, 'admin') : null
export const adminDb = adminApp ? getDatabase(adminApp) : null
export const adminAuth = adminApp ? getAuth(adminApp) : null

// ---------- Heure du serveur (même minuteur pour tout le monde) ----------
let offset = 0
if (db) onValue(ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0 })
export const serverNow = () => Date.now() + offset

export function useNow(intervalMs = 250) {
  const [now, setNow] = useState(serverNow())
  useEffect(() => { const t = setInterval(() => setNow(serverNow()), intervalMs); return () => clearInterval(t) }, [intervalMs])
  return now
}

// ---------- Lecture en temps réel ----------
export function useValue(path, database = db) {
  const [state, setState] = useState({ loading: true, value: null })
  useEffect(() => {
    if (!database || !path) { setState({ loading: false, value: null }); return }
    setState({ loading: true, value: null })
    return onValue(ref(database, path), (s) => setState({ loading: false, value: s.val() }), () => setState({ loading: false, value: null }))
  }, [path, database])
  return state
}

// ---------- Appel au serveur ----------
export async function api(action, body = {}, { asAdmin = false } = {}) {
  const a = asAdmin ? adminAuth : auth
  const headers = { 'Content-Type': 'application/json' }
  if (a?.currentUser) headers.Authorization = `Bearer ${await a.currentUser.getIdToken()}`
  let res
  try { res = await fetch('/.netlify/functions/api', { method: 'POST', headers, body: JSON.stringify({ action, ...body }) }) } catch { throw new GameError('err.network') }
  let data = null
  try { data = await res.json() } catch { throw new GameError('err.server') }
  if (data?.error) throw new GameError(data.error.key, data.error.params)
  return data
}

// ---------- Compte joueur ----------
const ls = {
  get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { if (demoFrame) return; try { localStorage.setItem(k, v) } catch { /* rien */ } },
  del: (k) => { try { localStorage.removeItem(k) } catch { /* rien */ } },
}
export const slugify = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)

// Renvoie { account } si OK, { needCreate: true } si le compte n'existe pas
export async function login(name, pin, newPin, newPin2) {
  const r = await api('login', newPin == null ? { name, pin } : { name, pin, newPin, newPin2 })
  if (r.needCreate) return { needCreate: true }
  if (r.changePin) return { changePin: true }
  await signInWithCustomToken(auth, r.token)
  ls.set('pz_account', JSON.stringify(r.account))
  return { account: r.account }
}
export async function createAccount(name, pin, pin2) {
  const r = await api('register', { name, pin, pin2 })
  await signInWithCustomToken(auth, r.token)
  ls.set('pz_account', JSON.stringify(r.account))
  return { account: r.account }
}
export async function guestLogin(name) {
  const r = await api('guest', { name })
  await signInWithCustomToken(auth, r.token)
  ls.set('pz_account', JSON.stringify(r.account))
  return { account: r.account }
}
// Reconnexion d'un invité grâce au QR code de l'hôte (pendant la partie)
export async function reconnectLogin(code, token) {
  const r = await api('reconnect', { code, token })
  await signInWithCustomToken(auth, r.token)
  ls.set('pz_account', JSON.stringify(r.account))
  return { account: r.account }
}
export async function upgradeGuest(name, pin, pin2, beforeSignIn) {
  const r = await api('upgradeGuest', { name, pin, pin2 })
  ls.set('pz_account', JSON.stringify(r.account))
  if (beforeSignIn) beforeSignIn(r)
  await signInWithCustomToken(auth, r.token)
  return r
}
export async function logout() { ls.del('pz_account'); if (auth) await signOut(auth) }

// Session : compte connecté (null tant que Firebase n'a pas répondu → ready=false)
export function useSession() {
  const [state, setState] = useState({ ready: !auth, account: null })
  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (user) => {
      if (demoFrame && !user && demoReady) return // attend la connexion du faux joueur
      if (!user || user.uid === 'admin') { setState({ ready: true, account: null }); return }
      let name = demoFrame?.name || null
      if (!demoFrame) { try { const a = JSON.parse(ls.get('pz_account')); if (a?.id === user.uid) name = a.name } catch { /* rien */ } }
      setState({ ready: true, account: { id: user.uid, name: name || user.uid, guest: user.uid.startsWith('guest-') } })
    })
  }, [])
  return [state, (account) => { if (account) ls.set('pz_account', JSON.stringify(account)); setState({ ready: true, account }) }]
}

// ---------- Vue d'une partie (publique + privée) assemblée pour l'affichage ----------
export function composeGame(pub, priv, uid) {
  if (!pub) return null
  const g = { ...pub }
  const P = priv || {}
  g.roles = { ...(pub.deadRoles || {}), ...(pub.result?.roles || {}) }
  if (P.role && uid) { g.roles[uid] = P.role; (P.allies || []).forEach((a) => { g.roles[a] = P.allyRoles?.[a] || P.role }) }
  g.allies = uid ? { [uid]: P.allies || [] } : {}
  g.contact = uid ? { [uid]: P.contact || null } : {}
  g.subs = { ...(pub.deadSubs || {}), ...(pub.result?.subs || {}) }
  if (P.sub && uid) g.subs[uid] = P.sub
  ;(P.twins || []).forEach((tw) => { g.roles[tw] = 'civil'; g.subs[tw] = 'jumeau' })
  g.antibody = pub.result?.antibody || null
  const u = P.used || {}
  g.missions = uid ? { [uid]: P.missions || {} } : {}
  g.notes = uid ? { [uid]: P.notes || {} } : {}
  g.used = uid ? {
    bullet: { [uid]: u.bullet }, antidote: { [uid]: u.antidote }, test: { [uid]: u.test },
    shotRound: { [uid]: u.shotRound }, journalRound: { [uid]: u.journalRound }, virus: u.virus,
    vaccine: { [uid]: u.vaccine }, witness: { [uid]: u.witness }, minor: { [uid]: u.minor }, luck: { [uid]: u.luck },
    claim: { [uid]: u.claim }, scramble: { [uid]: u.scramble }, follow: { [uid]: u.follow },
  } : {}
  // v2 : mes votes en cours et mon dernier pouvoir utilisé (délai entre deux actions)
  g.spect = P.spect || null
  g.mine = uid ? { lastActAt: P.lastActAt || null, suspect: P.suspect || null, ghostVote: P.ghostVote || null, quarVote: P.quarVote || null } : {}
  g.guard = uid && u.guardRound != null ? { [uid]: { round: u.guardRound, target: u.guardTarget } } : {}
  g.virusVote = P.virusVote || null
  g.pending = { virus: P.pendingVirus || null, antidote: uid ? { [uid]: P.pendingAntidote || null } : {}, research: P.research || null }
  g.bets = P.bet && uid ? { [uid]: P.bet } : {}
  g.missionUses = uid ? { [uid]: P.missionUses || {} } : {}
  return g
}
export function useGame(code, uid) {
  const pub = useValue(code ? `games/${code}/pub` : null)
  const priv = useValue(code && uid ? `games/${code}/priv/${uid}` : null)
  const game = useMemo(() => composeGame(pub.value, priv.value, uid), [pub.value, priv.value, uid])
  return { loading: pub.loading, game }
}

// ---------- Fin de manche / de temps mort automatique quand le minuteur arrive à 0 ----------
// poll : l'hôte et l'écran public relancent aussi le serveur toutes les 5 s (notifications décalées)
export function useAutoResolve(code, game, now, { poll = false } = {}) {
  const tried = useRef({})
  const lastPoll = useRef(0)
  useEffect(() => {
    if (!game || game.status !== 'playing' || String(code || '').startsWith('local')) return // tutoriel : pas de serveur
    // le prochain événement à résoudre : un tir qui arrive à l'impact, la fin de la manche ou du temps mort
    const due = []
    for (const at of game.pendingShots || []) if (now >= at + 250) due.push(`s${at}`)
    if (game.pausedRemaining == null) {
      if (game.phase === 'break') { if (game.breakEndsAt && now >= game.breakEndsAt + 300) due.push(`b${game.round}`) }
      else if (now >= game.roundEndsAt + 300) due.push(`r${game.round}`)
    }
    if (poll && game.settings?.notifDelay !== false && now - lastPoll.current > 5000) { lastPoll.current = now; due.push(`p${Math.floor(now / 5000)}`) }
    const k = due.find((x) => !tried.current[x])
    if (!k) return
    tried.current[k] = true
    const delay = Math.random() * 600 // évite que tous les téléphones demandent en même temps
    setTimeout(() => { api('tick', { code }).catch(() => {}).finally(() => { setTimeout(() => { delete tried.current[k] }, 2500) }) }, delay)
  }, [now, game, code])
}
