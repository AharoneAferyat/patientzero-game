import { useState, useEffect } from 'react'
import { db, ref, update, set, mutateGame, serverNow, clearPid } from './firebase'
import { ROLES, ROLE_ORDER, activeDistribution, defaultDistribution, validateDistribution, distTotal, modeFor, MODE_INFO, startGame, RECOMMENDED_MIN, MIN_PLAYERS } from './engine'
import { go } from './App'

export default function Lobby({ code, game, pid }) {
  const isHost = game.hostId === pid
  const players = Object.entries(game.players || {}).sort((a, b) => (a[1].joinedAt || 0) - (b[1].joinedAt || 0))
  const n = players.length
  const s = game.settings || {}
  const { dist, custom } = activeDistribution(game)
  const mode = modeFor(Number(s.roundMinutes) || 10)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}${window.location.pathname}?g=${code}`
  const save = (patch) => update(ref(db, `games/${code}/settings`), patch)
  const distErr = validateDistribution(dist, n)

  const start = async () => {
    setError(null)
    try { await mutateGame(code, (g) => startGame(g, serverNow())) } catch (e) { setError(e.message) }
  }
  const kick = (id) => set(ref(db, `games/${code}/players/${id}`), null)
  const leave = async () => { await set(ref(db, `games/${code}/players/${pid}`), null); clearPid(code); go(null) }
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* rien */ } }

  return (
    <div className="page">
      <div className="panel code-panel">
        <span className="muted">Code de la partie</span>
        <div className="big-code">{code}</div>
        <div className="row">
          <button onClick={copy}>{copied ? '✅ Lien copié' : '🔗 Copier le lien'}</button>
          <button onClick={() => window.open(`?g=${code}&ecran=1`, '_blank')}>📺 Écran public</button>
        </div>
      </div>

      <div className="panel">
        <h3>Joueurs ({n})</h3>
        {n < RECOMMENDED_MIN && <p className="warn">⚠️ Minimum conseillé : {RECOMMENDED_MIN} joueurs.</p>}
        <ul className="players">
          {players.map(([id, p]) => (
            <li key={id}>
              {id === game.hostId ? '👑 ' : ''}{p.name}{id === pid ? ' (toi)' : ''}
              {isHost && id !== pid && <button className="tiny" onClick={() => kick(id)}>✕</button>}
            </li>
          ))}
        </ul>
        {!isHost && <button className="ghost" onClick={leave}>Quitter</button>}
      </div>

      <div className="panel">
        <h3>Rôles en jeu {custom ? '(personnalisés)' : '(auto)'}</h3>
        {isHost ? <DistEditor code={code} dist={dist} n={n} custom={custom} /> : (
          <ul className="dist">
            {ROLE_ORDER.filter((r) => dist[r] > 0).map((r) => <li key={r} style={{ color: ROLES[r].color }}>{ROLES[r].emoji} {dist[r]} × {ROLES[r].label}</li>)}
          </ul>
        )}
        {distErr && n >= MIN_PLAYERS && <p className="warn">{distErr}</p>}
      </div>

      <div className="panel">
        <h3>Réglages</h3>
        {isHost ? (
          <>
            <label>Durée d'un round : <b>{s.roundMinutes || 10} min</b> — mode <b>{MODE_INFO[mode].label}</b></label>
            <input type="range" min={3} max={30} step={1} value={s.roundMinutes || 10} onChange={(e) => save({ roundMinutes: Number(e.target.value) })} />
            <p className="muted">{MODE_INFO[mode].desc}</p>
            {mode !== 'court' && <Toggle label="Leurres (les civils et le fanatique ont aussi des fausses missions)" value={!!s.decoys} onChange={(v) => save({ decoys: v })} />}
            {mode === 'long' && <Locations code={code} locations={s.locations} />}
            <Toggle label="Bonus survivant (+1 point si vivant à la fin)" value={!!s.survivalBonus} onChange={(v) => save({ survivalBonus: v })} />
            <Toggle label="Paris des morts (les morts parient pour gagner des points)" value={!!s.deadBets} onChange={(v) => save({ deadBets: v })} />
            <GroupInput code={code} value={s.group || ''} />
          </>
        ) : (
          <ul className="dist">
            <li>⏱️ Rounds de {s.roundMinutes || 10} min (mode {MODE_INFO[mode].label})</li>
            {mode !== 'court' && <li>🎭 Leurres : {s.decoys ? 'oui' : 'non'}</li>}
            <li>❤️ Bonus survivant : {s.survivalBonus ? 'oui' : 'non'}</li>
            <li>🎲 Paris des morts : {s.deadBets ? 'oui' : 'non'}</li>
            {s.group && <li>🏆 Classement : {s.group}</li>}
          </ul>
        )}
      </div>

      {isHost ? (
        <>
          <button className="primary big" disabled={n < MIN_PLAYERS || !!distErr} onClick={start}>🎬 Lancer la partie</button>
          {error && <p className="error">{error}</p>}
        </>
      ) : <p className="muted center">En attente du lancement par l'hôte…</p>}
    </div>
  )
}

function Toggle({ label, value, onChange }) {
  return <label className="toggle"><input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} /> {label}</label>
}

function DistEditor({ code, dist, n, custom }) {
  const setDist = (d) => set(ref(db, `games/${code}/settings/customDist`), d)
  const change = (r, delta) => { const d = { ...defaultDistribution(n), ...dist }; d[r] = Math.max(0, (Number(d[r]) || 0) + delta); setDist(d) }
  return (
    <>
      <ul className="dist-edit">
        {ROLE_ORDER.map((r) => (
          <li key={r}>
            <span style={{ color: ROLES[r].color }}>{ROLES[r].emoji} {ROLES[r].label}</span>
            <span className="stepper">
              <button className="tiny" onClick={() => change(r, -1)}>−</button>
              <b>{dist[r] || 0}</b>
              <button className="tiny" onClick={() => change(r, 1)}>+</button>
            </span>
          </li>
        ))}
      </ul>
      <p className="muted">Total : {distTotal(dist)} / {n} joueurs</p>
      {custom && <button className="ghost" onClick={() => setDist(null)}>↺ Revenir à la répartition auto</button>}
    </>
  )
}

function Locations({ code, locations }) {
  const list = Array.isArray(locations) ? locations : Object.values(locations || {})
  const [local, setLocal] = useState(list.join('\n'))
  useEffect(() => { setLocal(list.join('\n')) }, [JSON.stringify(list)]) // eslint-disable-line
  const saveLocs = () => set(ref(db, `games/${code}/settings/locations`), local.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 8))
  return (
    <>
      <label>Lieux dans la pièce (un par ligne, ex : « la fenêtre »)</label>
      <textarea rows={4} value={local} onChange={(e) => setLocal(e.target.value)} onBlur={saveLocs} />
    </>
  )
}

function GroupInput({ code, value }) {
  const [v, setV] = useState(value)
  useEffect(() => setV(value), [value])
  return (
    <>
      <label>Nom du groupe pour le classement (facultatif)</label>
      <input value={v} maxLength={30} placeholder="Ex : Les potes du jeudi" onChange={(e) => setV(e.target.value)} onBlur={() => set(ref(db, `games/${code}/settings/group`), v.trim())} />
    </>
  )
}
