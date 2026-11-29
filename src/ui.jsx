import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import QRCode from 'qrcode'
import { ROLES, ROLE_ORDER, SUBS, CAMP_COLORS, byNumber, sortedEntries, activeDistribution, subPoolOf, defaultDistribution, modeFor, contactMaxFails } from './engine'
import { plain, useI18n, GLOSSARY, translate } from './i18n'
import Explainer from './Explainer'
import { Leaderboard } from './Leaderboard'
import { auth } from './firebase'

export function fmtTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// ---------- Barre du haut : langue, lexique, règles, vidéo ----------
export function TopBar({ ranking = false, screen = false, admin = false }) {
  const { colon, t, lang, setLang, both, setBoth } = useI18n()
  const [open, setOpen] = useState(null)
  const curGame = useCurrentGame()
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
        <button type="button" className="hdr-mark" title={t('hdr.home')} onClick={() => { window.history.pushState({}, '', window.location.pathname); window.dispatchEvent(new Event('popstate')) }}>Patient <span>Zero</span></button>
        <div className="hdr-right">
        {!admin && <button type="button" className="link faint hdr-admin" onClick={() => { window.location.href = '?admin' }}>Admin</button>}
        <div className="lang-switch">
          {['fr', 'en'].map((l) => <button key={l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}
          <button className={both ? 'on' : ''} title={both ? 'Une seule langue / One language' : 'Afficher aussi l’autre langue / Show the other language too'} aria-pressed={both} onClick={() => setBoth(!both)}>+{lang === 'fr' ? 'EN' : 'FR'}</button>
        </div>
        </div>
      </div>
      <div className="topbar" hidden={screen}>
        <div className="topbar-right">
          <button onClick={() => setOpen('video')}>▶ {t('btn.howto')}</button>
          {ranking && <button onClick={() => setOpen('ranking')}>{t('btn.ranking')}</button>}
          <button onClick={() => setOpen('glossary')}>{t('btn.glossary')}</button>
          <button onClick={() => setOpen('rules')}>{t('btn.rules')}</button>
        </div>
      </div>
      {open === 'rules' && <Rules onClose={() => setOpen(null)} />}
      {open === 'glossary' && <Glossary onClose={() => setOpen(null)} />}
      {open === 'video' && <Explainer game={curGame} onClose={() => setOpen(null)} />}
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
export function Circle({ game, me, size = 320, big = false }) {
  const { colon, roleName } = useI18n()
  const ids = byNumber(game)
  const n = ids.length || 1
  // Écran public : nœuds et textes plus gros pour être lus de loin
  const k = big ? 1.55 : 1
  const R = size / 2 - 36 * k
  const c = size / 2
  return (
    <svg className={`circle ${big ? 'circle-big' : ''}`} viewBox={`0 0 ${size} ${size}`} width="100%" style={big ? undefined : { maxWidth: size }}>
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
            <circle cx={x} cy={y} r={17 * k} />
            {dead && <path d={`M${x - 9 * k} ${y - 9 * k} L${x + 9 * k} ${y + 9 * k} M${x + 9 * k} ${y - 9 * k} L${x - 9 * k} ${y + 9 * k}`} className="cross" />}
            {!dead && <text x={x} y={y + 5 * k} textAnchor="middle" className="num">{p.number}</text>}
            <text x={x} y={y + 31 * k} textAnchor="middle" className="nm">{p.name.split(' ').slice(-1)[0].slice(0, 12)}</text>
            {dead && role && <text x={x} y={y - 23 * k} textAnchor="middle" className="rl" style={{ fill: ROLES[role]?.color }}>{String(plain(roleName(role, sub))).split(' (')[0]}</text>}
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

// ---------- Confirmations : un clic = l'action, sauf si le joueur a activé le petit « Tu es sûr ? » ----------
const ASK_KEY = 'pz_ask'
const askListeners = new Set()
function readAsk() { try { return localStorage.getItem(ASK_KEY) !== '0' } catch { return true } }
export function useAskPref() {
  const [v, setV] = useState(readAsk)
  useEffect(() => { const f = () => setV(readAsk()); askListeners.add(f); return () => askListeners.delete(f) }, [])
  const set = (x) => { try { localStorage.setItem(ASK_KEY, x ? '1' : '0') } catch { /* rien */ } askListeners.forEach((f) => f()) }
  return [v, set]
}
// Petite fenêtre « Tu es sûr ? »
export function AskModal({ title, detail, mission, warning, onYes, onNo }) {
  const { t } = useI18n()
  const [, setAsk] = useAskPref()
  return createPortal(
    <div className="ask-back" onClick={onNo}>
      <div className="ask-box" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="kicker">{t('ask.sure')}</div>
        <div className="ask-title">{title}</div>
        {detail && <div className="ask-detail">{detail}</div>}
        {warning && <p className="ask-warn">⚠ {warning}</p>}
        {mission && <p className="ask-mission"><span className="kicker">{t('ask.mission')}</span><br />{mission}</p>}
        <div className="row">
          <button className="primary red" autoFocus onClick={onYes}>{t('ask.yes')}</button>
          <button className="ghost" onClick={onNo}>{t('btn.cancel')}</button>
        </div>
        {!warning && <button type="button" className="link faint" onClick={() => { setAsk(false); onYes() }}>{t('ask.never')}</button>}
      </div>
    </div>, document.body)
}
// Bouton d'action importante : agit directement, ou demande « Tu es sûr ? » si l'option est active
export function ConfirmButton({ children, onConfirm, className = '' }) {
  const [ask] = useAskPref()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className={className} onClick={() => (ask ? setOpen(true) : onConfirm())}>{children}</button>
      {open && <AskModal title={children} onYes={() => { setOpen(false); onConfirm() }} onNo={() => setOpen(false)} />}
    </>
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

// Partie affichée en ce moment (renseignée par l'écran de partie / l'écran public)
let currentGame = null
const gameListeners = new Set()
export function setCurrentGame(g) { currentGame = g; gameListeners.forEach((f) => f(g)) }
function useCurrentGame() {
  const [g, setG] = useState(currentGame)
  useEffect(() => { gameListeners.add(setG); return () => gameListeners.delete(setG) }, [])
  return g
}

// Erreurs permises pour la prise de contact, calculées pour la partie en cours
function ContactHere({ game, n, dist, pool }) {
  const { t, roleName, colon } = useI18n()
  const m = game.settings?.roundMinutes
  const rows = []
  const tc = (dist.terroriste || 0) + (dist.complice || 0)
  if (tc >= 2) rows.push([`${roleName('terroriste')}${dist.complice ? ` / ${roleName('complice')}` : ''}`, contactMaxFails(n, tc - 1, m)])
  if ((dist.chercheur || 0) >= 2) rows.push([roleName('chercheur'), contactMaxFails(n, dist.chercheur - 1, m)])
  if ((dist.civil || 0) >= 2 && pool.includes('jumeau')) rows.push([t('sub.jumeau'), contactMaxFails(n, 1, m)])
  if (!rows.length) return <p className="muted">{t('rules.here.noContact')}</p>
  return <ul className="rules-here-list">{rows.map(([who, k]) => <li key={who}><b>{who}</b>{colon}{t('rules.here.fails', { k })}</li>)}</ul>
}

// ---------- Règles (générées depuis les traductions + la liste des rôles du moteur) ----------
const DIST_NS = Array.from({ length: 11 }, (_, i) => i + 6)
// Nombre de joueurs à partir duquel un rôle apparaît (null = toujours là)
const firstCount = (r) => { const n = DIST_NS.find((k) => defaultDistribution(k)[r] > 0); return n && n > 6 ? n : null }

export function Rules({ onClose }) {
  const { colon, t, roleName } = useI18n()
  const list = (prefix, n) => <ul>{Array.from({ length: n }, (_, i) => <li key={i}>{t(`${prefix}.${i + 1}`)}</li>)}</ul>
  // Dans une partie : les règles ne montrent que ce qui existe dans cette partie (bouton pour tout voir)
  const game = useCurrentGame()
  const [all, setAll] = useState(false)
  const g = game && !all ? game : null
  const n = g ? Object.keys(g.players || {}).length : 0
  const dist = g ? activeDistribution(g).dist : null
  const pool = g ? subPoolOf(g.settings) : SUBS
  const mode = g ? modeFor(Number(g.settings?.roundMinutes) || 10) : null
  const inGame = (r) => !dist || (dist[r] || 0) > 0
  return (
    <Modal onClose={onClose}>
      <h2>{t('rules.title')}</h2>
      {game && (
        <div className="rules-scope">
          <div>{all ? t('rules.scope.all') : t('rules.scope.game', { n: Object.keys(game.players || {}).length, m: game.settings?.roundMinutes || 10 })}</div>
          <button type="button" onClick={() => setAll(!all)}>{all ? t('rules.scope.showGame') : t('rules.scope.showAll')}</button>
        </div>
      )}
      <p>{t('rules.intro')}</p>
      <h3>{t('rules.h.flow')}</h3>{list('rules.flow', 7)}
      <h3>{t('rules.h.virus')}</h3>{list('rules.virus', 5)}
      <p>{t('rules.virus.vote')}</p>
      {g && (dist.terroriste || 0) <= 1 && <p className="rules-here">{t('rules.here.virusSolo')}</p>}
      <h3>{t('rules.h.win')}</h3>{list('rules.win', 3)}
      <h3>{t('rules.h.contact')}</h3>
      {g && <p className="rules-here">{g.settings?.contact ? t('rules.here.contactOn') : t('rules.here.contactOff')}</p>}
      {g && g.settings?.contact && <ContactHere game={g} n={n} dist={dist} pool={pool} />}
      {list('rules.contact', 5)}
      <h3>{t('rules.h.lang')}</h3>{list('rules.lang', 2)}
      <h3>{t('rules.h.roles')}</h3>
      <p>{t('rules.roles.intro')}</p>
      {[['terroristes', ['terroriste', 'complice']], ['civils', ['journaliste', 'chercheur', 'medecin', 'garde', 'temoin', 'civil']], ['neutre', ['enqueteur', 'fanatique']]].filter(([, l]) => l.some(inGame)).map(([camp, list]) => (
        <div key={camp} className="rules-camp" style={{ '--cc': CAMP_COLORS[camp] }}>
          <div className="rules-camp-head"><b>{t(`rules.camp.${camp}`)}</b><span>{t(`rules.camp.${camp}.d`)}</span></div>
          {list.filter(inGame).map((r) => {
            const from = firstCount(r)
            return (
              <div key={r} className="rules-role" style={{ '--rc': ROLES[r].color }}>
                <div className="rules-role-head"><b>{roleName(r)}</b><span className="tag">{dist ? `×${dist[r]}` : from ? t('rules.from', { n: from }) : t('rules.always')}</span></div>
                <div>{t(`role.${r}.p`)}</div>
                <div className="rr-line"><span>{t('rules.knows')}</span>{t(`rules.knows.${r}${dist && ((r === 'terroriste' && dist.terroriste === 1 && !dist.complice) || (r === 'chercheur' && dist.chercheur === 1)) ? 'Solo' : ''}`)}</div>
                <div className="rr-line"><span>{t('g.goal')}</span>{t(`role.${r}.o`)}</div>
              </div>
            )
          })}
        </div>
      ))}
      <h3>{t('rules.h.dist')}</h3>
      <p className="muted small">{t('rules.dist.d')}</p>
      <div className="dist-wrap">
        <table className="dist-table">
          <thead><tr><th>{t('rules.dist.players')}</th>{DIST_NS.map((k) => <th key={k} className={k === n ? 'cur' : ''}>{k}</th>)}</tr></thead>
          <tbody>
            {ROLE_ORDER.map((r) => (
              <tr key={r}><th style={{ color: ROLES[r].color }}>{roleName(r)}</th>{DIST_NS.map((k) => { const v = defaultDistribution(k)[r]; return <td key={k} className={`${v ? '' : 'zero'} ${k === n ? 'cur' : ''}`}>{v || '·'}</td> })}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>{t('rules.h.subs')}</h3>
      <p>{t('rules.subs.intro')}</p>
      {g && pool.length < SUBS.length && <p className="rules-here">{t('rules.here.subs', { n: pool.length })}</p>}
      {g && dist && !dist.civil ? <p className="muted">{t('rules.here.noCivil')}</p> : <ul className="rules-roles">{pool.map((x) => <li key={x} style={{ '--rc': ROLES.civil.color }}><b>{t(`sub.${x}`)}</b><div>{t(`sub.${x}.p`)}</div></li>)}</ul>}
      <h3>{t('rules.h.missions')}</h3>
      <ul>{['long', 'moyen', 'court'].map((m) => <li key={m} className={mode === m ? 'rules-cur' : ''}><b>{t(`mode.${m}`)}</b>{colon}{t(`mode.${m}.d`)}{mode === m && <span className="tag">{t('rules.here.thisGame')}</span>}</li>)}</ul>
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
