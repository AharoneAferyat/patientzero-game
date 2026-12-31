import { useEffect, useRef, useState } from 'react'
import { useGame, useNow, useAutoResolve } from './firebase'
import { ROLES, activeDistribution, ROLE_ORDER, activeSpots, missionsOn, opt } from './engine'
import { useI18n } from './i18n'
import { Circle, QR, setCurrentGame } from './ui'
import { BigAnnouncer, ShotBanner } from './Fx'
import { PhaseBar, RecapCard, CircleLegend, logOf, TimeLabel, phaseLeft } from './Live'
import { Brand, go } from './App'
import End from './End'

export default function PublicScreen({ code }) {
  const { t, roleName, setGameBoth } = useI18n()
  const { loading, game } = useGame(code, null)
  useEffect(() => { setGameBoth(!!game?.settings?.bilingual); return () => setGameBoth(false) }, [game?.settings?.bilingual]) // eslint-disable-line
  const now = useNow()
  useAutoResolve(code, game, now, { poll: true })
  useEffect(() => { setCurrentGame(game || null) }, [game])
  useEffect(() => () => setCurrentGame(null), [])
  const [sound, setSound] = useState(false)
  useAlarm(game, now, sound && !!game && opt(game, 'vibrate'))
  if (loading) return <div className="center-box"><p className="muted">{t('loading')}</p></div>
  if (!game) return <div className="center-box"><p>{t('nf.text', { code })}</p></div>
  const joinUrl = `${window.location.origin}${window.location.pathname}?g=${code}`
  // Barre du haut de l'écran public : retour à la partie (même onglet) + son
  const bar = (
    <div className="public-bar">
      <button type="button" className="ghost" onClick={() => go(code)}>← {t('pub.back')}</button>
      {game.status === 'playing' && opt(game, 'vibrate') && <button type="button" className={`ghost ${sound ? 'on' : ''}`} aria-pressed={sound} onClick={() => setSound(!sound)}>{sound ? t('pub.soundOn') : t('pub.soundOff')}</button>}
    </div>
  )

  if (game.status === 'lobby') {
    const { dist } = activeDistribution(game)
    return (
      <div className="public public-lobby">
        {bar}
        <Brand />
        <div className="public-join">
          <QR text={joinUrl} size={260} />
          <div>
            <p className="kicker">{t('pub.join')}</p>
            <div className="big-code huge"><span className="hash">#</span>{code}</div>
            <p className="muted">{joinUrl.replace(/^https?:\/\//, '')}</p>
            <ol className="steps3"><li>{t('pub.step1')}</li><li>{t('pub.step2')}</li><li>{t('pub.step3')}</li></ol>
          </div>
        </div>
        <div className="public-players">{Object.values(game.players || {}).map((p, i) => <span key={i} className="chip">{p.name}</span>)}</div>
        {game.settings?.playlist && (
          <div className="public-playlist">
            <QR text={game.settings.playlist} size={110} />
            <div><p className="kicker">{t('pub.playlist')}</p><p>{t('pub.playlist.d')}</p></div>
          </div>
        )}
        {activeSpots(game.settings).length > 0 && missionsOn(game.settings) && (
          <div className="public-players">{activeSpots(game.settings).map((k) => <span key={k} className="chip"><b>{t(`spotN.${k}`)}</b> = {game.settings.spots[k]}</span>)}</div>
        )}
        <div className="public-players">{ROLE_ORDER.filter((r) => dist[r] > 0).map((r) => <span key={r} className="chip"><span className="swatch" style={{ background: ROLES[r].color }} />{dist[r]} {roleName(r)}</span>)}</div>
      </div>
    )
  }
  if (game.status === 'ended') return <div className="public public-end">{bar}<BigAnnouncer game={game} now={now} /><End code={code} game={game} pid={null} publicView /></div>
  const all = Object.values(game.players || {})
  const alive = all.filter((p) => p.alive).length
  const brk = game.phase === 'break'
  const prev = game.recaps?.[game.round - 1]
  return (
    <div className={`public public-live ${brk ? 'is-break' : ''}`}>
      {bar}
      <BigAnnouncer game={game} now={now} />
      <PhaseBar game={game} now={now} big />
      <ShotBanner game={game} now={now} />
      <div className="public-stats">
        <span><b>{alive}</b> {t('pub.alive')}</span>
        <span className="sep">·</span>
        <span className={all.length - alive ? 'red' : ''}><b>{all.length - alive}</b> {t('pub.dead')}</span>
        {game.cure && <><span className="sep">·</span><span>{t('pub.cure', { n: game.cure.impossible ? '✕' : `${game.cure.streak || 0}/2` })}</span></>}
      </div>
      <div className="public-grid">
        <div className="panel public-circle"><Circle game={game} size={600} big /><CircleLegend game={game} /></div>
        <div className="public-side">
          {brk ? <div className="panel"><RecapCard game={game} r={game.round} /></div> : (
            <div className="panel">
              <h3>{t('pub.nowRound', { n: game.round })}</h3>
              <ul className="timeline">
                {logOf(game, game.round).filter((e) => e.t != null || e.m != null).slice(-10).map((e, i) => <li key={i} className={`tl-${e.k.split('.')[1]}`}><TimeLabel e={e} /><span><Msg e={e} game={game} /></span></li>)}
                {!logOf(game, game.round).length && <li className="muted">{t('tl.empty')}</li>}
              </ul>
              {prev && <RecapCard game={game} r={game.round - 1} compact />}
            </div>
          )}
        </div>
      </div>
      {!brk && phaseLeft(game, now) < 60000 && game.pausedRemaining == null && <div className="public-last-min">{t('pub.lastMin')}</div>}
    </div>
  )
}
function Msg({ e, game }) { const { msg } = useI18n(); return msg(e, game) }

// Alarme de fin de manche (écran public) : bip à 1 min, tic-tac les 5 dernières secondes
function useAlarm(game, now, on) {
  const ctx = useRef(null)
  const done = useRef({})
  useEffect(() => {
    if (!on || !game || game.status !== 'playing' || game.phase === 'break' || game.pausedRemaining != null) return
    const left = game.roundEndsAt - now
    const beep = (f = 880, d = 0.15, v = 0.25) => {
      try {
        ctx.current = ctx.current || new (window.AudioContext || window.webkitAudioContext)()
        const c = ctx.current, o = c.createOscillator(), gn = c.createGain()
        o.frequency.value = f; gn.gain.value = v; o.connect(gn); gn.connect(c.destination)
        o.start(); gn.gain.exponentialRampToValueAtTime(0.001, c.currentTime + d); o.stop(c.currentTime + d)
      } catch { /* rien */ }
    }
    const k1 = `m${game.round}`
    if (left <= 60000 && left > 55000 && !done.current[k1]) { done.current[k1] = true; beep(660, 0.25); setTimeout(() => beep(880, 0.35), 300) }
    const s = Math.ceil(left / 1000)
    const k2 = `t${game.round}-${s}`
    if (s >= 1 && s <= 5 && !done.current[k2]) { done.current[k2] = true; beep(s === 1 ? 1200 : 1000, 0.08, 0.2) }
  }, [now, on]) // eslint-disable-line
}
