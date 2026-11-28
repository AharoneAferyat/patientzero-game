// ============================================================
//  Vidéo d'explication (animation ~55 s, traduite automatiquement)
//  ⚠️ À METTRE À JOUR si une règle change : textes dans i18n.js (ex.*)
//  et animations dans SCENES ci-dessous.
// ============================================================
import { useEffect, useRef, useState } from 'react'
import { useI18n, isBi } from './i18n'
import { Modal } from './ui'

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
  { key: 'e5', frames: [[0, {}], [1200, { 2: 'terro' }], [2000, { 2: 'terro', 6: 'terro' }]] },
  { key: 'e21', frames: [[0, { 1: 'me' }], [1400, { 1: 'me', 4: 'target' }], [2800, { 1: 'me', 4: 'idle', 6: 'target' }], [4200, { 1: 'terro', 6: 'terro' }]] },
  { key: 'e6', frames: [[0, {}], [1500, { 3: 'inf' }]] },
  { key: 'e7', frames: [[0, { 3: 'inf' }], [1500, { 2: 'inf', 3: 'inf', 4: 'inf' }], [3200, { 2: 'inf', 3: 'dead', 4: 'inf' }], [4800, { 1: 'inf', 2: 'dead', 3: 'dead', 4: 'dead', 5: 'inf' }]] },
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
            {labels?.[num] && (st === 'dead' || st === 'reveal') && <text x={x} y={y - 26} textAnchor="middle" className="lbl">{t(labels[num])}</text>}
            {st === 'anti' && <text x={x} y={y + 36} textAnchor="middle" className="lbl anti">{t('end.antibody')}</text>}
          </g>
        )
      })}
    </svg>
  )
}

function Center({ kind, t }) {
  if (kind === 'role') return <div className="ex-card"><div className="ex-card-inner"><span>?</span><span>{t('role.civil')}</span></div></div>
  if (kind === 'logo') return <div className="ex-center logo-mini">PATIENT <span>ZÉRO</span></div>
  if (kind === 'timer') return <div className="ex-center mono">{t('g.round', { n: 1 })}<br /><span className="big">10:00</span></div>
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

export default function Explainer({ onClose }) {
  const { t } = useI18n()
  const [idx, setIdx] = useState(0)
  const SCENE_MS = durationFor(t(`ex.${SCENES[idx].key}.d`))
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
  const ended = idx === SCENES.length - 1 && elapsed >= SCENE_MS

  return (
    <Modal onClose={onClose} wide>
      <h2>{t('ex.title')}</h2>
      <div className="ex-stage">
        <div className="ex-visual" key={scene.key}>
          <Ring states={states} labels={scene.label} t={t} />
          <Center kind={scene.center} t={t} />
        </div>
        <div className="ex-text" key={`t-${scene.key}`}>
          <div className="ex-num">{String(idx + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')}</div>
          <div className="ex-title">{t(`ex.${scene.key}.t`)}</div>
          <Desc text={t(`ex.${scene.key}.d`)} />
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
