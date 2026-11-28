import { useEffect } from 'react'
import { db, mutateGame, runTransaction, groupRef, accountRef, slugify, useValue } from './firebase'
import { ROLES, byNumber, resetToLobby } from './engine'
import { useI18n } from './i18n'
import { Feed } from './ui'
import { go } from './App'

// Enregistre les points : sur chaque compte (classement général) + dans le groupe (si nommé)
async function writeScores(code, game) {
  let claimed = false
  await mutateGame(code, (g) => { if (g.scored) return undefined; claimed = true; g.scored = true; return g })
  if (!claimed) return
  const res = game.result || {}
  const entries = Object.entries(game.players).map(([id, p]) => ({
    key: p.accountId || slugify(p.name) || id, accountId: p.accountId, name: p.name,
    pts: res.points?.[id] || 0, win: res.winner === ROLES[game.roles[id]]?.camp ? 1 : 0,
  }))
  for (const e of entries) {
    if (!e.accountId) continue
    await runTransaction(accountRef(e.accountId), (acc) => {
      if (!acc) return acc
      acc.stats = acc.stats || { points: 0, games: 0, wins: 0 }
      acc.stats.points = (acc.stats.points || 0) + e.pts
      acc.stats.games = (acc.stats.games || 0) + 1
      acc.stats.wins = (acc.stats.wins || 0) + e.win
      return acc
    }).catch(() => {})
  }
  const slug = slugify(game.settings?.group)
  if (!slug) return
  await runTransaction(groupRef(slug), (grp) => {
    grp = grp || {}
    grp.name = game.settings.group
    grp.players = grp.players || {}
    for (const e of entries) {
      const x = grp.players[e.key] || { name: e.name, points: 0, games: 0, wins: 0 }
      x.name = e.name; x.points += e.pts; x.games += 1; x.wins += e.win
      grp.players[e.key] = x
    }
    grp.updatedAt = res.at || 0
    return grp
  })
}

export default function End({ code, game, pid, publicView = false }) {
  const { t, roleName, campName } = useI18n()
  const res = game.result || {}
  const isHost = game.hostId === pid
  useEffect(() => { if (isHost && !game.scored) writeScores(code, game).catch(() => {}) }, [isHost, game.scored]) // eslint-disable-line

  const ids = byNumber(game).sort((a, b) => (res.points?.[b] || 0) - (res.points?.[a] || 0) || game.players[a].number - game.players[b].number)
  const winColor = res.winner === 'terroristes' ? 'var(--accent)' : res.winner === 'civils' ? 'var(--text)' : 'var(--muted)'
  const detail = (id) => (res.details?.[id] || []).map((k) => t(k)).join(' · ')
  return (
    <div className="page">
      <div className={`panel winner w-${res.winner}`} style={{ '--wc': winColor }}>
        <div className="kicker">{t('end.round', { n: res.round })}</div>
        <div className="win-title">{res.winner === 'egalite' ? t('end.draw') : t('end.win', { c: campName(res.winner) })}</div>
        <p>{t(res.reason || '')}</p>
      </div>
      <div className="panel">
        <h3>{t('end.roles')}</h3>
        <table className="results">
          <thead><tr><th>{t('end.colN')}</th><th>{t('end.colPlayer')}</th><th>{t('end.colRole')}</th><th>{t('end.colState')}</th><th>{t('end.colPts')}</th></tr></thead>
          <tbody>
            {ids.map((id) => {
              const p = game.players[id]; const role = game.roles[id]
              return (
                <tr key={id} className={id === pid ? 'me' : ''}>
                  <td>{p.number}</td>
                  <td>{p.name}</td>
                  <td><span className="swatch" style={{ background: ROLES[role]?.color }} />{roleName(role)}{id === game.antibody ? <span className="tag">{t('end.antibody')}</span> : null}</td>
                  <td>{p.alive ? t('end.alive') : t('end.deadAt', { n: p.deathRound, c: t(`cause.${p.deathCause}`) })}</td>
                  <td title={detail(id)}><b>{res.points?.[id] || 0}</b></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="muted">{t('end.hint')}</p>
        {!publicView && res.details?.[pid]?.length > 0 && <p>{t('end.yourPts', { d: detail(pid) })}</p>}
      </div>
      {game.settings?.group && <Leaderboard group={game.settings.group} highlight={game.players[pid]?.accountId} />}
      <Leaderboard global highlight={game.players[pid]?.accountId} limit={10} />
      <Feed game={game} titleKey="g.history" limit={200} />
      {!publicView && (
        <div className="row wrap">
          {isHost && <button className="primary red" onClick={() => mutateGame(code, (g) => resetToLobby(g))}>{t('btn.replay')}</button>}
          <button className="ghost" onClick={() => go(null)}>{t('btn.home')}</button>
        </div>
      )}
    </div>
  )
}

export function Leaderboard({ group, global = false, highlight = null, limit = 20 }) {
  const { t } = useI18n()
  const slug = slugify(group)
  const { value } = useValue(db ? (global ? 'accounts' : slug ? `groups/${slug}` : null) : null)
  const rows = global
    ? Object.entries(value || {}).map(([id, a]) => ({ id, name: a.name, ...(a.stats || {}) })).filter((e) => (e.games || 0) > 0)
    : Object.entries(value?.players || {}).map(([id, e]) => ({ id, ...e }))
  const list = rows.sort((a, b) => (b.points || 0) - (a.points || 0) || (b.wins || 0) - (a.wins || 0)).slice(0, limit)
  return (
    <div className="panel">
      <h3>{global ? t('lb.global') : t('lb.title', { g: group })}</h3>
      {list.length === 0 ? <p className="muted">{t('lb.empty')}</p> : (
        <table className="results">
          <thead><tr><th>#</th><th>{t('end.colPlayer')}</th><th>{t('lb.pts')}</th><th>{t('lb.wins')}</th><th>{t('lb.games')}</th></tr></thead>
          <tbody>{list.map((e, i) => <tr key={e.id} className={e.id === highlight ? 'me' : ''}><td>{i + 1}</td><td>{e.name}</td><td><b>{e.points || 0}</b></td><td>{e.wins || 0}</td><td>{e.games || 0}</td></tr>)}</tbody>
        </table>
      )}
    </div>
  )
}
