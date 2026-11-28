// Point d'entrée du serveur sur Netlify : /.netlify/functions/api
// Nécessite la variable d'environnement FIREBASE_SERVICE_ACCOUNT (clé privée Firebase, au format JSON)
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getDatabase } from 'firebase-admin/database'
import { getAuth } from 'firebase-admin/auth'
import { makeApi } from '../lib/core.mjs'

const DATABASE_URL = process.env.FIREBASE_DATABASE_URL || 'https://patientzero-game-default-rtdb.europe-west1.firebasedatabase.app'
let handle = null

function init() {
  if (handle) return handle
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT
  if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT manquant')
  const sa = JSON.parse(raw)
  const app = getApps()[0] || initializeApp({ credential: cert(sa), databaseURL: DATABASE_URL })
  const auth = getAuth(app)
  handle = makeApi({
    db: getDatabase(app),
    auth: { createCustomToken: (uid, claims) => auth.createCustomToken(uid, claims), verifyIdToken: (t) => auth.verifyIdToken(t) },
  })
  return handle
}

export const handler = async (event) => {
  try { return await init()(event) } catch (e) {
    console.error(e)
    return { statusCode: 500, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: { key: 'err.server' } }) }
  }
}
