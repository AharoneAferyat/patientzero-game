import { initializeApp } from 'firebase/app'
import { getDatabase, ref, onValue, runTransaction, set, get, update } from 'firebase/database'
import { useEffect, useState, useRef } from 'react'
import { firebaseConfig } from './firebaseConfig'
import { resolveRound, GameError } from './engine'

export const configOk = !!firebaseConfig.apiKey && !String(firebaseConfig.apiKey).startsWith('COLLE') && !!firebaseConfig.databaseURL
const app = configOk ? initializeApp(firebaseConfig) : null
export const db = app ? getDatabase(app) : null

export const gameRef = (code) => ref(db, `games/${code}`)
export const groupRef = (slug) => ref(db, `groups/${slug}`)
export const accountRef = (id) => ref(db, `accounts/${id}`)
export { ref, set, get, update, onValue, runTransaction }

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
export function useValue(path) {
  const [state, setState] = useState({ loading: true, value: null })
  useEffect(() => {
    if (!db || !path) { setState({ loading: false, value: null }); return }
    setState({ loading: true, value: null })
    return onValue(ref(db, path), (s) => setState({ loading: false, value: s.val() }), () => setState({ loading: false, value: null }))
  }, [path])
  return state
}

// ---------- Modification sûre (transaction) ----------
export async function mutateGame(code, fn) {
  let error = null
  await runTransaction(gameRef(code), (g) => {
    error = null
    if (g === null) return g
    try { const out = fn(g); return out === undefined ? g : out } catch (e) { error = e; return undefined }
  })
  if (error) throw error
}

// ---------- Stockage local ----------
const ls = {
  get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch { /* rien */ } },
  del: (k) => { try { localStorage.removeItem(k) } catch { /* rien */ } },
}
export const getPid = (code) => ls.get(`pz_pid_${code}`)
export const setPid = (code, pid) => ls.set(`pz_pid_${code}`, pid)
export const clearPid = (code) => ls.del(`pz_pid_${code}`)
export const newId = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6)
export const slugify = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)

// ---------- Comptes (Nom Prénom + code PIN) ----------
export const cleanName = (s) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 40)
export const accountIdOf = (name) => slugify(cleanName(name).split(' ').sort().join(' ')) // « Aferyat Aharone » = « Aharone Aferyat »

async function hashPin(id, pin) {
  const data = new TextEncoder().encode(`patientzero:${id}:${pin}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
function checkInputs(name, pin) {
  const n = cleanName(name)
  if (n.length < 3 || !accountIdOf(n)) throw new GameError('err.nameShort')
  if (!/^\d{4}$/.test(pin)) throw new GameError('err.pinFormat')
  return n
}
// Renvoie { account } si OK, { needCreate: true } si le compte n'existe pas
export async function login(name, pin) {
  const n = checkInputs(name, pin)
  const id = accountIdOf(n)
  const s = await get(accountRef(id))
  if (!s.exists()) return { needCreate: true }
  const acc = s.val()
  if (acc.pinHash !== await hashPin(id, pin)) throw new GameError('err.badPin')
  const account = { id, name: acc.name }
  ls.set('pz_account', JSON.stringify(account))
  return { account }
}
export async function createAccount(name, pin, pin2) {
  const n = checkInputs(name, pin)
  if (pin !== pin2) throw new GameError('err.pinMismatch')
  const id = accountIdOf(n)
  const pinHash = await hashPin(id, pin)
  let exists = false
  await runTransaction(accountRef(id), (cur) => {
    if (cur) { exists = true; return undefined }
    return { name: n, pinHash, createdAt: serverNow(), stats: { points: 0, games: 0, wins: 0 } }
  })
  if (exists) throw new GameError('err.accExists')
  const account = { id, name: n }
  ls.set('pz_account', JSON.stringify(account))
  return { account }
}
export function getSession() { try { return JSON.parse(ls.get('pz_account')) || null } catch { return null } }
export function logout() { ls.del('pz_account') }

// ---------- Résolution automatique du round quand le minuteur arrive à 0 ----------
export function useAutoResolve(code, game, now) {
  const tried = useRef(null)
  useEffect(() => {
    if (!game || game.status !== 'playing' || game.pausedRemaining != null) return
    if (now >= game.roundEndsAt && tried.current !== game.round) {
      tried.current = game.round
      const delay = Math.random() * 600 // évite que tous les téléphones tentent en même temps
      setTimeout(() => {
        mutateGame(code, (g) => resolveRound(g, serverNow())).catch(() => { setTimeout(() => { tried.current = null }, 1500) })
      }, delay)
    }
  }, [now, game, code])
}
