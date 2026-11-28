import { useState, useEffect, useRef } from 'react'
import { api } from './firebase'
import { SUBS, subPoolOf, SHOT_DELAYS, DEFAULT_SHOT_DELAY, ROLES, ROLE_ORDER, activeDistribution, defaultDistribution, validateDistribution, distTotal, modeFor, MIN_PLAYERS, MAX_PLAYERS } from './engine'
import { useI18n } from './i18n'
import { QR } from './ui'
import { go } from './App'

export default function Lobby({ code, game, pid }) {
  const { colon, t, roleName, errText } = useI18n()
  const isHost = game.hostId === pid
  const players = Object.entries(game.players || {}).sort((a, b) => (a[1].joinedAt || 0) - (b[1].joinedAt || 0))
  const n = players.length
  const s = game.settings || {}
  const { dist, custom } = activeDistribution(game)
  const mode = modeFor(Number(s.roundMinutes) || 10)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}${window.location.pathname}?g=${code}`
  const save = (patch) => api('settings', { code, patch }).catch((e) => setError(errText(e, game)))
  const [mins, setMins] = useState(s.roundMinutes || 10)
  useEffect(() => setMins(s.roundMinutes || 10), [s.roundMinutes])
  const minsTimer = useRef(null)
  const changeMins = (v) => { setMins(v); clearTimeout(minsTimer.current); minsTimer.current = setTimeout(() => save({ roundMinutes: v }), 350) }
  const distErr = validateDistribution(dist, n)

  const start = async () => {
    setError(null)
    try { await api('start', { code }) } catch (e) { setError(errText(e, game)) }
  }
  const kick = (id) => api('kick', { code, target: id }).catch((e) => setError(errText(e, game)))
  const leave = async () => { try { await api('leave', { code }); go(null) } catch (e) { setError(errText(e, game)) } }
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* rien */ } }

  return (
    <div className="page">
      <div className="panel code-panel">
        <div className="code-grid">
          <div>
            <span className="kicker">{t('lobby.code')}</span>
            <div className="big-code">{code}</div>
            <div className="row wrap">
              <button onClick={copy}>{copied ? t('btn.linkCopied') : t('btn.copyLink')}</button>
              <button onClick={() => window.open(`?g=${code}&ecran=1`, '_blank')}>{t('btn.publicScreen')}</button>
            </div>
          </div>
          <div className="qr-wrap">
            <QR text={link} size={150} />
            <span className="muted small">{t('lobby.scan')}</span>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>{t('lobby.players', { n })}</h3>
        {(n < MIN_PLAYERS || n > MAX_PLAYERS) && <p className="warn">{t('lobby.minWarn', { n })}</p>}
        <ul className="players">
          {players.map(([id, p]) => (
            <li key={id}>
              <span>{p.name} {id === pid ? <span className="muted">{t('lobby.you')}</span> : null}{id === game.hostId ? <span className="tag">{t('lobby.host')}</span> : null}</span>
              {isHost && id !== pid && <button className="tiny" onClick={() => kick(id)}>×</button>}
            </li>
          ))}
        </ul>
        {!isHost && <button className="ghost" onClick={leave}>{t('btn.leave')}</button>}
      </div>

      <div className="panel">
        <h3>{t('lobby.roles')} {custom ? t('lobby.rolesCustom') : t('lobby.rolesAuto')}</h3>
        {isHost ? <DistEditor dist={dist} n={n} custom={custom} save={save} /> : (
          <ul className="dist">
            {ROLE_ORDER.filter((r) => dist[r] > 0).map((r) => <li key={r}><span className="swatch" style={{ background: ROLES[r].color }} />{dist[r]} × {roleName(r)}</li>)}
          </ul>
        )}
        {distErr && n >= MIN_PLAYERS && <p className="warn">{t(distErr.key, distErr.params)}</p>}
      </div>

      <div className="panel">
        <h3>{t('lobby.settings')}</h3>
        {isHost ? (
          <>
            <label>{t('lobby.duration', { n: mins, mode: t(`mode.${modeFor(mins)}`) })}</label>
            <input type="range" min={3} max={30} step={1} value={mins} onChange={(e) => changeMins(Number(e.target.value))} />
            <p className="muted">{t(`mode.${mode}.d`)}</p>
            {mode !== 'court' && <Toggle label={t('lobby.decoys')} value={!!s.decoys} onChange={(v) => save({ decoys: v })} />}
            {mode === 'long' && <Locations locations={s.locations} save={save} />}
            <label>{t('lobby.shotDelay')}</label>
            <div className="row wrap">{SHOT_DELAYS.map((d) => <button key={d} className={(s.shotDelay ?? DEFAULT_SHOT_DELAY) === d ? 'sel' : ''} onClick={() => save({ shotDelay: d })}>{d === 0 ? t('lobby.instant') : `${d} s`}</button>)}</div>
            <p className="muted small">{t('lobby.shotDelay.d')}</p>
            <Toggle label={t('lobby.survival')} value={!!s.survivalBonus} onChange={(v) => save({ survivalBonus: v })} />
            <Toggle label={t('lobby.bets')} value={!!s.deadBets} onChange={(v) => save({ deadBets: v })} />
            <GroupInput value={s.group || ''} save={save} />
            <SubPool settings={s} save={save} />
          </>
        ) : (
          <ul className="dist">
            <li>{t('lobby.sRounds', { n: s.roundMinutes || 10, mode: t(`mode.${mode}`) })}</li>
            {mode !== 'court' && <li>{t('lobby.sDecoys')}{colon}{s.decoys ? t('yes') : t('no')}</li>}
            <li>{t('lobby.shotDelay')}{colon}{(s.shotDelay ?? DEFAULT_SHOT_DELAY) === 0 ? t('lobby.instant') : `${s.shotDelay ?? DEFAULT_SHOT_DELAY} s`}</li>
            <li>{t('lobby.sSurvival')}{colon}{s.survivalBonus ? t('yes') : t('no')}</li>
            <li>{t('lobby.sBets')}{colon}{s.deadBets ? t('yes') : t('no')}</li>
            {s.group && <li>{t('lobby.sGroup', { g: s.group })}</li>}
            <li>{t('lobby.subs')}{colon}{subPoolOf(s).map((x) => t(`sub.${x}`)).join(', ') || '—'}</li>
          </ul>
        )}
      </div>

      {isHost ? (
        <>
          <button className="primary red big" disabled={n < MIN_PLAYERS || n > MAX_PLAYERS || !!distErr} onClick={start}>{t('btn.start')}</button>
          {error && <p className="error">{error}</p>}
        </>
      ) : <p className="muted center">{t('lobby.wait')}</p>}
    </div>
  )
}

// Petits rôles des civils : l'hôte coche ceux qui peuvent sortir
function SubPool({ settings, save }) {
  const { t } = useI18n()
  const pool = subPoolOf(settings)
  const toggle = (x) => save({ subPool: pool.includes(x) ? pool.filter((y) => y !== x) : [...pool, x] })
  return (
    <>
      <label>{t('lobby.subs')}</label>
      <p className="muted small">{t('lobby.subs.d')}</p>
      <div className="sub-pool">
        {SUBS.map((x) => (
          <label key={x} className="toggle" title={t(`sub.${x}.p`)}><input type="checkbox" checked={pool.includes(x)} onChange={() => toggle(x)} /> {t(`sub.${x}`)}</label>
        ))}
      </div>
    </>
  )
}

function Toggle({ label, value, onChange }) {
  return <label className="toggle"><input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} /> {label}</label>
}

function DistEditor({ dist, n, custom, save }) {
  const { colon, t, roleName } = useI18n()
  const setDist = (d) => save({ customDist: d })
  const change = (r, delta) => { const d = { ...defaultDistribution(n), ...dist }; d[r] = Math.max(0, (Number(d[r]) || 0) + delta); setDist(d) }
  return (
    <>
      <ul className="dist-edit">
        {ROLE_ORDER.map((r) => (
          <li key={r}>
            <span><span className="swatch" style={{ background: ROLES[r].color }} />{roleName(r)}</span>
            <span className="stepper">
              <button className="tiny" onClick={() => change(r, -1)}>−</button>
              <b>{dist[r] || 0}</b>
              <button className="tiny" onClick={() => change(r, 1)}>+</button>
            </span>
          </li>
        ))}
      </ul>
      <p className="muted">{t('lobby.total', { a: distTotal(dist), b: n })}</p>
      {custom && <button className="ghost" onClick={() => setDist(null)}>{t('btn.resetDist')}</button>}
    </>
  )
}

function Locations({ locations, save }) {
  const { colon, t } = useI18n()
  const list = Array.isArray(locations) ? locations : Object.values(locations || {})
  const [local, setLocal] = useState(list.join('\n'))
  useEffect(() => { setLocal(list.join('\n')) }, [JSON.stringify(list)]) // eslint-disable-line
  const saveLocs = () => save({ locations: local.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 8) })
  return (
    <>
      <label>{t('lobby.locations')}</label>
      <textarea rows={4} value={local} onChange={(e) => setLocal(e.target.value)} onBlur={saveLocs} />
    </>
  )
}

function GroupInput({ value, save }) {
  const { colon, t } = useI18n()
  const [v, setV] = useState(value)
  useEffect(() => setV(value), [value])
  return (
    <>
      <label>{t('lobby.group')}</label>
      <input value={v} maxLength={30} placeholder={t('lobby.groupPh')} onChange={(e) => setV(e.target.value)} onBlur={() => { if (v.trim() !== value) save({ group: v.trim() }) }} />
    </>
  )
}
