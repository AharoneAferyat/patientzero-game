import { useState } from 'react'
import { ROLES, byNumber, sortedEntries, MODE_INFO } from './engine'

const FTYPE = { death: 'Mort', info: 'Info', secret: 'Secret', action: 'Action', end: 'Fin' }

export function fmtTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function Timer({ game, now, big = false }) {
  const paused = game.pausedRemaining != null
  const left = paused ? game.pausedRemaining : game.roundEndsAt - now
  const urgent = !paused && left < 30000
  return (
    <div className={`timer ${big ? 'big' : ''} ${urgent ? 'urgent' : ''} ${paused ? 'paused' : ''}`}>
      <span className="timer-round">Round {game.round}</span>
      <span className="timer-value">{paused ? 'PAUSE ' : ''}{fmtTime(left)}</span>
    </div>
  )
}

export function Circle({ game, me, size = 320 }) {
  const ids = byNumber(game)
  const n = ids.length || 1
  const R = size / 2 - 34
  const c = size / 2
  return (
    <svg className="circle" viewBox={`0 0 ${size} ${size}`} width="100%" style={{ maxWidth: size }}>
      <circle cx={c} cy={c} r={R} className="ring" />
      {ids.map((id, i) => {
        const p = game.players[id]
        const a = (i / n) * Math.PI * 2 - Math.PI / 2
        const x = c + R * Math.cos(a), y = c + R * Math.sin(a)
        const dead = !p.alive
        const role = dead ? ROLES[game.roles?.[id]] : null
        return (
          <g key={id} className={`node ${dead ? 'dead' : ''} ${id === me ? 'me' : ''}`}>
            <circle cx={x} cy={y} r={17} />
            <text x={x} y={y + 5} textAnchor="middle" className="num">{p.number}</text>
            <text x={x} y={y + 31} textAnchor="middle" className="nm">{p.name.slice(0, 10)}</text>
            {dead && role && <text x={x} y={y - 22} textAnchor="middle" className="rl">{role.label}</text>}
          </g>
        )
      })}
    </svg>
  )
}

export function Feed({ game, limit = 50, title = 'Annonces' }) {
  // groupé par round : round le plus récent en haut, ordre chronologique à l'intérieur
  const all = sortedEntries(game.feed).slice(-limit)
  const groups = []
  for (const f of all) { const last = groups[groups.length - 1]; if (f.type === 'round' || f.type === 'end' || !last) groups.push([f]); else last.push(f) }
  const items = groups.reverse().flat()
  return (
    <div className="panel">
      <h3>{title}</h3>
      {items.length === 0 && <p className="muted">Rien pour l'instant.</p>}
      <ul className="feed">
        {items.map((f, i) => <li key={i} className={`f-${f.type}`}>{f.type !== 'round' && <span className="ftype">{FTYPE[f.type] || 'Info'}</span>}{f.text}</li>)}
      </ul>
    </div>
  )
}

export function Notes({ game, pid }) {
  const items = sortedEntries(game.notes?.[pid]).reverse()
  return (
    <div className="panel secret">
      <h3>Mes infos secrètes</h3>
      {items.length === 0 && <p className="muted">Tes résultats d'actions apparaîtront ici. Personne d'autre ne les voit.</p>}
      <ul className="feed">
        {items.map((f, i) => <li key={i} className={`f-${f.type}`}><span className="ftype">R{f.round}</span>{f.text}</li>)}
      </ul>
    </div>
  )
}

export function ConfirmButton({ children, onConfirm, className = '', confirmText = 'Confirmer ?' }) {
  const [armed, setArmed] = useState(false)
  return (
    <button className={`${className} ${armed ? 'danger' : ''}`} onClick={() => { if (armed) { setArmed(false); onConfirm() } else { setArmed(true); setTimeout(() => setArmed(false), 3000) } }}>
      {armed ? confirmText : children}
    </button>
  )
}

export function Rules({ onClose }) {
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose}>Fermer</button>
        <h2>Règles de Patient Zéro</h2>
        <p>Jeu à rôles cachés inspiré du 1er match de <i>The Devil's Plan</i>. On discute à l'oral, le site gère les actions secrètes. <b>Pas de vote</b> : on meurt seulement par balle ou par le virus.</p>
        <h3>Déroulement</h3>
        <ul>
          <li>Chacun reçoit un <b>numéro</b> (public) et un <b>rôle</b> (secret). Les joueurs sont placés en cercle par numéro.</li>
          <li>La partie se joue en <b>rounds</b> chronométrés. Les tirs et les enquêtes ont un effet immédiat. Le virus, l'antidote et la recherche s'appliquent à la fin du round.</li>
          <li>Au début de chaque round : avancement du remède, morts du virus, nombre d'infectés.</li>
          <li>Un mort voit son rôle révélé (mais jamais s'il avait l'anticorps) et <b>doit se taire</b>.</li>
          <li>Chaque joueur peut faire <b>un seul test</b> dans la partie pour savoir s'il est infecté.</li>
        </ul>
        <h3>Le virus</h3>
        <ul>
          <li>À la fin de chaque round, un infecté contamine ses voisins vivants (numéro juste avant et juste après, les morts sont sautés, le dernier et le n°1 sont voisins).</li>
          <li>Un infecté meurt à la fin du round qui suit son infection.</li>
          <li>Un joueur qui reçoit l'antidote est guéri et <b>bloque la propagation</b> ce round-là.</li>
          <li>Le porteur d'anticorps (un civil, qui ne le sait pas) guérit tout seul.</li>
        </ul>
        <h3>Rôles</h3>
        <ul>
          {Object.entries(ROLES).map(([k, r]) => <li key={k}><b style={{ color: r.color }}>{r.label}</b> — {r.pouvoir} <i>Objectif : {r.objectif}</i></li>)}
        </ul>
        <h3>Missions (selon la durée des rounds)</h3>
        <ul>{Object.entries(MODE_INFO).map(([k, m]) => <li key={k}><b>{m.label}</b> : {m.desc}</li>)}</ul>
        <p className="muted">En mode Long/Moyen, chaque pouvoir demande un geste réel tiré au sort (visible par les autres !). Tu fais le geste, puis tu valides sur ton téléphone. Ça marche à la confiance.</p>
        <h3>Points (classement)</h3>
        <ul>
          <li>Camp gagnant : +1 (morts compris). Enquêteur qui a tué tous les terroristes : +1. Fanatique mort avant la fin du round 3 : +1.</li>
          <li>Option survivant : +1 si vivant à la fin. Option paris des morts : +1 par bon pari (camp gagnant, terroristes, anticorps).</li>
        </ul>
      </div>
    </div>
  )
}
