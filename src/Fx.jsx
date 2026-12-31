// ============================================================
//  Effets visuels : mort sur le téléphone, bandeau « coup de feu »,
//  annonces plein écran sur l'écran public (façon écran géant).
// ============================================================
import { useEffect, useRef, useState } from 'react'
import { ROLES } from './engine'
import { useI18n } from './i18n'

const secs = (ms) => Math.max(0, Math.ceil(ms / 1000))

// ---------- Bandeau « coup de feu » avec compte à rebours (téléphones) ----------
export function ShotBanner({ game, now }) {
  const { t } = useI18n()
  const next = (game.pendingShots || []).filter((at) => at > now - 400).sort()[0]
  if (!next) return null
  return (
    <div className="shot-banner">
      <span className="shot-dot" />
      <b>{t('big.shot')}</b>
      <span className="shot-count">{t('big.impactN', { n: secs(next - now) })}</span>
    </div>
  )
}

// ---------- Animation de mort sur le téléphone du joueur ----------
export function DeathOverlay({ game, pid, storageKey, contained = false }) {
  const { t, roleName } = useI18n()
  const me = game.players[pid]
  const [open, setOpen] = useState(false)
  const [canClose, setCanClose] = useState(false)
  useEffect(() => {
    if (!me || me.alive !== false) return
    let seen = false
    try { seen = localStorage.getItem(storageKey) === '1' } catch { /* rien */ }
    if (seen) return
    setOpen(true)
    const tm = setTimeout(() => setCanClose(true), 2600)
    return () => clearTimeout(tm)
  }, [me?.alive]) // eslint-disable-line
  if (!open) return null
  const close = () => { try { localStorage.setItem(storageKey, '1') } catch { /* rien */ } setOpen(false) }
  const shot = me.deathCause === 'balle'
  const role = game.roles?.[pid]
  return (
    <div className={`fx-death ${shot ? 'shot' : 'virus'} ${contained ? 'contained' : ''}`} onClick={() => canClose && close()}>
      <div className="fx-bg" />
      {shot ? (
        <svg className="fx-crosshair" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="70" /><circle cx="100" cy="100" r="6" />
          <path d="M100 10V60M100 140V190M10 100H60M140 100H190" />
        </svg>
      ) : (
        <div className="fx-spores">{Array.from({ length: 14 }, (_, i) => <span key={i} style={{ '--i': i }} />)}</div>
      )}
      {shot && <div className="fx-cracks"><span /><span /><span /></div>}
      <div className="fx-content">
        <div className="fx-kicker">{t('g.round', { n: me.deathRound || game.round })}</div>
        <div className="fx-title">{t('fx.dead')}</div>
        <div className="fx-cause">{shot ? t('fx.byShot') : t('fx.byVirus')}</div>
        <div className="fx-role" style={{ '--rc': ROLES[role]?.color || '#fff' }}>
          <span>{t('fx.youWere')}</span>
          <b>{roleName(role, game.subs?.[pid])}</b>
        </div>
        <p className="fx-sub">{t('dead.text')}</p>
        {canClose && <button className="primary" onClick={close}>{t('fx.continue')}</button>}
      </div>
    </div>
  )
}

// ---------- Annonces plein écran (écran public) ----------
const DURATION = { round: 5500, death: 6500, anon: 6500, special: 6500, recap: 3500, end: 10000, noVictim: 3500 }

export function BigAnnouncer({ game, now }) {
  const { t, msg, roleName, campName } = useI18n()
  const seen = useRef(null)
  const [queue, setQueue] = useState([])
  const [current, setCurrent] = useState(null)

  // Repère les nouvelles annonces (on ne rejoue pas l'historique à l'ouverture)
  useEffect(() => {
    const entries = Object.entries(game.feed || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1))
    if (seen.current === null) { seen.current = new Set(entries.map(([k]) => k)); return }
    const fresh = entries.filter(([k]) => !seen.current.has(k))
    if (!fresh.length) return
    fresh.forEach(([k]) => seen.current.add(k))
    const items = []
    for (const [k, f] of fresh) {
      if (f.type === 'round') {
        const info = entries.filter(([, x]) => x.round === f.round && x.type === 'info' && x.k !== 'f.start').map(([, x]) => x)
        items.push({ k, kind: 'round', f, info })
      } else if (f.type === 'death') items.push({ k, kind: 'death', f })
      else if (f.k === 'f.claim' || f.k === 'f.lastWords' || f.k === 'f.event' || f.k === 'f.quarantine') items.push({ k, kind: 'special', f })
      else if (f.type === 'recap') items.push({ k, kind: 'recap', f })
      else if (f.type === 'anon') items.push({ k, kind: 'anon', f })
      else if (f.type === 'end') items.push({ k, kind: 'end', f })
      else if (f.k === 'f.shotFired') items.push({ k, kind: 'shot', f })
      else if (f.k === 'f.shotNoVictim') items.push({ k, kind: 'noVictim', f })
    }
    if (items.length) setQueue((q) => [...q, ...items])
  }, [game.feed])

  // Affiche les annonces une par une
  useEffect(() => {
    if (current || !queue.length) return
    const [head, ...rest] = queue
    setQueue(rest); setCurrent({ ...head, startedAt: Date.now() })
  }, [queue, current])
  useEffect(() => {
    if (!current) return
    let ms = DURATION[current.kind] || 5000
    if (current.kind === 'shot') ms = Math.max(1500, (current.f.p?.resolveAt || 0) - now + 600)
    const tm = setTimeout(() => setCurrent(null), ms)
    return () => clearTimeout(tm)
  }, [current]) // eslint-disable-line

  if (!current) return null
  const f = current.f
  const p = f.p || {}
  const player = p.target ? game.players?.[p.target] : null
  return (
    <div className={`bigscreen big-${current.kind}`} onClick={() => setCurrent(null)}>
      <div className="big-hazard" />
      {current.kind === 'round' && (
        <div className="big-inner">
          <div className="big-kicker">{t('app.kicker')}</div>
          <div className="big-title">{t('g.round', { n: p.n })}</div>
          <ul className="big-lines">{current.info.map((x, i) => <li key={i} style={{ animationDelay: `${0.6 + i * 0.5}s` }}>{msg(x, game)}</li>)}</ul>
        </div>
      )}
      {current.kind === 'recap' && (
        <div className="big-inner">
          <div className="big-kicker">{t('ph.break')}</div>
          <div className="big-title">{t('rc.end', { n: p.n })}</div>
        </div>
      )}
      {current.kind === 'special' && (
        <div className="big-inner">
          <div className="big-kicker">{f.k === 'f.claim' ? t('ann.claim') : f.k === 'f.lastWords' ? t('ann.last', { name: player?.name || '?', n: player?.number ?? '?' }) : f.k === 'f.quarantine' ? t('ann.quar') : t('ann.event')}</div>
          <div className="big-quote">{f.k === 'f.lastWords' ? `« ${p.text} »` : f.k === 'f.event' ? t(`ev.${p.ev}`) : msg(f, game)}</div>
          {f.k === 'f.event' && <div className="big-sub">{msg({ k: `ev.${p.ev}.d`, p }, game)}</div>}
        </div>
      )}
      {current.kind === 'shot' && (
        <div className="big-inner">
          <svg className="big-crosshair" viewBox="0 0 200 200"><circle cx="100" cy="100" r="70" /><circle cx="100" cy="100" r="5" /><path d="M100 10V60M100 140V190M10 100H60M140 100H190" /></svg>
          <div className="big-title">{t('big.shot')}</div>
          <div className="big-count">{secs((p.resolveAt || 0) - now)}</div>
        </div>
      )}
      {current.kind === 'noVictim' && (
        <div className="big-inner"><div className="big-title small">{t('big.noVictim')}</div></div>
      )}
      {current.kind === 'death' && player && (
        <div className="big-inner">
          <div className="big-kicker">{f.k === 'f.shot' ? t('big.killed') : t('big.virusDeath')}</div>
          <div className="big-number">{String(player.number).padStart(2, '0')}</div>
          <div className="big-name">{player.name}</div>
          <div className="big-role" style={{ '--rc': ROLES[p.role]?.color || '#fff' }}><span>{roleName(p.role, p.sub)}</span></div>
        </div>
      )}
      {current.kind === 'anon' && (
        <div className="big-inner">
          <div className="big-kicker">{t('big.anon')}</div>
          <div className="big-quote">« {p.text} »</div>
        </div>
      )}
      {current.kind === 'end' && (
        <div className="big-inner">
          <div className="big-kicker">{t(p.reason || '')}</div>
          <div className="big-title">{p.winner === 'egalite' ? t('end.draw') : t('end.win', { c: campName(p.winner) })}</div>
        </div>
      )}
    </div>
  )
}
