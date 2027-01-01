// Tests serveur : points comptés une seule fois (même en parallèle ou après une erreur),
// limite de requêtes, création du code admin protégée, anciens codes retirés de accounts/.
import { makeApi } from '../netlify/lib/core.mjs'
let root = {}
let failOnce = null
const parts = (p) => String(p).split('/').filter(Boolean)
const getAt = (p) => { let x = root; for (const k of parts(p)) { if (x == null) return null; x = x[k] } return x ?? null }
const setAt = (p, v) => { const ks = parts(p); let x = root; for (const k of ks.slice(0, -1)) { x[k] = x[k] && typeof x[k] === 'object' ? x[k] : {}; x = x[k] } if (v == null) delete x[ks.at(-1)]; else x[ks.at(-1)] = JSON.parse(JSON.stringify(v)) }
const snap = (v) => ({ exists: () => v != null, val: () => v })
const tick = () => new Promise((r) => setTimeout(r, Math.random() * 3))
const db = { ref: (p) => ({
  get: async () => { await tick(); return snap(getAt(p)) },
  set: async (v) => { await tick(); setAt(p, v) },
  update: async (o) => { await tick(); for (const [k, v] of Object.entries(o)) setAt(`${p}/${k}`, v) },
  remove: async () => { await tick(); setAt(p, null) },
  transaction: async (fn) => {
    if (failOnce && p.startsWith(failOnce)) { failOnce = null; throw new Error('panne simulée') }
    for (;;) { // vraie transaction : on rejoue si la valeur a changé pendant le calcul
      const before = JSON.stringify(getAt(p)); await tick()
      const cur = JSON.parse(before); const out = fn(cur)
      await tick()
      if (JSON.stringify(getAt(p)) !== before) continue
      if (out === undefined) return { committed: false, snapshot: snap(getAt(p)) }
      setAt(p, out); return { committed: true, snapshot: snap(getAt(p)) }
    }
  },
}) }
const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
const auth = { createCustomToken: async (uid, c = {}) => enc({ uid, ...c }), verifyIdToken: async (t) => JSON.parse(Buffer.from(t, 'base64url').toString()) }
let clock = 1e12
const h = makeApi({ db, auth, now: () => clock, adminSetupKey: 'cle-secrete' })
const call = async (action, body = {}, token = null, ip = null) => {
  const r = await h({ httpMethod: 'POST', body: JSON.stringify({ action, ...body }), headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), ...(ip ? { 'x-nf-client-connection-ip': ip } : {}) } })
  return JSON.parse(r.body)
}
const bad = []
const ok = (cond, msg) => { if (!cond) bad.push(msg) }

// Comptes + partie avec groupe
const toks = []
for (let i = 0; i < 6; i++) { const r = await call('register', { name: 'Joueur' + i, pin: '1234', pin2: '1234' }); toks.push(r.token) }
ok(toks.every(Boolean), 'création des comptes')
const { code } = await call('create', {}, toks[0])
for (const t of toks.slice(1)) await call('join', { code }, t)
await call('settings', { code, patch: { group: 'Les amis' } }, toks[0])
ok((await call('start', { code }, toks[0])).ok, 'lancement')
// panne simulée pendant l'écriture du groupe, puis fin de partie
failOnce = 'groups/'
const stop = await call('host', { code, op: 'stop' }, toks[0])
ok(!getAt(`games/${code}/state/scored`), 'partie pas marquée comptée après la panne')
// plusieurs appels en parallèle pour finir le comptage
await Promise.all([call('tick', { code }), call('tick', { code }), call('tick', { code }), call('host', { code, op: 'pause' }, toks[0])])
ok(getAt(`games/${code}/state/scored`) === true, 'partie marquée comptée')
const games = Object.values(getAt('accounts')).map((a) => a.stats?.games || 0)
ok(games.every((n) => n === 1), 'chaque compte compté une seule fois : ' + games.join(','))
const grp = getAt('groups/les-amis')
ok(grp && Object.values(grp.players).every((p) => p.games === 1), 'groupe compté une seule fois')

// Limite de requêtes : 60 invités par heure et par adresse IP
let blocked = 0
for (let i = 0; i < 65; i++) { const r = await call('guest', { name: 'Inv' + i }, null, '1.2.3.4'); if (r.error?.key === 'err.tooMany') blocked++ }
ok(blocked === 5, 'limite invités par IP (' + blocked + ' bloqués)')
ok((await call('guest', { name: 'Autre' }, null, '5.6.7.8')).ok, 'autre IP pas bloquée')

// Création du code admin : refusée sans la clé d'installation
ok((await call('adminLogin', { secret: 'abcdef', secret2: 'abcdef', create: true })).error?.key === 'adm.setupKey', 'admin sans clé refusé')
ok((await call('adminLogin', { secret: 'abcdef', secret2: 'abcdef', create: true, setupKey: 'cle-secrete' })).ok, 'admin avec clé accepté')

// Ancien format de code : retiré de accounts/ (public) au premier appel, et la connexion marche toujours
const crypto = await import('node:crypto')
setAt('accounts/ancien', { name: 'Ancien', pinHash: crypto.createHash('sha256').update('patientzero:ancien:4321').digest('hex'), stats: { points: 0, games: 0, wins: 0 } })
const h2 = makeApi({ db, auth, now: () => clock })
const r = await h2({ httpMethod: 'POST', body: JSON.stringify({ action: 'login', name: 'Ancien', pin: '4321' }), headers: {} })
ok(!getAt('accounts/ancien/pinHash'), 'ancien code retiré de accounts/')
ok(JSON.parse(r.body).ok, 'connexion avec ancien code : ' + r.body.slice(0, 80))

console.log(bad.length ? ['PROBLÈMES', ...bad] : 'SERVEUR OK (points, limites, admin, anciens codes)')
if (bad.length) process.exitCode = 1
