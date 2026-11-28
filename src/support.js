// ============================================================
//  Demandes à l'admin (côté joueur) — tout passe par le serveur.
//  Le joueur garde un identifiant + une clé secrète de sa demande
//  sur son appareil ; personne d'autre ne peut lire sa discussion.
// ============================================================
import { api } from './firebase'

const KEY = 'pz_ticket'
export function myTicket() { try { return JSON.parse(localStorage.getItem(KEY)) || null } catch { return null } }
export function forgetTicket() { try { localStorage.removeItem(KEY) } catch { /* rien */ } }

export async function openTicket({ name, discord, text, type }) {
  const r = await api('ticketOpen', { name, discord, text, type })
  try { localStorage.setItem(KEY, JSON.stringify({ id: r.id, key: r.key })) } catch { /* rien */ }
  return r
}
export const getTicket = (tk) => api('ticketGet', tk)
export const peekTicket = (tk) => api('ticketPeek', tk)
export const sendTicket = (tk, text) => api('ticketSend', { ...tk, text })
