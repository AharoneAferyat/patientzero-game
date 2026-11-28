import { useEffect, useState } from 'react'
import { configOk, db, gameRef, get, set, mutateGame, getPid, setPid, newId, getLastName, setLastName, useValue, serverNow } from './firebase'
import { Rules } from './ui'
import Lobby from './Lobby'
import Game from './Game'
import PublicScreen from './Public'
import End from './End'

function readUrl() {
  const p = new URLSearchParams(window.location.search)
  return { code: (p.get('g') || '').toUpperCase() || null, screen: p.get('ecran') === '1' }
}
export function go(code, screen = false) {
  const url = code ? `?g=${code}${screen ? '&ecran=1' : ''}` : window.location.pathname
  window.history.pushState({}, '', url)
  window.dispatchEvent(new Event('popstate'))
}

export default function App() {
  const [loc, setLoc] = useState(readUrl())
  const [rules, setRules] = useState(false)
  useEffect(() => { const f = () => setLoc(readUrl()); window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f) }, [])

  if (!configOk) return <SetupNeeded />
  return (
    <div className="app">
      <button className="rules-btn" onClick={() => setRules(true)}>Règles</button>
      {rules && <Rules onClose={() => setRules(false)} />}
      {!loc.code ? <Home /> : loc.screen ? <PublicScreen code={loc.code} /> : <GameRouter code={loc.code} />}
    </div>
  )
}

function SetupNeeded() {
  return (
    <div className="app"><div className="center-box">
      <div className="brand"><span className="kicker">Jeu à rôles cachés</span><h1 className="logo">Patient Zéro</h1></div>
      <div className="panel">
        <h3>Firebase pas encore configuré</h3>
        <p>Ouvre le fichier <code>src/firebaseConfig.js</code> et colle la configuration de ton projet Firebase (voir le fichier <code>LISEZMOI.md</code>).</p>
      </div>
    </div></div>
  )
}

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
async function createGame(name) {
  let code
  for (let i = 0; i < 10; i++) {
    code = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('')
    const s = await get(gameRef(code))
    if (!s.exists()) break
  }
  const pid = newId()
  const now = serverNow()
  await set(gameRef(code), {
    code, hostId: pid, createdAt: now, status: 'lobby',
    settings: { roundMinutes: 10, decoys: true, survivalBonus: false, deadBets: true, locations: ['la fenêtre', 'le canapé', 'la porte', 'la table'], group: '' },
    players: { [pid]: { name, joinedAt: now } },
  })
  setPid(code, pid)
  return code
}

async function joinGame(code, name) {
  const s = await get(gameRef(code))
  if (!s.exists()) throw new Error('Aucune partie avec ce code.')
  const existing = getPid(code)
  const pid = existing && s.val().players?.[existing] ? existing : newId()
  await mutateGame(code, (g) => {
    g.players = g.players || {}
    if (g.players[pid]) return g
    if (g.status !== 'lobby') throw new Error('La partie a déjà commencé.')
    if (Object.values(g.players).some((p) => p.name.trim().toLowerCase() === name.trim().toLowerCase())) throw new Error('Ce prénom est déjà pris dans cette partie.')
    g.players[pid] = { name, joinedAt: serverNow() }
    return g
  })
  setPid(code, pid)
}

function Home({ presetCode = '' }) {
  const [name, setName] = useState(getLastName())
  const [code, setCode] = useState(presetCode)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const clean = name.trim().slice(0, 16)

  const run = async (fn) => {
    if (!clean) { setError('Entre ton prénom.'); return }
    setBusy(true); setError(null); setLastName(clean)
    try { await fn() } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  return (
    <div className="center-box">
      <div className="brand"><span className="kicker">Jeu à rôles cachés</span><h1 className="logo">Patient Zéro</h1></div>
      <p className="tagline">Terroristes, virus et anticorps. Qui est vraiment de ton côté ?</p>
      <div className="panel">
        <label>Ton prénom</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex : Aharone" maxLength={16} />
      </div>
      <div className="panel">
        <h3>Rejoindre une partie</h3>
        <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4))} placeholder="CODE" className="code-input" />
        <button disabled={busy || code.length !== 4} onClick={() => run(async () => { await joinGame(code, clean); go(code) })}>Rejoindre</button>
      </div>
      {!presetCode && (
        <div className="panel">
          <h3>Ou créer une partie</h3>
          <button className="primary" disabled={busy} onClick={() => run(async () => { const c = await createGame(clean); go(c) })}>Créer une partie</button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  )
}

function GameRouter({ code }) {
  const { loading, value: game } = useValue(db ? `games/${code}` : null)
  const pid = getPid(code)
  if (loading) return <div className="center-box"><p className="muted">Chargement…</p></div>
  if (!game) return (
    <div className="center-box"><div className="panel"><h3>Partie introuvable</h3><p>Le code <b>{code}</b> n'existe pas.</p><button onClick={() => go(null)}>Retour</button></div></div>
  )
  if (!pid || !game.players?.[pid]) {
    if (game.status !== 'lobby') return (
      <div className="center-box"><div className="panel"><h3>Partie en cours</h3><p>Tu ne fais pas partie de cette partie.</p>
        <button onClick={() => go(code, true)}>Regarder l'écran public</button> <button onClick={() => go(null)}>Retour</button></div></div>
    )
    return <Home presetCode={code} />
  }
  if (game.status === 'lobby') return <Lobby code={code} game={game} pid={pid} />
  if (game.status === 'playing') return <Game code={code} game={game} pid={pid} />
  return <End code={code} game={game} pid={pid} />
}
