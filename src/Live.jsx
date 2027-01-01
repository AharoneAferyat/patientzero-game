// ============================================================
//  Patient Zero v2 : ce qui rend la partie lisible en direct
//  - barre de phase (manche / temps mort / pause, verrou, délai)
//  - annonces en bandeau sur les téléphones (+ vibrations)
//  - récap de fin de manche et chronologie
//  - votes ouverts à tous (suspicion, quarantaine, fantômes)
// ============================================================
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ROLES, CURE_STEPS, byNumber, isAlive, roundSeconds, lockSeconds, cooldownSeconds, breakSeconds, opt, sortedEntries, neighborsOf, activeSpots } from './engine'
import { useI18n } from './i18n'
import { fmtTime, Modal } from './ui'

// Temps restant de la phase en cours (manche ou temps mort), en ms
export function phaseLeft(game, now) {
  if (game.pausedRemaining != null) return game.pausedRemaining
  return (game.phase === 'break' ? game.breakEndsAt : game.roundEndsAt) - now
}

// ---------- Verrou de début de manche / délai entre deux actions / quarantaine ----------
// Renvoie { key, s } si les pouvoirs sont bloqués pour ce joueur, sinon null
export function powerGate(game, pid, now) {
  if (game.status !== 'playing') return null
  if (game.pausedRemaining != null) return { key: 'gate.paused' }
  if (game.phase === 'break') return { key: 'gate.break' }
  const lock = lockSeconds(game.settings) * 1000
  const start = game.roundStartedAt || 0
  if (lock && now < start + lock) return { key: 'gate.lock', s: Math.ceil((start + lock - now) / 1000) }
  if (opt(game, 'quarantine') && game.quar?.who === pid && game.quar?.round === game.round) return { key: 'gate.quarantine' }
  const cd = cooldownSeconds(game.settings) * 1000
  const last = game.mine?.lastActAt || 0
  if (cd && now < last + cd) return { key: 'gate.cooldown', s: Math.ceil((last + cd - now) / 1000) }
  return null
}

// ---------- Barre de phase (en haut de l'écran de jeu) ----------
export function PhaseBar({ game, now, big = false }) {
  const { t } = useI18n()
  const paused = game.pausedRemaining != null
  const brk = game.phase === 'break'
  const left = phaseLeft(game, now)
  const total = brk ? breakSeconds(game.settings) * 1000 : (game.roundStartedAt ? game.roundEndsAt - game.roundStartedAt : roundSeconds(game.settings) * 1000)
  const pct = Math.max(0, Math.min(100, (left / Math.max(1, total)) * 100))
  const urgent = !paused && !brk && left < 30000
  const ev = game.events?.[game.round]
  return (
    <div className={`phasebar ${brk ? 'is-break' : ''} ${urgent ? 'urgent' : ''} ${paused ? 'paused' : ''} ${big ? 'big' : ''}`}>
      <div className="phase-row">
        <span className="phase-label">{brk ? t('ph.break') : t('g.round', { n: game.round })}</span>
        {ev && !brk && <span className="phase-ev">{t(`ev.${ev}.short`)}</span>}
        <span className="phase-time">{paused ? <small>{t('g.paused')}</small> : null}{fmtTime(left)}</span>
      </div>
      {brk && <div className="phase-sub">{t('ph.nextIn', { n: game.round + 1 })}</div>}
      <div className="timer-bar"><div style={{ width: `${pct}%` }} /></div>
    </div>
  )
}

// Bandeau « pouvoirs verrouillés / prochaine action dans… »
export function GateBanner({ gate }) {
  const { t } = useI18n()
  if (!gate) return null
  return <div className={`gate gate-${gate.key.split('.')[1]}`}><span className="gate-ico" aria-hidden="true" />{t(gate.key, { s: fmtTime((gate.s || 0) * 1000) })}</div>
}

// ---------- Vibrations (option de la partie) ----------
export function buzz(pattern) {
  try { if (navigator.vibrate) navigator.vibrate(pattern) } catch { /* rien */ }
}

// ---------- Annonces en bandeau sur les téléphones ----------
const BANNER_MS = 6000
export function PhoneAnnouncer({ game, pid }) {
  const { t, msg, roleName } = useI18n()
  const seenFeed = useRef(null)
  const seenNotes = useRef(null)
  const [items, setItems] = useState([])
  const vibrate = opt(game, 'vibrate')

  useEffect(() => {
    const entries = Object.entries(game.feed || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1))
    if (seenFeed.current === null) { seenFeed.current = new Set(entries.map(([k]) => k)); return }
    const fresh = entries.filter(([k]) => !seenFeed.current.has(k))
    fresh.forEach(([k]) => seenFeed.current.add(k))
    const add = []
    for (const [k, f] of fresh) {
      const p = f.p || {}
      if (f.type === 'death') {
        if (p.target === pid) continue // le joueur tué a son écran plein « Tu es mort »
        const pl = game.players?.[p.target]
        add.push({ k, kind: 'death', title: t('ann.dead', { name: pl?.name || '?', n: pl?.number ?? '?' }), sub: `${t(f.k === 'f.shot' ? 'ann.byShot' : 'ann.byVirus')} · ${roleName(p.role, p.sub)}`, color: ROLES[p.role]?.color })
      } else if (f.k === 'f.anon') add.push({ k, kind: 'anon', kicker: t('ann.anon'), title: `« ${p.text} »` })
      else if (f.k === 'f.claim') add.push({ k, kind: 'claim', kicker: t('ann.claim'), title: msg(f, game) })
      else if (f.k === 'f.lastWords') { const pl = game.players?.[p.target]; add.push({ k, kind: 'last', kicker: t('ann.last', { name: pl?.name || '?', n: pl?.number ?? '?' }), title: `« ${p.text} »` }) }
      else if (f.k === 'f.event') add.push({ k, kind: 'event', kicker: t('ann.event'), title: t(`ev.${p.ev}`), sub: msg({ k: `ev.${p.ev}.d`, p }, game) })
      else if (f.k === 'f.quarantine') add.push({ k, kind: 'event', kicker: t('ann.quar'), title: msg(f, game) })
      else if (f.type === 'round') add.push({ k, kind: 'round', title: t('g.round', { n: p.n }), sub: t('ann.go') })
      else if (f.k === 'f.shotNoVictim') add.push({ k, kind: 'info', title: t('big.noVictim') })
    }
    if (add.length) {
      if (vibrate) buzz(add.some((x) => x.kind === 'death') ? [180, 80, 180] : 120)
      setItems((cur) => [...cur, ...add.map((x) => ({ ...x, at: Date.now() }))].slice(-4))
    }
  }, [game.feed]) // eslint-disable-line

  // Nouvelle info secrète : petite vibration discrète
  useEffect(() => {
    const keys = Object.keys(game.notes?.[pid] || {})
    if (seenNotes.current === null) { seenNotes.current = new Set(keys); return }
    const fresh = keys.filter((k) => !seenNotes.current.has(k))
    fresh.forEach((k) => seenNotes.current.add(k))
    const secret = fresh.some((k) => game.notes[pid][k]?.type === 'secret')
    if (fresh.length && vibrate) buzz(secret ? [60, 60, 60] : 50)
  }, [game.notes]) // eslint-disable-line

  useEffect(() => {
    if (!items.length) return
    const tm = setTimeout(() => setItems((cur) => cur.filter((x) => Date.now() - x.at < BANNER_MS)), 500)
    return () => clearTimeout(tm)
  }, [items])

  if (!items.length) return null
  return createPortal(
    <div className="banners" aria-live="polite">
      {items.map((x) => (
        <button type="button" key={x.k} className={`banner banner-${x.kind}`} style={x.color ? { '--bc': x.color } : undefined} onClick={() => setItems((cur) => cur.filter((y) => y.k !== x.k))}>
          {x.kicker && <span className="banner-kicker">{x.kicker}</span>}
          <b className="banner-title">{x.title}</b>
          {x.sub && <span className="banner-sub">{x.sub}</span>}
        </button>
      ))}
    </div>, document.body)
}

// ---------- Ligne de chronologie ----------
export function TimeLabel({ e }) {
  const { t } = useI18n()
  if (e.t != null) return <span className="tl-time">{fmtTime(e.t * 1000)}</span>
  return <span className="tl-time approx" title={t('tl.approx.d')}>{e.m === 0 ? t('tl.firstMin') : t('tl.around', { m: e.m })}</span>
}
export function logOf(game, r) {
  return sortedEntries(game.log?.[r]).sort((a, b) => (a.t ?? a.m * 60 + 30) - (b.t ?? b.m * 60 + 30))
}
function TimelineList({ game, r }) {
  const { msg } = useI18n()
  const items = logOf(game, r)
  if (!items.length) return null
  return (
    <ul className="timeline">
      {items.map((e, i) => <li key={i} className={`tl-${e.k.split('.')[1]}`}><TimeLabel e={e} /><span>{msg(e, game)}</span></li>)}
    </ul>
  )
}

// ---------- Récap d'une manche ----------
export function RecapCard({ game, r, compact = false }) {
  const { t, roleName } = useI18n()
  const rc = game.recaps?.[r]
  if (!rc) return null
  const deaths = rc.deaths || []
  const ev = rc.event
  return (
    <div className={`recap ${compact ? 'compact' : ''}`}>
      <div className="recap-head"><span className="kicker">{t('rc.end', { n: r })}</span></div>
      <div className="recap-deaths">
        {deaths.length === 0 && <p className="muted">{t('rc.noDeath')}</p>}
        {deaths.map((d) => {
          const p = game.players?.[d.id]
          return (
            <div key={d.id} className="recap-death" style={{ '--rc': ROLES[d.role]?.color || '#fff' }}>
              <DeathIcon cause={d.cause} />
              <span className="rd-name"><b>{p?.name}</b> <span className="muted">n°{p?.number}</span></span>
              <span className="rd-role">{roleName(d.role, d.sub)}</span>
            </div>
          )
        })}
      </div>
      <div className="recap-virus">
        <div className="rv-row"><span>{t('rc.infDuring')}</span><b>{rc.infDuring}</b></div>
        {rc.newInf > 0 && <div className="rv-row up"><span>{t('rc.spread')}</span><b>+{rc.newInf}</b></div>}
        {rc.virusDeaths > 0 && <div className="rv-row down"><span>{t('rc.virusDeaths')}</span><b>−{rc.virusDeaths}</b></div>}
        {rc.cured > 0 && <div className="rv-row down"><span>{t('rc.cured')}</span><b>−{rc.cured}</b></div>}
        <div className="rv-row total"><span>{t('rc.infNext', { n: r + 1 })}</span><b>{rc.infNext}</b></div>
      </div>
      <div className="recap-tiles">
        <div className="rtile"><span>{t('rc.cure')}</span><b>{rc.cure?.impossible ? t('rc.cureImp') : `${rc.cure?.streak || 0} / ${CURE_STEPS}`}</b></div>
        {rc.susp && <div className="rtile"><span>{t('rc.susp')}</span><b>{rc.susp.top.map((id) => `n°${game.players?.[id]?.number}`).join(', ')}</b><small>{t('rc.votes', { n: rc.susp.n })}</small></div>}
        {rc.ghost && <div className="rtile ghost"><span>{t('rc.ghost')}</span><b>{rc.ghost.top.map((id) => `n°${game.players?.[id]?.number}`).join(', ')}</b><small>{t('rc.votes', { n: rc.ghost.n })}</small></div>}
        {ev && <div className="rtile ev"><span>{t('rc.event')}</span><b>{t(`ev.${ev}`)}</b></div>}
      </div>
      {!compact && (
        <>
          <div className="field-label">{t('rc.timeline')}</div>
          <TimelineList game={game} r={r} />
          <p className="muted small">{t('tl.approx.d')}</p>
        </>
      )}
    </div>
  )
}

// Temps mort : le récap s'ouvre en popup une fois par manche, puis un bandeau compact permet de le rouvrir
export function BreakPanel({ game, now, children, storagePrefix = 'pz_recap', auto = true }) {
  const { t } = useI18n()
  const r = game.round
  const key = `${storagePrefix}_${game.createdAt}_${r}`
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (game.phase !== 'break' || !auto) return
    let seen = false
    try { seen = sessionStorage.getItem(key) === '1' } catch { /* rien */ }
    if (!seen) { setOpen(true); try { sessionStorage.setItem(key, '1') } catch { /* rien */ } }
  }, [game.phase, key, auto])
  if (game.phase !== 'break') return null
  const rc = game.recaps?.[r]
  const deaths = (rc?.deaths || []).length
  return (
    <div className="panel break-panel">
      <div className="break-row">
        <div className="break-sum">
          <b>{t('rc.end', { n: r })}</b>
          <span className="muted small">{deaths ? t('tl.sumDeaths', { n: deaths }) : t('rc.noDeath')} · {t('tl.sumInf', { n: rc?.infNext ?? 0 })}</span>
        </div>
        <button type="button" className="primary" onClick={() => setOpen(true)}>{t('rc.open')}</button>
      </div>
      {children}
      {open && <Modal onClose={() => setOpen(false)}><RecapCard game={game} r={r} /><button type="button" className="primary modal-ok" onClick={() => setOpen(false)}>{t('rc.ok')}</button></Modal>}
    </div>
  )
}

// ---------- Chronologie complète de la partie (journal) ----------
export function Timeline({ game, live = true }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(null)
  const rounds = Array.from({ length: game.round || 0 }, (_, i) => i + 1).reverse()
  return (
    <div className="panel">
      <h3>{t('tl.title')}</h3>
      {rounds.map((r) => {
        const current = live && r === game.round && game.phase !== 'break' && game.status === 'playing'
        const isOpen = open === r || (open === null && r === rounds[0])
        return (
          <div key={r} className={`tl-round ${isOpen ? 'open' : ''}`}>
            <button type="button" className="tl-round-head" onClick={() => setOpen(isOpen ? -1 : r)}>
              <b>{t('g.round', { n: r })}</b>
              <span className="muted small">{current ? t('tl.now') : summaryOf(game, r, t)}</span>
              <span className="section-chev">{isOpen ? '−' : '+'}</span>
            </button>
            {isOpen && (
              <div className="tl-round-body">
                {!current && game.recaps?.[r] && <RecapCard game={game} r={r} compact />}
                <TimelineList game={game} r={r} />
                {!logOf(game, r).length && <p className="muted small">{t('tl.empty')}</p>}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
function summaryOf(game, r, t) {
  const rc = game.recaps?.[r]
  if (!rc) return ''
  const d = (rc.deaths || []).length
  return `${d ? t('tl.sumDeaths', { n: d }) : t('rc.noDeath')} · ${t('tl.sumInf', { n: rc.infNext })}`
}

// ---------- Icônes de mort (cercle, récap) ----------
export function DeathIcon({ cause, size = 18 }) {
  if (cause === 'balle') return <svg className="dicon shot" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="M10 1v5M10 14v5M1 10h5M14 10h5" /><circle cx="10" cy="10" r="1.6" className="fill" /></svg>
  return <svg className="dicon virus" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="4.5" className="fill" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const r = (a * Math.PI) / 180; return <g key={a}><path d={`M${10 + 5.5 * Math.cos(r)} ${10 + 5.5 * Math.sin(r)}L${10 + 8 * Math.cos(r)} ${10 + 8 * Math.sin(r)}`} /><circle cx={10 + 8.4 * Math.cos(r)} cy={10 + 8.4 * Math.sin(r)} r="1.1" className="fill" /></g> })}</svg>
}
export function CircleLegend({ game }) {
  const { t } = useI18n()
  const anyQ = opt(game, 'quarantine') && game.quar?.who && game.quar?.round === game.round
  return (
    <div className="circle-legend">
      <span><DeathIcon cause="balle" size={14} />{t('leg.shot')}</span>
      <span><DeathIcon cause="virus" size={14} />{t('leg.virus')}</span>
      <span><i className="leg-me" />{t('leg.me')}</span>
      {anyQ && <span><i className="leg-q">Q</i>{t('leg.quar')}</span>}
    </div>
  )
}

// ---------- Votes ouverts à tous ----------
function PickList({ game, ids, value, onPick, busy, allowNone = false, noneLabel }) {
  return (
    <div className="targets">
      {allowNone && <button className={value == null ? 'sel' : ''} disabled={busy} onClick={() => onPick(null)}>{noneLabel}</button>}
      {ids.map((id) => (
        <button key={id} disabled={busy} className={value === id ? 'sel' : ''} onClick={() => onPick(id)}>
          <span className="tnum">{game.players[id].number}</span> {game.players[id].name}
        </button>
      ))}
    </div>
  )
}
// Suspicion (vivants) ou vote des fantômes (morts)
export function SuspectCard({ game, pid, act, ghost = false }) {
  const { t, playerLabel } = useI18n()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  if (game.phase === 'break') return null
  if (ghost ? !opt(game, 'ghosts') : !opt(game, 'suspicion')) return null
  const cur = ghost ? game.mine?.ghostVote : game.mine?.suspect
  const ids = byNumber(game).filter((id) => isAlive(game, id) && id !== pid)
  const pick = async (id) => { setBusy(true); const ok = await act({ kind: 'suspect', target: id }); setBusy(false); if (ok) setOpen(false) }
  return (
    <div className={`action vote-mini ${ghost ? 'ghost' : ''}`}>
      <div className="action-head"><b>{t(ghost ? 'v.ghost' : 'v.suspect')}</b><span className="badge">{cur ? playerLabel(game, cur) : t('v.none')}</span></div>
      <p className="muted small">{t(ghost ? 'v.ghost.d' : 'v.suspect.d')}</p>
      {open ? <><PickList game={game} ids={ids} value={cur} onPick={pick} busy={busy} /><button className="ghost" onClick={() => setOpen(false)}>{t('btn.close')}</button></>
        : <button onClick={() => setOpen(true)}>{cur ? t('v.change') : t('v.choose')}</button>}
    </div>
  )
}
// Quarantaine (pendant le temps mort)
export function QuarantineCard({ game, pid, act }) {
  const { t, playerLabel } = useI18n()
  const [busy, setBusy] = useState(false)
  if (game.phase !== 'break' || !opt(game, 'quarantine') || !isAlive(game, pid)) return null
  const cur = game.mine?.quarVote || null
  const ids = byNumber(game).filter((id) => isAlive(game, id))
  const pick = async (id) => { setBusy(true); await act({ kind: 'quarantine', target: id }); setBusy(false) }
  return (
    <div className="action vote-card quar-card">
      <div className="action-head"><b>{t('v.quar')}</b><span className="badge">{t('v.quarN', { n: game.quar?.nVotes || 0 })}</span></div>
      <p className="muted small">{t('v.quar.d', { n: game.round + 1 })}</p>
      <p className="small">{t('v.yourVote')} <b>{cur ? playerLabel(game, cur) : t('v.nobody')}</b></p>
      <PickList game={game} ids={ids} value={cur} onPick={pick} busy={busy} allowNone noneLabel={t('v.nobody')} />
    </div>
  )
}
// Dernier souffle (morts)
export function LastWordsCard({ game, pid, act }) {
  const { t } = useI18n()
  const [txt, setTxt] = useState('')
  const [busy, setBusy] = useState(false)
  if (!opt(game, 'lastWords') || isAlive(game, pid)) return null
  const mine = game.lastWords?.[pid]
  const words = txt.trim().split(/\s+/).filter(Boolean)
  return (
    <div className="action last-card">
      <div className="action-head"><b>{t('lw.title')}</b>{mine && <span className="badge">{t('s.used')}</span>}</div>
      {mine ? <p>« {mine} »</p> : (
        <>
          <p className="muted small">{t('lw.d')}</p>
          <input id="pz-lw" name="pz-lw" value={txt} maxLength={40} placeholder={t('lw.ph')} onChange={(e) => setTxt(e.target.value.split(/\s+/).slice(0, 4).join(' '))} />
          <p className={`small ${words.length > 3 ? 'error' : 'muted'}`}>{t('lw.count', { n: Math.min(words.length, 3) })}</p>
          <button className="primary" disabled={busy || !words.length || words.length > 3} onClick={async () => { setBusy(true); await act({ kind: 'lastWords', text: words.slice(0, 3).join(' ') }); setBusy(false) }}>{t('lw.send')}</button>
        </>
      )}
    </div>
  )
}

// ---------- Missions connues (option) ----------
export function KnownMissions({ game }) {
  const { t, missionText } = useI18n()
  const [open, setOpen] = useState(false)
  const list = game.knownMissions
  const pool = game.knownMissionsMode === 'pool'
  const spots = activeSpots(game.settings)
  if (!Array.isArray(list) || !list.length) return null
  return (
    <div className="panel known-missions">
      <button type="button" className="section-head" onClick={() => setOpen(!open)}>
        <span className="section-title">{pool ? t('km.titlePool') : t('km.title')}</span><span className="section-summary">{t('km.n', { n: list.length })}</span><span className="section-chev">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="section-body">
          <p className="muted small">{pool ? t('km.dPool') : t('km.d')}</p>
          <ul className="km-list">{list.map((x, i) => <li key={i}>{missionText({ t: 'geste', ...(x.g != null ? { g: x.g } : {}), ...(x.c != null ? { c: x.c } : {}), ...(x.loc ? { loc: x.loc } : {}) }, game.settings)}</li>)}</ul>
          {pool && spots.length > 0 && <p className="small"><b>{t('km.spots')}</b> {spots.map((k) => game.settings.spots[k]).join(' · ')}</p>}
        </div>
      )}
    </div>
  )
}

// Voisins vivants (pour l'Ermite)
export const neighborIds = (game, pid) => neighborsOf(game, pid)

// ---------- Révélation du rôle au lancement : maintenir appuyé pour voir ----------
export function RoleReveal({ game, pid, storageKey, onDone }) {
  const { t, roleName, campName } = useI18n()
  const [done, setDone] = useState(() => { try { return localStorage.getItem(storageKey) === '1' } catch { return false } })
  const [show, setShow] = useState(false)
  const [seen, setSeen] = useState(false)
  useEffect(() => { if (done) onDone?.() }, [done]) // eslint-disable-line
  if (done || game.status !== 'playing' || !game.roles?.[pid]) return null
  const role = game.roles[pid]
  const sub = role === 'civil' ? game.subs?.[pid] : null
  const R = ROLES[role] || {}
  const close = () => { try { localStorage.setItem(storageKey, '1') } catch { /* rien */ } setDone(true) }
  const on = (e) => { e.preventDefault(); setShow(true); setSeen(true) }
  const off = () => setShow(false)
  return createPortal(
    <div className="reveal" role="dialog" aria-modal="true" aria-label={t('rv.title')}>
      <div className="reveal-kicker">{t('rv.kicker', { n: game.players[pid]?.number })}</div>
      <h2 className="reveal-title">{t('rv.title')}</h2>
      <button type="button" className={`reveal-card ${show ? 'open' : ''}`} style={{ '--rc': R.color }}
        onPointerDown={on} onPointerUp={off} onPointerLeave={off} onPointerCancel={off} onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') on(e) }} onKeyUp={off} aria-pressed={show}>
        {show ? (
          <span className="reveal-inner">
            <span className="reveal-camp">{t('g.camp', { c: campName(R.camp) })}</span>
            <span className="reveal-role">{roleName(role)}</span>
            {sub && <span className="reveal-sub">{t(`sub.${sub}`)}</span>}
            <span className="reveal-line"><b>{t('g.goal')}</b> {t(`role.${role}.o`)}</span>
            <span className="reveal-line"><b>{t('lv.power')}</b> {sub ? t(`sub.${sub}.p`) : t(`role.${role}.p`)}</span>
            {R.camp === 'neutre' && <span className="reveal-line solo">{t('g.solo')}</span>}
          </span>
        ) : (
          <span className="reveal-hold"><span className="reveal-eye" aria-hidden="true" />{t('rv.hold')}<small>{t('rv.hide')}</small></span>
        )}
      </button>
      <button type="button" className="primary red big reveal-go" disabled={!seen} onClick={close}>{seen ? t('rv.go') : t('rv.first')}</button>
    </div>, document.body)
}

// ---------- Mode spectateur (option) : ce que voit un mort ----------
export function SpectatorPanel({ game }) {
  const { t, roleName } = useI18n()
  const sp = game.spect
  if (!sp) return null
  const inf = new Set(sp.infected || [])
  return (
    <div className="action spect">
      <div className="action-head"><b>{t('sp.title')}</b><span className="badge">{t('sp.secret')}</span></div>
      <p className="muted small">{t('sp.d')}</p>
      <ul className="spect-list">
        {byNumber(game).map((id) => {
          const p = game.players[id]; const r = sp.roles?.[id]
          return (
            <li key={id} className={p.alive ? '' : 'dead'} style={{ '--rc': ROLES[r]?.color }}>
              <span className="tnum">{p.number}</span><span className="sp-name">{p.name}</span>
              <span className="sp-role">{roleName(r, r === 'civil' ? sp.subs?.[id] : null)}</span>
              {inf.has(id) && <span className="tag inf-tag">{t('sp.inf')}</span>}
              {sp.antibody === id && <span className="tag">{t('end.antibody')}</span>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ---------- Replay du virus (fin de partie) : le cercle manche par manche ----------
export function VirusReplay({ game, Circle }) {
  const { t } = useI18n()
  const hist = game.infHist || {}
  const rounds = Object.keys(hist).map(Number).sort((a, b) => a - b)
  const [i, setI] = useState(0)
  const [play, setPlay] = useState(false)
  useEffect(() => {
    if (!play) return
    if (i >= rounds.length - 1) { setPlay(false); return }
    const tm = setTimeout(() => setI((x) => x + 1), 1400)
    return () => clearTimeout(tm)
  }, [play, i, rounds.length])
  if (!rounds.length) return null
  const r = rounds[Math.min(i, rounds.length - 1)]
  const snap = hist[r] || {}
  const inf = new Set(snap.inf || []), dead = new Set(snap.dead || [])
  // Cercle figé à la fin de la manche r (les morts d'après sont encore vivants)
  const players = Object.fromEntries(Object.entries(game.players).map(([id, p]) => [id, { ...p, alive: !dead.has(id), deathCause: dead.has(id) ? p.deathCause : null }]))
  const view = { ...game, players, quar: null }
  return (
    <div className="panel replay">
      <h3>{t('rp.title')}</h3>
      <p className="muted small">{t('rp.d')}</p>
      <div className="replay-circle" data-inf={[...inf].join(' ')}>
        <Circle game={view} size={300} highlight={inf} />
      </div>
      <div className="replay-legend"><span><i className="leg-inf" />{t('rp.inf', { n: inf.size })}</span><span>{t('rp.dead', { n: dead.size })}</span></div>
      <div className="replay-ctl">
        <button type="button" disabled={i === 0} onClick={() => { setPlay(false); setI(i - 1) }} aria-label={t('ex.prev')}>←</button>
        <b>{t('rp.round', { n: r })}</b>
        <button type="button" disabled={i >= rounds.length - 1} onClick={() => { setPlay(false); setI(i + 1) }} aria-label={t('ex.next')}>→</button>
        <button type="button" className={play ? 'on' : ''} onClick={() => { if (i >= rounds.length - 1) setI(0); setPlay(!play) }}>{play ? t('rp.pause') : t('rp.play')}</button>
      </div>
    </div>
  )
}
