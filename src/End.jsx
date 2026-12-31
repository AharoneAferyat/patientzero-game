import { db, api, slugify, useValue } from './firebase'
import { ROLES, byNumber } from './engine'
import { useI18n } from './i18n'
import { Timeline } from './Live'
import { go, UpgradeGuest } from './App'

// Les points sont enregistrés par le serveur à la fin de la partie.

export default function End({ code, game, pid, publicView = false }) {
  const { t, roleName, campName } = useI18n()
  const res = game.result || {}
  const isHost = game.hostId === pid

  const ids = byNumber(game).sort((a, b) => (res.points?.[b] || 0) - (res.points?.[a] || 0) || game.players[a].number - game.players[b].number)
  const winColor = res.winner === 'terroristes' ? 'var(--accent)' : res.winner === 'civils' ? 'var(--text)' : 'var(--muted)'
  const detail = (id) => (res.details?.[id] || []).map((k) => t(k)).join(' · ')
  return (
    <div className="page">
      <div className={`panel winner w-${res.winner}`} style={{ '--wc': winColor }}>
        <div className="kicker">{t('end.round', { n: res.round })}</div>
        <div className="win-title">{res.winner === 'egalite' ? t('end.draw') : t('end.win', { c: campName(res.winner) })}</div>
        <p>{t(res.reason || '')}</p>
        {ids.some((id) => ROLES[game.roles[id]]?.camp === 'neutre') && (
          <div className="end-neutrals">
            <div className="kicker">{t('end.neutrals')}</div>
            {ids.filter((id) => ROLES[game.roles[id]]?.camp === 'neutre').map((id) => {
              const ok = (res.details?.[id] || []).some((k) => k === 'pt.enq' || k === 'pt.fan')
              return <div key={id} className={`end-neutral ${ok ? 'ok' : ''}`}><span>{roleName(game.roles[id])} · {game.players[id].name}</span><b>{ok ? t('end.goalOk') : t('end.goalKo')}</b></div>
            })}
          </div>
        )}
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
                  <td>{p.name}{p.guest ? <span className="tag">{t('acc.guestTag')}</span> : null}</td>
                  <td style={{ color: ROLES[role]?.color }}><span className="swatch" style={{ background: ROLES[role]?.color }} />{roleName(role, game.subs?.[id])}{id === game.antibody ? <span className="tag">{t('end.antibody')}</span> : null}</td>
                  <td>{p.alive ? t('end.alive') : t('end.deadAt', { n: p.deathRound, c: t(`cause.${p.deathCause}`) })}</td>
                  <td title={detail(id)}><b>{res.points?.[id] || 0}</b></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="muted">{t('end.hint')}</p>
        {!publicView && res.details?.[pid]?.length > 0 && <p>{t('end.yourPts', { d: detail(pid) })}</p>}
        {!publicView && game.players[pid]?.guest && <p className="muted small">{t('end.guestNote2')}</p>}
      </div>
      {!publicView && game.players[pid]?.guest && <UpgradeGuest name={game.players[pid].name} />}
      {game.settings?.group && <Leaderboard group={game.settings.group} highlight={game.players[pid]?.accountId} />}
      <Leaderboard global highlight={game.players[pid]?.accountId} limit={10} />
      <Timeline game={game} live={false} />
      {!publicView && (
        <div className="row wrap">
          {isHost && <button className="primary red" onClick={() => api('host', { code, op: 'reset' }).catch(() => {})}>{t('btn.replay')}</button>}
          <button className="ghost" onClick={() => go(null)}>{t('btn.home')}</button>
        </div>
      )}
    </div>
  )
}

import { Leaderboard } from './Leaderboard'
export { Leaderboard }
