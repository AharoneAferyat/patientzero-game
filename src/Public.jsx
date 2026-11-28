import { useEffect } from 'react'
import { useGame, useNow, useAutoResolve } from './firebase'
import { ROLES, activeDistribution, ROLE_ORDER, activeSpots, modeFor } from './engine'
import { useI18n } from './i18n'
import { Timer, Circle, Feed, QR } from './ui'
import { BigAnnouncer, ShotBanner } from './Fx'
import { Brand } from './App'
import End from './End'

export default function PublicScreen({ code }) {
  const { t, roleName, setGameBoth } = useI18n()
  const { loading, game } = useGame(code, null)
  useEffect(() => { setGameBoth(!!game?.settings?.bilingual); return () => setGameBoth(false) }, [game?.settings?.bilingual]) // eslint-disable-line
  const now = useNow()
  useAutoResolve(code, game, now)
  if (loading) return <div className="center-box"><p className="muted">{t('loading')}</p></div>
  if (!game) return <div className="center-box"><p>{t('nf.text', { code })}</p></div>
  const joinUrl = `${window.location.origin}${window.location.pathname}?g=${code}`

  if (game.status === 'lobby') {
    const { dist } = activeDistribution(game)
    return (
      <div className="public">
        <Brand />
        <div className="public-join">
          <QR text={joinUrl} size={260} />
          <div>
            <p className="kicker">{t('pub.join')}</p>
            <div className="big-code huge">{code}</div>
            <p className="muted">{joinUrl.replace(/^https?:\/\//, '')}</p>
          </div>
        </div>
        <div className="public-players">{Object.values(game.players || {}).map((p, i) => <span key={i} className="chip">{p.name}</span>)}</div>
        {activeSpots(game.settings).length > 0 && modeFor(Number(game.settings?.roundMinutes) || 10) === 'long' && (
          <div className="public-players">{activeSpots(game.settings).map((k) => <span key={k} className="chip"><b>{t(`spotN.${k}`)}</b> = {game.settings.spots[k]}</span>)}</div>
        )}
        <div className="public-players">{ROLE_ORDER.filter((r) => dist[r] > 0).map((r) => <span key={r} className="chip"><span className="swatch" style={{ background: ROLES[r].color }} />{dist[r]} {roleName(r)}</span>)}</div>
      </div>
    )
  }
  if (game.status === 'ended') return <><BigAnnouncer game={game} now={now} /><End code={code} game={game} pid={null} publicView /></>
  return (
    <div className="public">
      <BigAnnouncer game={game} now={now} />
      <Timer game={game} now={now} big />
      <ShotBanner game={game} now={now} />
      <div className="public-grid">
        <div className="panel"><Circle game={game} size={520} /></div>
        <Feed game={game} limit={14} />
      </div>
    </div>
  )
}
