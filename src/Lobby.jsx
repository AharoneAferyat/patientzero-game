import { useState, useEffect, useRef } from 'react'
import { api } from './firebase'
import { GESTURE_COUNT, MAX_MISSIONS_PER_POWER, gesturePool, SPOTS, activeSpots, SUBS, subPoolOf, SHOT_DELAYS, DEFAULT_SHOT_DELAY, ROLES, ROLE_ORDER, activeDistribution, defaultDistribution, validateDistribution, distTotal, MIN_PLAYERS, MAX_PLAYERS,
  roundSeconds, missionsOn, breakSeconds, lockSeconds, cooldownSeconds, opt, recommended, presetSettings, ROUND_MIN_S, ROUND_MAX_S, ROUND_STEP_S, BREAK_MAX_S, LOCK_MAX_S, COOLDOWN_MAX_S, TIME_STEP_S } from './engine'
import { useI18n } from './i18n'
import { QR, RolesSheetButton, Section, Switch, Segmented, ConfirmButton, Chip, Stepper, fmtTime } from './ui'
import { go } from './App'

export default function Lobby({ code, game, pid }) {
  const { colon, t, roleName, errText } = useI18n()
  const isHost = game.hostId === pid
  const players = Object.entries(game.players || {}).sort((a, b) => (a[1].joinedAt || 0) - (b[1].joinedAt || 0))
  const n = players.length
  const s = game.settings || {}
  const { dist, custom } = activeDistribution(game)
  const rs = roundSeconds(s)
  const mOn = missionsOn(s)
  const rec = recommended(Math.max(MIN_PLAYERS, n))
  const g0 = { settings: s }
  const fmtS = (v) => (v ? fmtTime(v * 1000) : t('set.none'))
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}${window.location.pathname}?g=${code}`
  // Un réglage changé à la main : la formule choisie n'est plus « pure »
  const save = (patch) => api('settings', { code, patch: 'preset' in patch ? patch : { ...patch, preset: null } }).catch((e) => setError(errText(e, game)))
  const readyN = Object.values(game.players || {}).filter((p) => p.ready).length
  const allReady = n >= MIN_PLAYERS && readyN >= n - 1 // l'hôte n'a pas besoin de se dire prêt
  const meReady = !!game.players?.[pid]?.ready
  const setReady = (v) => api('ready', { code, ready: v }).catch((e) => setError(errText(e, game)))
  const distErr = validateDistribution(dist, n)
  const delayLabel = (s.shotDelay ?? DEFAULT_SHOT_DELAY) === 0 ? t('lobby.instant') : `${s.shotDelay ?? DEFAULT_SHOT_DELAY} s`

  const start = async () => {
    setError(null)
    try { await api('start', { code }) } catch (e) { setError(errText(e, game)) }
  }
  const kick = (id) => api('kick', { code, target: id }).catch((e) => setError(errText(e, game)))
  const leave = async () => { try { await api('leave', { code }); go(null) } catch (e) { setError(errText(e, game)) } }
  const cancel = async () => { try { await api('cancel', { code }); go(null) } catch (e) { setError(errText(e, game)) } }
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
              <button onClick={() => go(code, true)}>{t('btn.publicScreen')}</button>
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
              <span><span className={`ready-dot ${p.ready || id === game.hostId ? 'on' : ''}`} role="img" aria-label={p.ready || id === game.hostId ? t('lobby.readyYes') : t('lobby.readyNo')} />{p.name} {id === pid ? <span className="muted">{t('lobby.you')}</span> : null}{id === game.hostId ? <span className="tag">{t('lobby.host')}</span> : null}{p.guest ? <span className="tag muted">{t('acc.guestTag')}</span> : null}</span>
              {isHost && id !== pid && <button className="tiny" onClick={() => kick(id)}>×</button>}
            </li>
          ))}
        </ul>
        <p className={`ready-count ${allReady ? 'all' : ''}`}>{t('lobby.readyN', { k: readyN + (game.players?.[game.hostId]?.ready ? 0 : 1), n })}</p>
        {!isHost && <button className={`ready-btn ${meReady ? 'on' : ''}`} aria-pressed={meReady} onClick={() => setReady(!meReady)}>{meReady ? t('lobby.imReady') : t('lobby.setReady')}</button>}
        {!isHost && <button className="ghost" onClick={leave}>{t('btn.leave')}</button>}
        {isHost && <ConfirmButton className="ghost" onConfirm={cancel}>{t('btn.cancelGame')}</ConfirmButton>}
      </div>

      {isHost ? (
        <div className="panel settings-panel">
          <h3>{t('lobby.settings')}</h3>
          <div className="field-label">{t('preset.title')}</div>
          <div className="presets">
            {['decouverte', 'classique', 'chaos'].map((k) => (
              <button key={k} type="button" className={`preset ${s.preset === k ? 'sel' : ''}`} aria-pressed={s.preset === k} onClick={() => save(presetSettings(k, Math.max(MIN_PLAYERS, n)))}>
                <b>{t(`preset.${k}`)}</b><small>{t(`preset.${k}.d`)}</small>
              </button>
            ))}
          </div>
          <p className="muted small">{s.preset ? t('preset.active', { p: t(`preset.${s.preset}`) }) : t('preset.custom')}</p>
          <Section title={t('set.rhythm')} summary={`${fmtTime(rs * 1000)} · ${t('set.breakShort', { s: fmtS(breakSeconds(s)) })} · ${delayLabel}`}>
            <Stepper label={t('set.roundLen')} value={rs} min={ROUND_MIN_S} max={ROUND_MAX_S} step={ROUND_STEP_S} format={(v) => fmtTime(v * 1000)} onChange={(v) => save({ roundSeconds: v })}
              rec={[rec.roundMin, rec.roundMax]} recLabel={t('set.recRound', { n: Math.max(MIN_PLAYERS, n), a: fmtTime(rec.roundMin * 1000), b: fmtTime(rec.roundMax * 1000) })} />
            <Stepper label={t('set.break')} hint={t('set.break.d')} value={breakSeconds(s)} min={0} max={BREAK_MAX_S} step={TIME_STEP_S} format={fmtS} onChange={(v) => save({ breakSeconds: v })}
              rec={[rec.breakSeconds, rec.breakSeconds]} recLabel={t('set.rec', { v: fmtS(rec.breakSeconds) })} />
            <Stepper label={t('set.lock')} hint={t('set.lock.d')} value={lockSeconds(s)} min={0} max={LOCK_MAX_S} step={TIME_STEP_S} format={fmtS} onChange={(v) => save({ lockSeconds: v })}
              rec={[rec.lockSeconds, rec.lockSeconds]} recLabel={t('set.rec', { v: fmtS(rec.lockSeconds) })} />
            <Stepper label={t('set.cooldown')} hint={t('set.cooldown.d')} value={cooldownSeconds(s)} min={0} max={COOLDOWN_MAX_S} step={TIME_STEP_S} format={fmtS} onChange={(v) => save({ cooldownSeconds: v })}
              rec={[rec.cooldownSeconds, rec.cooldownSeconds]} recLabel={t('set.rec', { v: fmtS(rec.cooldownSeconds) })} />
            <Switch label={t('set.notifDelay')} hint={t('set.notifDelay.d')} value={opt(g0, 'notifDelay')} onChange={(v) => save({ notifDelay: v })} />
            <div className="field-label">{t('lobby.shotDelay')}</div>
            <Segmented value={s.shotDelay ?? DEFAULT_SHOT_DELAY} onChange={(v) => save({ shotDelay: v })} options={SHOT_DELAYS.map((d) => [d, d === 0 ? t('lobby.instant') : `${d} s`])} />
            <p className="muted small">{t('lobby.shotDelay.d')}</p>
            <button type="button" className="rec-apply" onClick={() => save({ roundSeconds: rec.roundSeconds, breakSeconds: rec.breakSeconds, lockSeconds: rec.lockSeconds, cooldownSeconds: rec.cooldownSeconds, missions: rec.missions, missionsPerPower: rec.missionsPerPower })}>{t('set.applyRec', { n: Math.max(MIN_PLAYERS, n) })}</button>
          </Section>
          <Section title={t('lobby.roles')} summary={`${n} · ${custom ? t('set.custom') : t('set.auto')}`}>
            <RoleChips dist={dist} />
            <DistEditor dist={dist} n={n} custom={custom} save={save} />
            <SubPool settings={s} save={save} />
          </Section>
          <Section title={t('set.missions')} summary={!mOn ? t('set.noMissions') : `${t('lobby.gestCount', { n: gesturePool(s).length })} · ${s.missionsPerPower || 1}/${t('set.power')}${activeSpots(s).length ? ` · ${t('set.spotsN', { n: activeSpots(s).length })}` : ''}`}>
            <Switch label={t('set.missionsOn')} hint={mOn ? t('set.missionsOn.d') : t('set.noMissions.d')} value={mOn} onChange={(v) => save({ missions: v })} />
            <div className={`rec-badge inline ${mOn === rec.missions ? 'ok' : ''}`}>{t('set.rec', { v: rec.missions ? t('yes') : t('no') })}</div>
            {mOn && (
              <>
                <MissionsEditor settings={s} save={save} />
                <SpotsEditor spots={s.spots} save={save} />
                <Switch label={t('set.knownMissions')} hint={t('set.knownMissions.d')} value={opt(g0, 'knownMissions')} onChange={(v) => save({ knownMissions: v })} />
                {opt(g0, 'knownMissions') && (
                  <>
                    <Segmented value={s.knownMissionsMode === 'pool' ? 'pool' : 'game'} onChange={(v) => save({ knownMissionsMode: v })} options={[['game', t('set.kmGame')], ['pool', t('set.kmPool')]]} />
                    <p className="muted small">{s.knownMissionsMode === 'pool' ? t('set.kmPool.d') : t('set.kmGame.d')}</p>
                  </>
                )}
                <Switch label={t('set.decoys')} hint={t('set.decoys.d')} value={!!s.decoys} onChange={(v) => save({ decoys: v })} />
              </>
            )}
          </Section>
          <Section title={t('set.fun')} summary={['suspicion', 'lastWords', 'vibrate', 'quarantine', 'events', 'ghosts', 'deadSee', 'enqPlus'].filter((k) => opt(g0, k)).map((k) => t(`opt.${k}.short`)).join(' · ') || '—'}>
            {['suspicion', 'lastWords', 'vibrate', 'quarantine', 'events', 'ghosts', 'deadSee', 'enqPlus'].map((k) => (
              <Switch key={k} label={t(`opt.${k}`)} hint={t(`opt.${k}.d`)} value={opt(g0, k)} onChange={(v) => save({ [k]: v })} />
            ))}
          </Section>
          <Section title={t('set.options')} summary={[s.bilingual && 'FR + EN', s.contact && t('set.contactShort'), s.deadBets && t('set.betsShort'), s.survivalBonus && t('set.survShort')].filter(Boolean).join(' · ') || '—'}>
            <Switch label={t('set.bilingual')} hint={t('set.bilingual.d')} value={!!s.bilingual} onChange={(v) => save({ bilingual: v })} />
            <Switch label={t('set.contact')} hint={t('set.contact.d')} value={!!s.contact} onChange={(v) => save({ contact: v })} />
            <Switch label={t('set.bets')} hint={t('set.bets.d')} value={!!s.deadBets} onChange={(v) => save({ deadBets: v })} />
            <Switch label={t('set.surv')} hint={t('set.surv.d')} value={!!s.survivalBonus} onChange={(v) => save({ survivalBonus: v })} />
            <GroupInput value={s.group || ''} save={save} />
            <PlaylistInput value={s.playlist || ''} save={save} />
          </Section>
          {distErr && n >= MIN_PLAYERS && <p className="warn">{t(distErr.key, distErr.params)}</p>}
          <RolesSheetButton game={game} />
        </div>
      ) : (
        <div className="panel">
          <h3>{t('lobby.settings')}</h3>
          <div className="tiles">
            <div className="tile"><span>{t('set.roundLen')}</span><b>{fmtTime(rs * 1000)}</b></div>
            <div className="tile"><span>{t('set.break')}</span><b>{fmtS(breakSeconds(s))}</b></div>
            <div className="tile"><span>{t('set.missions')}</span><b>{mOn ? t('yes') : t('no')}</b></div>
            <div className="tile"><span>{t('lobby.shotDelay')}</span><b>{delayLabel}</b></div>
            {['suspicion', 'lastWords', 'quarantine', 'events', 'ghosts', 'deadSee', 'enqPlus', 'knownMissions'].filter((k) => opt(g0, k)).map((k) => <div key={k} className="tile"><span>{t(`opt.${k}.short`)}</span><b>{t('yes')}</b></div>)}
            <div className="tile"><span>{t('set.bilingual')}</span><b>{s.bilingual ? t('yes') : t('no')}</b></div>
            <div className="tile"><span>{t('set.contact')}</span><b>{s.contact ? t('yes') : t('no')}</b></div>
            <div className="tile"><span>{t('set.bets')}</span><b>{s.deadBets ? t('yes') : t('no')}</b></div>
            <div className="tile"><span>{t('set.surv')}</span><b>{s.survivalBonus ? t('yes') : t('no')}</b></div>
          </div>
          <RoleChips dist={dist} />
          {mOn && activeSpots(s).length > 0 && <div className="chips">{activeSpots(s).map((k) => <span key={k} className="chip-s"><b>{t(`spotN.${k}`)}</b> {s.spots[k]}</span>)}</div>}
          {s.group && <p className="muted small">{t('lobby.sGroup', { g: s.group })}</p>}
          <RolesSheetButton game={game} />
        </div>
      )}

      {isHost ? (
        <>
          <button className={`primary red big ${allReady ? 'pulse' : ''}`} disabled={n < MIN_PLAYERS || n > MAX_PLAYERS || !!distErr} onClick={start}>{allReady ? t('btn.startReady') : t('btn.start')}</button>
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
      <div className="field-label">{t('lobby.subs')}</div>
      <p className="muted small">{t('lobby.subs.d')}</p>
      <div className="sub-pool">
        {SUBS.map((x) => (
          <Chip key={x} title={t(`sub.${x}.p`)} label={t(`sub.${x}`)} value={pool.includes(x)} onChange={() => toggle(x)} />
        ))}
      </div>
    </>
  )
}

// Rôles en jeu sous forme d'étiquettes colorées
function RoleChips({ dist }) {
  const { roleName } = useI18n()
  return <div className="chips">{ROLE_ORDER.filter((r) => dist[r] > 0).map((r) => <span key={r} className="chip-s" style={{ '--rc': ROLES[r].color }}><span className="swatch" style={{ background: ROLES[r].color }} />{dist[r]} × {roleName(r)}</span>)}</div>
}


function DistEditor({ dist, n, custom, save }) {
  const { colon, t, roleName } = useI18n()
  const setDist = (d) => save({ customDist: d })
  const change = (r, delta) => { const d = { ...defaultDistribution(n), ...dist }; d[r] = Math.max(0, (Number(d[r]) || 0) + delta); setDist(d) }
  const [open, setOpen] = useState(custom)
  if (!open) return <button type="button" className="ghost" onClick={() => setOpen(true)}>{t('set.customize')}</button>
  return (
    <>
      <div className="field-label">{t('set.customize')}</div>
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

// Gestes des missions : base (décochables) + ajoutés à la main ; nombre de missions par pouvoir
function MissionsEditor({ settings, save }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [txt, setTxt] = useState('')
  const off = (Array.isArray(settings.gestures?.off) ? settings.gestures.off : Object.values(settings.gestures?.off || {})).map(Number)
  const custom = Array.isArray(settings.gestures?.custom) ? settings.gestures.custom : Object.values(settings.gestures?.custom || {})
  const setG = (patch) => save({ gestures: { off, custom, ...patch } })
  const per = settings.missionsPerPower || 1
  return (
    <>
      <div className="field-label">{t('lobby.perPower')}</div>
      <Segmented value={per} onChange={(v) => save({ missionsPerPower: v })} options={Array.from({ length: MAX_MISSIONS_PER_POWER }, (_, i) => [i + 1, String(i + 1)])} />
      <p className="muted small">{t('lobby.perPower.d')}</p>
      <button className="ghost" onClick={() => setOpen(!open)}>{t('lobby.gestures')} ({t('lobby.gestCount', { n: gesturePool(settings).length })}) {open ? '▲' : '▼'}</button>
      {open && (
        <div className="gest-edit">
          <p className="muted small">{t('lobby.gestures.d')}</p>
          {Array.from({ length: GESTURE_COUNT }, (_, i) => i).map((i) => (
            <Switch key={i} label={(() => { const g = t(`gest.${i}`); return g.charAt(0).toUpperCase() + g.slice(1) })()} value={!off.includes(i)} onChange={() => setG({ off: off.includes(i) ? off.filter((x) => x !== i) : [...off, i] })} />
          ))}
          <div className="gest-custom-title">{t('lobby.gestCustom')}</div>
          {custom.map((c, i) => (
            <div key={i} className="gest-custom"><span>{c}</span><button className="tiny" onClick={() => setG({ custom: custom.filter((_, j) => j !== i) })}>×</button></div>
          ))}
          <div className="row">
            <input id="pz-gest-new" name="pz-gest-new" value={txt} maxLength={80} placeholder={t('lobby.gestPh')} onChange={(e) => setTxt(e.target.value)} />
            <button disabled={!txt.trim() || custom.length >= 30} onClick={() => { setG({ custom: [...custom, txt.trim()] }); setTxt('') }}>{t('lobby.gestAdd')}</button>
          </div>
        </div>
      )}
    </>
  )
}

// Lieux du jeu : l'hôte associe chaque lieu à un endroit de la pièce
function SpotsEditor({ spots, save }) {
  const { t } = useI18n()
  const [local, setLocal] = useState(spots || {})
  useEffect(() => setLocal(spots || {}), [JSON.stringify(spots || {})]) // eslint-disable-line
  return (
    <>
      <div className="field-label">{t('lobby.spots')}</div>
      <p className="muted small">{t('lobby.spots.d')}</p>
      <div className="spots-edit">
        {SPOTS.map((k) => (
          <div key={k} className="spot-row">
            <span className="spot-name">{t(`spotN.${k}`)}<small>{t(`spotU.${k}`)}</small></span>
            <input id={`pz-spot-${k}`} name={`pz-spot-${k}`} value={local[k] || ''} maxLength={40} placeholder={t('lobby.spotPh')}
              onChange={(e) => setLocal({ ...local, [k]: e.target.value })} onBlur={() => { if ((local[k] || '') !== ((spots || {})[k] || '')) save({ spots: local }) }} />
          </div>
        ))}
      </div>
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
      <label htmlFor="pz-lobby-1">{t('lobby.locations')}</label>
      <textarea id="pz-lobby-1" name="pz-lobby-1" rows={4} value={local} onChange={(e) => setLocal(e.target.value)} onBlur={saveLocs} />
    </>
  )
}

// Playlist de la soirée (QR code affiché sur l'écran public avant la partie)
function PlaylistInput({ value, save }) {
  const { t } = useI18n()
  const [v, setV] = useState(value)
  useEffect(() => setV(value), [value])
  return (
    <>
      <label htmlFor="pz-lobby-pl">{t('lobby.playlist')}</label>
      <input id="pz-lobby-pl" name="pz-lobby-pl" value={v} maxLength={300} placeholder="https://open.spotify.com/playlist/…" onChange={(e) => setV(e.target.value)} onBlur={() => { if (v.trim() !== value) save({ playlist: v.trim() }) }} />
      <p className="muted small">{t('lobby.playlist.d')}</p>
    </>
  )
}

function GroupInput({ value, save }) {
  const { colon, t } = useI18n()
  const [v, setV] = useState(value)
  useEffect(() => setV(value), [value])
  return (
    <>
      <label htmlFor="pz-lobby-2">{t('lobby.group')}</label>
      <input id="pz-lobby-2" name="pz-lobby-2" value={v} maxLength={30} placeholder={t('lobby.groupPh')} onChange={(e) => setV(e.target.value)} onBlur={() => { if (v.trim() !== value) save({ group: v.trim() }) }} />
    </>
  )
}
