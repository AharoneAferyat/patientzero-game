import { initializeApp } from 'firebase/app'
import { getDatabase, ref, onValue, runTransaction, set, get, update } from 'firebase/database'
import { useEffect, useState, useRef } from 'react'
import { firebaseConfig } from './firebaseConfig'

export const configOk = !!firebaseConfig.apiKey && !String(firebaseConfig.apiKey).startsWith('COLLE') && !!firebaseConfig.databaseURL
const app = configOk ? initializeApp(firebaseConfig) : null
export const db = app ? getDatabase(app) : null

export const gameRef = (code) => ref(db, `games/${code}`)
export const groupRef = (slug) => ref(db, `groups/${slug}`)
export { ref, set, get, update, onValue, runTransaction }

// ---------- Heure du serveur (pour que tout le monde ait le même minuteur) ----------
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
    if (!db || !path) return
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

// ---------- Identité locale du joueur ----------
export function getPid(code) { try { return localStorage.getItem(`vg_pid_${code}`) } catch { return null } }
export function setPid(code, pid) { try { localStorage.setItem(`vg_pid_${code}`, pid) } catch { /* rien */ } }
export function clearPid(code) { try { localStorage.removeItem(`vg_pid_${code}`) } catch { /* rien */ } }
export function getLastName() { try { return localStorage.getItem('vg_name') || '' } catch { return '' } }
export function setLastName(n) { try { localStorage.setItem('vg_name', n) } catch { /* rien */ } }
export const newId = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6)
export const slugify = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)

// ---------- Résolution automatique du round quand le minuteur arrive à 0 ----------
import { resolveRound } from './engine'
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
