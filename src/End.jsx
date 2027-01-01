import { db, api, slugify, useValue } from './firebase'
import { ROLES, byNumber } from './engine'
import { useI18n } from './i18n'
import { Timeline, VirusReplay } from './Live'
import { Circle, Modal } from './ui'
import { useState } from 'react'
import { go, UpgradeGuest } from './App'

// Les points sont enregistrés par le serveur à la fin de la partie.

export default function End({ code, game, pid, publicView = false, local = false }) {
  const { t, roleName, campName, msg } = useI18n()
  const res = game.result || {}
  const isHost = game.hostId === pid

  const ids = byNumber(game).sort((a, b) => (res.points?.[b] || 0) - (res.points?.[a] || 0) || game.players[a].number - game.players[b].number)
  const winColor = res.winner === 'terroristes' ? 'var(--accent)' : res.winner === 'civils' ? 'var(--text)' : 'var(--muted)'
  const detail = (id) => (res.details?.[id] || []).map((k) => t(k)).join(' · ')
  // Grande annonce du résultat : en popup, une fois (puis accessible par le bouton)
  const winKey = `pz_win_${code}_${game.createdAt}_${res.at}`
  const [showWin, setShowWin] = useState(() => { if (publicView || local) return false; try { if (sessionStorage.getItem(winKey) === '1') return false; sessionStorage.setItem(winKey, '1') } catch { /* rien */ } return true })
  return (
    <div className="page">
      <div className={`panel winner-bar w-${res.winner}`} style={{ '--wc': winColor }}>
        <div className="wb-text">
          <span className="kicker">{t('end.round', { n: res.round })}</span>
          <b className="wb-title">{res.winner === 'egalite' ? t('end.draw') : t('end.win', { c: campName(res.winner) })}</b>
          {res.how?.k && res.how.k !== 'how.other' ? <span className="wb-how">{msg(res.how, game)}</span> : <span className="wb-how">{t(res.reason || '')}</span>}
        </div>
        <button type="button" onClick={() => setShowWin(true)}>{t('end.seeResult')}</button>
      </div>
      {showWin && (
        <Modal onClose={() => setShowWin(false)}>
          <div className={`win-pop w-${res.winner}`} style={{ '--wc': winColor }}>
            <div className="kicker">{t('end.round', { n: res.round })}</div>
            <div className="win-title">{res.winner === 'egalite' ? t('end.draw') : t('end.win', { c: campName(res.winner) })}</div>
            <p>{t(res.reason || '')}</p>
            {res.how?.k && res.how.k !== 'how.other' && <p className="win-how">{msg(res.how, game)}</p>}
          </div>
          {pid && game.players[pid] && (
            <div className="win-me">
              <span className="muted small">{t('end.you')}</span>
              <b style={{ color: ROLES[game.roles[pid]]?.color }}>{roleName(game.roles[pid], game.subs?.[pid])}</b>
              <span>{res.winner === 'egalite' ? t('end.youDraw') : (ROLES[game.roles[pid]]?.camp === res.winner) ? t('end.youWon') : ROLES[game.roles[pid]]?.camp === 'neutre' ? t('end.youSolo') : t('end.youLost')}</span>
              <span className="win-pts">{t('end.yourTotal', { n: res.points?.[pid] || 0 })}{(res.details?.[pid] || []).length ? ` · ${detail(pid)}` : ''}</span>
            </div>
          )}
          {ids.some((id) => ROLES[game.roles[id]]?.camp === 'neutre') && (
            <div className="end-neutrals">
              <div className="kicker">{t('end.neutrals')}</div>
              {ids.filter((id) => ROLES[game.roles[id]]?.camp === 'neutre').map((id) => {
                const ok = (res.details?.[id] || []).some((k) => k === 'pt.enq' || k === 'pt.fan')
                return <div key={id} className={`end-neutral ${ok ? 'ok' : ''}`}><span>{roleName(game.roles[id])} · {game.players[id].name}</span><b>{ok ? t('end.goalOk') : t('end.goalKo')}</b></div>
              })}
            </div>
          )}
          <button type="button" className="primary modal-ok" onClick={() => setShowWin(false)}>{t('end.seeDetails')}</button>
        </Modal>
      )}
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
                  <td><b>{res.points?.[id] || 0}</b>{(res.details?.[id] || []).length > 0 && <div className="pts-detail">{(res.details[id]).map((k) => <span key={k}>{t(`${k}.short`)}</span>)}</div>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="muted small">{t('end.ptsLegend')}</p>
        {!publicView && res.details?.[pid]?.length > 0 && <p>{t('end.yourPts', { d: detail(pid) })}</p>}
        {!publicView && game.players[pid]?.guest && <p className="muted small">{t('end.guestNote2')}</p>}
      </div>
      {!publicView && !local && game.players[pid]?.guest && <UpgradeGuest name={game.players[pid].name} />}
      <EndStats game={game} />
      <VirusReplay game={game} Circle={Circle} />
      {!local && game.settings?.group && <Leaderboard group={game.settings.group} highlight={game.players[pid]?.accountId} />}
      {!local && <Leaderboard global highlight={game.players[pid]?.accountId} limit={10} />}
      <Timeline game={game} live={false} />
      {!publicView && !local && (
        <div className="row wrap">
          {isHost && <button className="primary red" onClick={() => api('host', { code, op: 'reset' }).catch(() => {})}>{t('btn.replay')}</button>}
          <button className="ghost" onClick={() => go(null)}>{t('btn.home')}</button>
        </div>
      )}
    </div>
  )
}

// Quelques chiffres de la partie
function EndStats({ game }) {
  const { t, playerLabel } = useI18n()
  const P = game.players
  const ids = Object.keys(P)
  const alive = ids.filter((id) => P[id].alive)
  const dead = ids.filter((id) => !P[id].alive).sort((a, b) => (P[b].deathRound || 0) - (P[a].deathRound || 0) || (P[b].deathAt || 0) - (P[a].deathAt || 0))
  const shots = ids.filter((id) => !P[id].alive && P[id].deathCause === 'balle' && P[id].killedBy)
  const virus = ids.filter((id) => !P[id].alive && P[id].deathCause === 'virus').length
  const killers = {}
  shots.forEach((id) => { killers[P[id].killedBy] = (killers[P[id].killedBy] || 0) + 1 })
  const topKiller = Object.entries(killers).sort((a, b) => b[1] - a[1])[0]
  return (
    <div className="panel end-stats">
      <h3>{t('st.title')}</h3>
      <div className="recap-tiles">
        <div className="rtile"><span>{t('st.survivors')}</span><b>{alive.length} / {ids.length}</b></div>
        <div className="rtile"><span>{t('st.byShot')}</span><b>{shots.length}</b></div>
        <div className="rtile"><span>{t('st.byVirus')}</span><b>{virus}</b></div>
        {topKiller && <div className="rtile"><span>{t('st.topKiller')}</span><b>{playerLabel(game, topKiller[0])}</b><small>{t('st.kills', { n: topKiller[1] })}</small></div>}
        {dead.length > 1 && alive.length > 0 && <div className="rtile"><span>{t('st.lastDead')}</span><b>{playerLabel(game, dead[0])}</b><small>{t('st.atRound', { n: P[dead[0]].deathRound })}</small></div>}
      </div>
      {shots.length > 0 && (
        <>
          <div className="field-label">{t('st.shots')}</div>
          <ul className="timeline">{shots.sort((a, b) => (P[a].deathAt || 0) - (P[b].deathAt || 0)).map((id) => <li key={id} className="tl-death"><span className="tl-time">{t('g.rShort', { n: P[id].deathRound })}</span><span>{t('st.shotLine', { by: playerLabel(game, P[id].killedBy), target: playerLabel(game, id) })}</span></li>)}</ul>
        </>
      )}
    </div>
  )
}

import { Leaderboard } from './Leaderboard'
export { Leaderboard }
