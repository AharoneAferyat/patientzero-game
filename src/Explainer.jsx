// ============================================================
//  Vidéo d'explication (animation ~55 s, traduite automatiquement)
//  ⚠️ À METTRE À JOUR si une règle change : textes dans i18n.js (ex.*)
//  et animations dans SCENES ci-dessous.
// ============================================================
import { useEffect, useRef, useState } from 'react'
import { useI18n, isBi, plain } from './i18n'
import { activeDistribution, subPoolOf, missionsOn, roundSeconds, ROLE_ORDER } from './engine'
import { Modal, fmtTime } from './ui'

const N = 8
// Durée d'une scène selon la longueur du texte à lire (5,5 à 10 s)
const durationFor = (text) => Math.max(5500, Math.min(isBi(text) ? 15000 : 10000, 3000 + text.length * 32))
// États des pastilles : idle | me | nb (voisin) | inf | dead | shield | terro | target | anti | research | reveal | neutral
// Chaque scène = étapes [délai ms, { numéro: état }] + élément central facultatif
const SCENES = [
  { key: 'e1', frames: [[0, {}]], center: 'logo' },
  { key: 'e2', frames: [[0, {}], [1500, { 4: 'me' }], [2700, { 4: 'me', 3: 'nb', 5: 'nb' }]] },
  { key: 'e3', frames: [[0, {}], [1200, { 1: 'me' }]], center: 'role' },
  { key: 'e4', frames: [[0, {}]], center: 'timer' },
  { key: 'e22', frames: [[0, {}], [1400, { 3: 'dead' }], [2600, { 3: 'dead', 2: 'inf', 4: 'inf' }]], label: { 3: 'role.civil' }, center: 'recap' },
  { key: 'e5', frames: [[0, {}], [1200, { 2: 'terro' }], [2000, { 2: 'terro', 6: 'terro' }]] },
  { key: 'e21', frames: [[0, { 1: 'me' }], [1400, { 1: 'me', 4: 'target' }], [2800, { 1: 'me', 4: 'idle', 6: 'target' }], [4200, { 1: 'terro', 6: 'terro' }]] },
  { key: 'e6', frames: [[0, {}], [1500, { 3: 'inf' }]] },
  { key: 'e7', frames: [[0, { 3: 'target' }], [1500, { 2: 'inf', 3: 'inf', 4: 'inf' }], [3200, { 1: 'inf', 2: 'inf', 3: 'dead', 4: 'inf', 5: 'inf' }], [4800, { 8: 'inf', 1: 'inf', 2: 'dead', 3: 'dead', 4: 'dead', 5: 'inf', 6: 'inf' }]] },
  { key: 'e8', frames: [[0, { 3: 'inf' }], [1500, { 3: 'inf', 4: 'shield' }], [3000, { 2: 'inf', 3: 'inf', 4: 'shield' }], [4500, { 2: 'inf', 3: 'dead', 4: 'idle' }]] },
  { key: 'e9', frames: [[0, {}], [1200, { 5: 'inf' }], [3200, { 5: 'anti' }]] },
  { key: 'e10', frames: [[0, {}], [1200, { 6: 'target' }], [2600, { 6: 'dead' }]], label: { 6: 'role.civil' } },
  { key: 'e11', frames: [[0, { 1: 'me' }], [1400, { 1: 'me', 6: 'target' }], [2800, { 1: 'me', 6: 'reveal' }]], label: { 6: 'role.terroriste' } },
  { key: 'e12', frames: [[0, { 1: 'research', 2: 'research' }], [1600, { 1: 'research', 2: 'research', 7: 'target' }], [3000, { 1: 'research', 2: 'research', 5: 'anti' }]] },
  { key: 'e13', frames: [[0, {}], [1200, { 4: 'neutral' }], [2200, { 4: 'neutral', 7: 'neutral' }]] },
  { key: 'e19', frames: [[0, {}], [800, { 1: 'neutral', 3: 'neutral', 5: 'neutral', 7: 'neutral' }], [1800, { 1: 'neutral', 2: 'neutral', 3: 'neutral', 4: 'neutral', 5: 'neutral', 6: 'neutral', 7: 'neutral', 8: 'neutral' }]] },
  { key: 'e20', frames: [[0, {}], [1200, { 2: 'shield' }], [2400, { 2: 'shield', 6: 'target' }], [3600, { 2: 'shield', 6: 'idle' }]] },
  { key: 'e14', frames: [[0, {}]], center: 'test' },
  { key: 'e15', frames: [[0, {}], [1500, { 2: 'target' }]], center: 'mission' },
  { key: 'e16', frames: [[0, {}], [1000, { 3: 'dead' }]], label: { 3: 'role.chercheur' }, center: 'silence' },
  { key: 'e17', frames: [[0, { 2: 'terro', 6: 'terro' }], [1500, { 2: 'dead', 6: 'dead' }]], center: 'win' },
  { key: 'e18', frames: [[0, {}]], center: 'logo' },
]

function Ring({ states, labels, t }) {
  const size = 300, c = size / 2, R = 110
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="ex-ring">
      <circle cx={c} cy={c} r={R} className="ring" />
      {Array.from({ length: N }, (_, i) => {
        const num = i + 1
        const a = (i / N) * Math.PI * 2 - Math.PI / 2
        const x = c + R * Math.cos(a), y = c + R * Math.sin(a)
        const st = states[num] || 'idle'
        return (
          <g key={num} className={`ex-node st-${st}`} style={{ animationDelay: `${i * 90}ms` }}>
            {st === 'shield' && <circle cx={x} cy={y} r={27} className="shield" />}
            {st === 'target' && <g className="crosshair"><circle cx={x} cy={y} r={28} /><path d={`M${x - 36} ${y}H${x - 20}M${x + 20} ${y}H${x + 36}M${x} ${y - 36}V${y - 20}M${x} ${y + 20}V${y + 36}`} /></g>}
            <circle cx={x} cy={y} r={18} className="dot" />
            {st === 'dead'
              ? <path d={`M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}`} className="cross" />
              : <text x={x} y={y + 5} textAnchor="middle">{num}</text>}
            {labels?.[num] && (st === 'dead' || st === 'reveal') && <text x={x} y={y - 26} textAnchor="middle" className="lbl">{plain(t(labels[num]))}</text>}
            {st === 'anti' && <text x={x} y={y + 36} textAnchor="middle" className="lbl anti">{plain(t('end.antibody'))}</text>}
          </g>
        )
      })}
    </svg>
  )
}

function Center({ kind, t: t0 }) {
  // Une seule langue au centre du dessin (pas la place pour deux)
  const t = (...a) => plain(t0(...a))
  if (kind === 'role') return <div className="ex-card"><div className="ex-card-inner"><span>?</span><span>{t('role.civil')}</span></div></div>
  if (kind === 'logo') return <div className="ex-center logo-mini">PATIENT <span>ZERO</span></div>
  if (kind === 'timer') return <div className="ex-center mono">{t('g.round', { n: 1 })}<br /><span className="big">5:00</span></div>
  if (kind === 'recap') return <div className="ex-center mono">{t('ph.break')}<br /><span className="big">1:00</span></div>
  if (kind === 'test') return <div className="ex-center mono">TEST<br /><span className="small">1×</span></div>
  if (kind === 'mission') return <div className="ex-center mono red">{t('g.mission')}</div>
  if (kind === 'silence') return <div className="ex-center mono">— — —</div>
  if (kind === 'win') return <div className="ex-center">{t('camp.civils')}<br /><span className="red small">vs</span><br />{t('camp.terroristes')}</div>
  return null
}

function Desc({ text }) {
  if (isBi(text)) return <><Desc text={text.v[text.first]} /><div className="bi-2 block"><Desc text={text.v[text.first === 'fr' ? 'en' : 'fr']} /></div></>
  const lines = text.split('\n')
  const bullets = lines.filter((l) => l.startsWith('• '))
  const plain = lines.filter((l) => !l.startsWith('• '))
  return (
    <>
      {plain.map((l, i) => <p key={i}>{l}</p>)}
      {bullets.length > 0 && <ul>{bullets.map((l, i) => <li key={i}>{l.slice(2)}</li>)}</ul>}
    </>
  )
}

// En partie, la vidéo s'adapte : une scène « Ta partie » et seulement les rôles / options présents
function scenesFor(game, t, roleName) {
  if (!game) return SCENES
  const n = Object.keys(game.players || {}).length
  const { dist } = activeDistribution(game)
  const pool = subPoolOf(game.settings)
  const has = (r) => (dist[r] || 0) > 0
  const groups = (has('terroriste') && (dist.terroriste + (dist.complice || 0)) >= 2) || (dist.chercheur || 0) >= 2 || pool.includes('jumeau')
  const rolesTxt = ROLE_ORDER.filter(has).map((r) => `• ${dist[r]} × ${roleName(r)}`).join('\n')
  const big = ['medecin', 'garde', 'temoin', 'complice'].filter(has)
  const intro = { key: 'eGame', frames: [[0, {}]], center: 'logo', title: t('ex.game.t'), text: `${t('ex.game.d', { n, m: fmtTime(roundSeconds(game.settings) * 1000) })}\n${rolesTxt}` }
  const out = []
  for (const sc of SCENES) {
    if (sc.key === 'e21' && !(game.settings?.contact && groups)) continue
    if (sc.key === 'e6' && (dist.terroriste || 0) <= 1) { out.push({ ...sc, text: t('ex.e6.dSolo') }); continue }
    if (sc.key === 'e3') {
      // Qui doit se retrouver dans CETTE partie
      const who = []
      if ((dist.terroriste || 0) + (dist.complice || 0) >= 2) who.push(dist.complice ? t('ex.who.tc') : t('ex.who.t'))
      if ((dist.chercheur || 0) >= 2) who.push(t('ex.who.r'))
      if ((dist.civil || 0) >= 2 && pool.includes('jumeau')) who.push(t('ex.who.j'))
      const list = who.map(plain).join(', ')
      const text = !who.length ? t('ex.e3.dNone') : game.settings?.contact ? t('ex.e3.dOn2', { list }) : t('ex.e3.dOff2', { list })
      out.push({ ...sc, text }); continue
    }
    if (sc.key === 'e15' && !missionsOn(game.settings)) continue
    if (sc.key === 'e22' && !game.settings?.breakSeconds && game.settings?.breakSeconds !== undefined) continue
    if (sc.key === 'e11' && !has('journaliste')) continue
    if (sc.key === 'e12' && !has('chercheur')) continue
    if (sc.key === 'e13' && !has('enqueteur') && !has('fanatique')) continue
    if (sc.key === 'e19') {
      if (!has('civil') || !pool.length) continue
      out.push({ ...sc, text: t('ex.game.subs', { list: pool.map((x) => t(`sub.${x}`)).join(', ') }) }); continue
    }
    if (sc.key === 'e20') {
      if (!big.length) continue
      out.push({ ...sc, title: t('ex.game.bigT'), text: big.map((r) => `• ${roleName(r)} : ${t(`role.${r}.p`)}`).join('\n') }); continue
    }
    out.push(sc)
    if (sc.key === 'e1') out.push(intro)
  }
  return out
}

export default function Explainer({ onClose, game = null }) {
  const { t, roleName } = useI18n()
  const SCENES = scenesFor(game, t, roleName)
  const [idx, setIdx] = useState(0)
  const textOf = (sc) => sc.text || t(`ex.${sc.key}.d`)
  const [extraMs, setExtraMs] = useState(0)
  const SCENE_MS = durationFor(textOf(SCENES[idx])) + extraMs
  const [elapsed, setElapsed] = useState(0)
  const [playing, setPlaying] = useState(true)
  const last = useRef(performance.now())

  useEffect(() => {
    let raf
    const loop = (now) => {
      const dt = now - last.current; last.current = now
      if (playing) {
        setElapsed((e) => {
          const ne = e + dt
          if (ne >= SCENE_MS) {
            setIdx((i) => { if (i < SCENES.length - 1) return i + 1; setPlaying(false); return i })
            return idx < SCENES.length - 1 ? 0 : SCENE_MS
          }
          return ne
        })
      }
      raf = requestAnimationFrame(loop)
    }
    last.current = performance.now()
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [playing, idx])

  const scene = SCENES[idx]
  const states = scene.frames.filter(([ms]) => elapsed >= ms).pop()?.[1] || {}
  const go = (i) => { setIdx(Math.max(0, Math.min(SCENES.length - 1, i))); setElapsed(0); setPlaying(true) }
  // Petit écran : si le texte de la scène dépasse, il défile tout seul pendant la scène (on peut aussi le faire défiler au doigt)
  const textRef = useRef(null)
  const setExtra = setExtraMs // temps de lecture en plus quand le texte dépasse
  useEffect(() => {
    const el = textRef.current
    if (el) { el.scrollTop = 0; const over = el.scrollHeight - el.clientHeight; setExtra(over > 4 ? Math.min(6000, over * 25) : 0) }
  }, [idx])
  useEffect(() => {
    const el = textRef.current
    if (!el || !playing) return
    const over = el.scrollHeight - el.clientHeight
    if (over <= 4) return
    const k = Math.max(0, Math.min(1, (elapsed / SCENE_MS - 0.2) / 0.65))
    el.scrollTop = over * k
  }, [elapsed]) // eslint-disable-line
  const ended = idx === SCENES.length - 1 && elapsed >= SCENE_MS

  return (
    <Modal onClose={onClose} wide>
      <h2>{t('ex.title')}</h2>
      <div className="ex-stage">
        <div className="ex-visual" key={scene.key}>
          <Ring states={states} labels={scene.label} t={t} />
          <Center kind={scene.center} t={t} />
        </div>
        <div className="ex-text" key={`t-${scene.key}`} ref={textRef}>
          <div className="ex-num">{String(idx + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')}</div>
          <div className="ex-title">{scene.title || t(`ex.${scene.key}.t`)}</div>
          <Desc text={textOf(scene)} />
        </div>
      </div>
      <div className="ex-progress">
        {SCENES.map((s, i) => (
          <button key={s.key} className="seg" onClick={() => go(i)} aria-label={`${i + 1}`}>
            <span style={{ width: i < idx ? '100%' : i === idx ? `${(elapsed / SCENE_MS) * 100}%` : '0%' }} />
          </button>
        ))}
      </div>
      <div className="row">
        <button onClick={() => go(idx - 1)} disabled={idx === 0}>{t('ex.prev')}</button>
        {ended
          ? <button className="primary" onClick={() => go(0)}>{t('ex.replay')}</button>
          : <button className="primary" onClick={() => setPlaying(!playing)}>{playing ? t('ex.pause') : t('ex.play')}</button>}
        <button onClick={() => go(idx + 1)} disabled={idx === SCENES.length - 1}>{t('ex.next')}</button>
      </div>
    </Modal>
  )
}
