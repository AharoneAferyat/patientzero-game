import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import QRCode from 'qrcode'
import { ROLES, ROLE_ORDER, SUBS, CAMP_COLORS, byNumber, sortedEntries, activeDistribution, subPoolOf } from './engine'
import { useI18n, GLOSSARY, translate } from './i18n'
import Explainer from './Explainer'
import { Leaderboard } from './Leaderboard'
import { auth } from './firebase'

export function fmtTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// ---------- Barre du haut : langue, lexique, règles, vidéo ----------
export function TopBar({ ranking = false }) {
  const { colon, t, lang, setLang, both, setBoth } = useI18n()
  const [open, setOpen] = useState(null)
  // Hauteur de la barre fixe (pour coller le chrono de la partie juste en dessous)
  const hdrRef = useRef(null)
  useEffect(() => {
    const el = hdrRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--hdr-h', `${el.offsetHeight}px`))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <>
      {/* Barre fixe : le nom du jeu reste visible partout */}
      <div className="hdr" ref={hdrRef}>
        <div className="hdr-mark">Patient <span>Zéro</span></div>
        <div className="lang-switch">
          {['fr', 'en'].map((l) => <button key={l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}
          <button className={both ? 'on' : ''} title={both ? 'Une seule langue / One language' : 'Afficher aussi l’autre langue / Show the other language too'} aria-pressed={both} onClick={() => setBoth(!both)}>+{lang === 'fr' ? 'EN' : 'FR'}</button>
        </div>
      </div>
      <div className="topbar">
        <div className="topbar-right">
          <button onClick={() => setOpen('video')}>▶ {t('btn.howto')}</button>
          {ranking && <button onClick={() => setOpen('ranking')}>{t('btn.ranking')}</button>}
          <button onClick={() => setOpen('glossary')}>{t('btn.glossary')}</button>
          <button onClick={() => setOpen('rules')}>{t('btn.rules')}</button>
        </div>
      </div>
      {open === 'rules' && <Rules onClose={() => setOpen(null)} />}
      {open === 'glossary' && <Glossary onClose={() => setOpen(null)} />}
      {open === 'video' && <Explainer onClose={() => setOpen(null)} />}
      {open === 'ranking' && <Modal onClose={() => setOpen(null)}><Leaderboard global bare highlight={auth?.currentUser?.uid || null} limit={50} /></Modal>}
    </>
  )
}

export function Modal({ onClose, children, wide = false }) {
  const { colon, t } = useI18n()
  useEffect(() => { const f = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f) }, [onClose])
  // Affichée au-dessus de la page (portail), jamais à l'intérieur d'un formulaire
  return createPortal(
    <div className="modal" onClick={onClose}>
      <div className={`modal-box ${wide ? 'wide' : ''}`} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="close" onClick={onClose}>{t('btn.close')}</button>
        {children}
      </div>
    </div>,
    document.body,
  )
}

// ---------- Minuteur avec barre de progression ----------
export function Timer({ game, now, big = false }) {
  const { colon, t } = useI18n()
  const paused = game.pausedRemaining != null
  const total = (Number(game.settings?.roundMinutes) || 10) * 60000
  const left = paused ? game.pausedRemaining : game.roundEndsAt - now
  const pct = Math.max(0, Math.min(100, (left / total) * 100))
  const urgent = !paused && left < 30000
  return (
    <div className={`timer ${big ? 'big' : ''} ${urgent ? 'urgent' : ''} ${paused ? 'paused' : ''}`}>
      <div className="timer-row">
        <span className="timer-round">{t('g.round', { n: game.round })}</span>
        <span className="timer-value">{paused ? `${t('g.paused')} ` : ''}{fmtTime(left)}</span>
      </div>
      <div className="timer-bar"><div style={{ width: `${pct}%` }} /></div>
    </div>
  )
}

// ---------- Cercle des joueurs ----------
export function Circle({ game, me, size = 320 }) {
  const { colon, roleName } = useI18n()
  const ids = byNumber(game)
  const n = ids.length || 1
  const R = size / 2 - 36
  const c = size / 2
  return (
    <svg className="circle" viewBox={`0 0 ${size} ${size}`} width="100%" style={{ maxWidth: size }}>
      <circle cx={c} cy={c} r={R} className="ring" />
      {ids.map((id, i) => {
        const p = game.players[id]
        const a = (i / n) * Math.PI * 2 - Math.PI / 2
        const x = c + R * Math.cos(a), y = c + R * Math.sin(a)
        const dead = !p.alive
        const role = game.roles?.[id]
        const sub = game.subs?.[id]
        return (
          <g key={id} className={`node ${dead ? 'dead' : ''} ${id === me ? 'me' : ''}`}>
            <circle cx={x} cy={y} r={17} />
            {dead && <path d={`M${x - 9} ${y - 9} L${x + 9} ${y + 9} M${x + 9} ${y - 9} L${x - 9} ${y + 9}`} className="cross" />}
            {!dead && <text x={x} y={y + 5} textAnchor="middle" className="num">{p.number}</text>}
            <text x={x} y={y + 31} textAnchor="middle" className="nm">{p.name.split(' ').slice(-1)[0].slice(0, 12)}</text>
            {dead && role && <text x={x} y={y - 23} textAnchor="middle" className="rl" style={{ fill: ROLES[role]?.color }}>{roleName(role, sub).split(' (')[0]}</text>}
          </g>
        )
      })}
    </svg>
  )
}

const FTYPE = { death: 'f.type.death', info: 'f.type.info', secret: 'f.type.secret', action: 'f.type.action', end: 'f.type.end', anon: 'f.type.anon', shot: 'f.type.shot' }

export function Feed({ game, limit = 50, titleKey = 'g.feed' }) {
  const { colon, t, msg } = useI18n()
  const all = sortedEntries(game.feed).slice(-limit)
  const groups = []
  for (const f of all) { const last = groups[groups.length - 1]; if (f.type === 'round' || f.type === 'end' || !last) groups.push([f]); else last.push(f) }
  const items = groups.reverse().flat()
  return (
    <div className="panel">
      <h3>{t(titleKey)}</h3>
      {items.length === 0 && <p className="muted">{t('g.feedEmpty')}</p>}
      <ul className="feed">
        {items.map((f, i) => <li key={i} className={`f-${f.type}`}>{f.type !== 'round' && <span className="ftype">{t(FTYPE[f.type] || FTYPE.info)}</span>}<span>{msg(f, game)}</span></li>)}
      </ul>
    </div>
  )
}

export function Notes({ game, pid }) {
  const { colon, t, msg } = useI18n()
  const items = sortedEntries(game.notes?.[pid]).reverse()
  return (
    <div className="panel secret">
      <h3>{t('g.secret')}</h3>
      {items.length === 0 && <p className="muted">{t('g.secretEmpty')}</p>}
      <ul className="feed">
        {items.map((f, i) => <li key={i} className={`f-${f.type}`}><span className="ftype">R{f.round}</span><span>{msg(f, game)}</span></li>)}
      </ul>
    </div>
  )
}

export function ConfirmButton({ children, onConfirm, className = '' }) {
  const { colon, t } = useI18n()
  const [armed, setArmed] = useState(false)
  return (
    <button className={`${className} ${armed ? 'danger' : ''}`} onClick={() => { if (armed) { setArmed(false); onConfirm() } else { setArmed(true); setTimeout(() => setArmed(false), 3000) } }}>
      {armed ? t('btn.confirm') : children}
    </button>
  )
}

export function QR({ text, size = 180 }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    QRCode.toString(text, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0e0e0e', light: '#e8e6e1' } })
      .then(setSvg).catch(() => setSvg(''))
  }, [text])
  return <div className="qr" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />
}

// ---------- Éléments de réglages : bloc repliable, interrupteur, choix segmenté ----------
export function Section({ title, summary, open: openInit = false, children }) {
  const [open, setOpen] = useState(openInit)
  return (
    <div className={`section ${open ? 'open' : ''}`}>
      <button type="button" className="section-head" onClick={() => setOpen(!open)}>
        <span className="section-title">{title}</span>
        <span className="section-summary">{summary}</span>
        <span className="section-chev">{open ? '−' : '+'}</span>
      </button>
      {open && <div className="section-body">{children}</div>}
    </div>
  )
}
export function Switch({ label, hint, value, onChange, disabled = false }) {
  return (
    <button type="button" disabled={disabled} className={`switch-row ${value ? 'on' : ''}`} onClick={() => onChange(!value)}>
      <span className="switch-text"><span>{label}</span>{hint && <small>{hint}</small>}</span>
      <span className="switch"><span /></span>
    </button>
  )
}
export function Chip({ label, value, onChange, title }) {
  return <button type="button" className={`chipt ${value ? 'on' : ''}`} title={title} aria-pressed={value} onClick={() => onChange(!value)}><i aria-hidden="true">{value ? '✓' : ''}</i>{label}</button>
}
export function CheckRow({ label, value, onChange }) {
  return <button type="button" className={`checkrow ${value ? 'is-done' : ''}`} aria-pressed={value} onClick={() => onChange(!value)}><i aria-hidden="true">{value ? '✓' : ''}</i><span>{label}</span></button>
}
export function Segmented({ options, value, onChange }) {
  return (
    <div className="segmented">
      {options.map(([v, l]) => <button type="button" key={String(v)} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  )
}

// ---------- Liste des rôles de la partie (comme la feuille de script de BotC) ----------
export function RolesSheetButton({ game, mine = null, className = '' }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className={`sheet-btn ${className}`} onClick={() => setOpen(true)}>{t('btn.rolesSheet')}</button>
      {open && <RolesSheet game={game} mine={mine} onClose={() => setOpen(false)} />}
    </>
  )
}
export function RolesSheet({ game, mine = null, onClose }) {
  const { t, roleName } = useI18n()
  const [show, setShow] = useState(false) // mon rôle : caché par défaut (pour montrer la liste aux autres)
  const me = show && mine?.role ? mine : null
  const { dist } = activeDistribution(game)
  const camps = ['terroristes', 'civils', 'neutre']
  const pool = subPoolOf(game.settings)
  return (
    <Modal onClose={onClose}>
      <h2>{t('sheet.title')}</h2>
      <p className="muted">{t('sheet.text')}</p>
      {mine?.role && <button type="button" className={`reveal-btn ${show ? 'on' : ''}`} onClick={() => setShow(!show)}>{show ? t('sheet.hideMine') : t('sheet.showMine')}</button>}
      {camps.map((camp) => {
        const roles = ROLE_ORDER.filter((r) => ROLES[r].camp === camp && (dist[r] || 0) > 0)
        if (!roles.length) return null
        return (
          <div key={camp} className="sheet-camp" style={{ '--cc': CAMP_COLORS[camp] }}>
            <div className="sheet-camp-head"><b>{t(`camp.${camp}`)}</b><span>{t(`camp.${camp}.goal`)}</span></div>
            {roles.map((r) => (
              <div key={r} className={`sheet-role ${me?.role === r ? 'mine' : ''}`} style={{ '--rc': ROLES[r].color }}>
                <div className="sheet-role-name"><span className="swatch" style={{ background: ROLES[r].color }} />{roleName(r)} <span className="sheet-count">×{dist[r]}</span>{me?.role === r && <span className="you-tag">{t('sheet.you')}</span>}</div>
                <div className="sheet-role-text">{t(`role.${r}.p`)}</div>
                <div className="sheet-role-when">{t(`when.${r}`)}</div>
                {r === 'civil' && pool.length > 0 && (
                  <div className="sheet-subs">
                    <div className="sheet-subs-title">{t('sheet.subs')}</div>
                    {pool.map((x) => <div key={x} className={`sheet-sub ${me?.sub === x ? 'mine' : ''}`}><b>{t(`sub.${x}`)}</b>{me?.sub === x && <span className="you-tag">{t('sheet.you')}</span>} — {t(`sub.${x}.p`)}</div>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      })}
    </Modal>
  )
}

// ---------- Règles (générées depuis les traductions + la liste des rôles du moteur) ----------
export function Rules({ onClose }) {
  const { colon, t, roleName } = useI18n()
  const list = (prefix, n) => <ul>{Array.from({ length: n }, (_, i) => <li key={i}>{t(`${prefix}.${i + 1}`)}</li>)}</ul>
  return (
    <Modal onClose={onClose}>
      <h2>{t('rules.title')}</h2>
      <p>{t('rules.intro')}</p>
      <h3>{t('rules.h.flow')}</h3>{list('rules.flow', 7)}
      <h3>{t('rules.h.virus')}</h3>{list('rules.virus', 5)}
      <h3>{t('rules.h.win')}</h3>{list('rules.win', 3)}
      <h3>{t('rules.h.contact')}</h3>{list('rules.contact', 5)}
      <h3>{t('rules.h.lang')}</h3>{list('rules.lang', 2)}
      <h3>{t('rules.h.roles')}</h3>
      <ul className="rules-roles">
        {ROLE_ORDER.map((r) => (
          <li key={r} style={{ '--rc': ROLES[r].color }}>
            <b>{roleName(r)}</b> <span className="tag">{t(`camp.${ROLES[r].camp}`)}</span>
            <div>{t(`role.${r}.p`)}</div>
            <div className="muted">{t('g.goal')}{colon}{t(`role.${r}.o`)}</div>
          </li>
        ))}
      </ul>
      <h3>{t('rules.h.subs')}</h3>
      <p>{t('rules.subs.intro')}</p>
      <ul className="rules-roles">{SUBS.map((x) => <li key={x} style={{ '--rc': ROLES.civil.color }}><b>{t(`sub.${x}`)}</b><div>{t(`sub.${x}.p`)}</div></li>)}</ul>
      <h3>{t('rules.h.missions')}</h3>
      <ul>{['long', 'moyen', 'court'].map((m) => <li key={m}><b>{t(`mode.${m}`)}</b>{colon}{t(`mode.${m}.d`)}</li>)}</ul>
      <p className="muted">{t('rules.missions.note')}</p>
      <h3>{t('rules.h.points')}</h3>{list('rules.points', 3)}
      <p className="muted">{t('rules.acc.guest')}</p>
    </Modal>
  )
}

// ---------- Lexique FR ⇄ EN ----------
// Pour chercher sans se soucier des accents, majuscules, apostrophes ou tirets
const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`´\-_.]/g, ' ').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/\s+/g, ' ').trim()
export function Glossary({ onClose }) {
  const { colon, t, lang, other, dual, setDual } = useI18n()
  const [q, setQ] = useState('')
  const rows = GLOSSARY.map(([key, fr, en]) => {
    const pair = key ? { fr: translate('fr', key), en: translate('en', key) } : { fr, en }
    return [pair[lang], pair[other]]
  }).filter(([a, b]) => !q || fold(`${a} ${b}`).includes(fold(q)))
  return (
    <Modal onClose={onClose}>
      <h2>{t('gl.title')}</h2>
      <p className="muted">{t('gl.text')}</p>
      <Switch label={t('gl.dual')} hint={t('gl.dual.d')} value={dual} onChange={setDual} />
      <input id="pz-ui-1" name="pz-ui-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('gl.search')} style={{ margin: '12px 0' }} />
      <table className="results glossary">
        <thead><tr><th>{lang.toUpperCase()}</th><th>{other.toUpperCase()}</th></tr></thead>
        <tbody>{rows.map(([a, b], i) => <tr key={i}><td>{a}</td><td><b>{b}</b></td></tr>)}</tbody>
      </table>
    </Modal>
  )
}
