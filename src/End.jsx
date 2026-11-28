import { useEffect } from 'react'
import { db, mutateGame, runTransaction, groupRef, slugify, useValue } from './firebase'
import { ROLES, CAMP_LABEL, byNumber, resetToLobby } from './engine'
import { Feed } from './ui'
import { go } from './App'

async function writeScores(code, game) {
  const slug = slugify(game.settings?.group)
  if (!slug) return
  let claimed = false
  await mutateGame(code, (g) => { if (g.scored) { claimed = false; return undefined } claimed = true; g.scored = true; return g })
  if (!claimed) return
  await runTransaction(groupRef(slug), (grp) => {
    grp = grp || {}
    grp.name = game.settings.group
    grp.players = grp.players || {}
    for (const id of Object.keys(game.players)) {
      const name = game.players[id].name
      const k = slugify(name) || id
      const e = grp.players[k] || { name, points: 0, games: 0, wins: 0 }
      e.name = name
      e.points += game.result?.points?.[id] || 0
      e.games += 1
      if (game.result?.winner === ROLES[game.roles[id]]?.camp) e.wins += 1
      grp.players[k] = e
    }
    grp.updatedAt = game.result?.at || 0
    return grp
  })
}

export default function End({ code, game, pid, publicView = false }) {
  const res = game.result || {}
  const isHost = game.hostId === pid
  useEffect(() => { if (isHost && !game.scored && game.settings?.group) writeScores(code, game).catch(() => {}) }, [isHost, game.scored]) // eslint-disable-line

  const ids = byNumber(game).sort((a, b) => (res.points?.[b] || 0) - (res.points?.[a] || 0) || game.players[a].number - game.players[b].number)
  const winColor = res.winner === 'terroristes' ? '#ff4d5e' : res.winner === 'civils' ? '#2ec4b6' : '#9aa0b5'
  return (
    <div className="page">
      <div className="panel winner" style={{ '--wc': winColor }}>
        <div className="win-title">{res.winner === 'egalite' ? 'ÉGALITÉ' : `VICTOIRE DES ${CAMP_LABEL[res.winner]?.toUpperCase()}`}</div>
        <p>{res.reason}</p>
        <p className="muted">Partie terminée au round {res.round}.</p>
      </div>
      <div className="panel">
        <h3>Tous les rôles</h3>
        <table className="results">
          <thead><tr><th>n°</th><th>Joueur</th><th>Rôle</th><th>État</th><th>Pts</th></tr></thead>
          <tbody>
            {ids.map((id) => {
              const p = game.players[id]; const R = ROLES[game.roles[id]]
              return (
                <tr key={id} className={id === pid ? 'me' : ''}>
                  <td>{p.number}</td>
                  <td>{p.name}</td>
                  <td style={{ color: R?.color }}>{R?.emoji} {R?.label}{id === game.antibody ? ' 🧬' : ''}</td>
                  <td>{p.alive ? '✅ vivant' : `☠️ R${p.deathRound} (${p.deathCause})`}</td>
                  <td title={(res.details?.[id] || []).join('\n')}><b>{res.points?.[id] || 0}</b></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="muted">🧬 = porteur d'anticorps. Appuie longtemps / survole les points pour le détail.</p>
        {!publicView && res.details?.[pid]?.length > 0 && <p>Tes points : {res.details[pid].join(' · ')}</p>}
      </div>
      {game.settings?.group && <Leaderboard group={game.settings.group} />}
      <Feed game={game} title="Historique" limit={200} />
      {!publicView && (
        <div className="row wrap">
          {isHost && <button className="primary" onClick={() => mutateGame(code, (g) => resetToLobby(g))}>🔁 Rejouer avec les mêmes joueurs</button>}
          <button className="ghost" onClick={() => go(null)}>🏠 Accueil</button>
        </div>
      )}
    </div>
  )
}

export function Leaderboard({ group }) {
  const slug = slugify(group)
  const { value } = useValue(db && slug ? `groups/${slug}` : null)
  const list = Object.values(value?.players || {}).sort((a, b) => b.points - a.points || b.wins - a.wins)
  return (
    <div className="panel">
      <h3>🏆 Classement — {group}</h3>
      {list.length === 0 ? <p className="muted">Pas encore de points enregistrés.</p> : (
        <table className="results">
          <thead><tr><th>#</th><th>Joueur</th><th>Points</th><th>Victoires</th><th>Parties</th></tr></thead>
          <tbody>{list.map((e, i) => <tr key={e.name}><td>{i + 1}</td><td>{e.name}</td><td><b>{e.points}</b></td><td>{e.wins}</td><td>{e.games}</td></tr>)}</tbody>
        </table>
      )}
    </div>
  )
}
