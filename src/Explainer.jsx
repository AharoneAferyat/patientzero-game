// ============================================================
//  Vidéo d'explication (animation ~55 s, traduite automatiquement)
//  ⚠️ À METTRE À JOUR si une règle change : textes dans i18n.js (ex.*)
//  et animations dans SCENES ci-dessous.
// ============================================================
import { useEffect, useRef, useState } from 'react'
import { useI18n } from './i18n'
import { Modal } from './ui'

const SCENE_MS = 6000
const N = 8
// États des pastilles : idle | inf (infecté) | dead | shield (antidote) | terro | target | anti (anticorps) | research
// Chaque scène = liste d'étapes [délai ms, { numéro: état }] + contenu central
const SCENES = [
  { key: 's1', frames: [[0, {}]], center: 'numbers' },
  { key: 's2', frames: [[0, {}], [1200, { 1: 'me' }]], center: 'role' },
  { key: 's3', frames: [[0, {}], [1500, { 3: 'inf' }]] },
  { key: 's4', frames: [[0, { 3: 'inf' }], [1300, { 2: 'inf', 3: 'inf', 4: 'inf' }], [2800, { 2: 'inf', 3: 'dead', 4: 'inf' }], [4200, { 1: 'inf', 2: 'dead', 3: 'dead', 4: 'dead', 5: 'inf' }]] },
  { key: 's5', frames: [[0, { 3: 'inf' }], [1300, { 3: 'inf', 4: 'shield' }], [2800, { 2: 'inf', 3: 'inf', 4: 'shield' }], [4300, { 2: 'inf', 3: 'dead', 4: 'idle' }]] },
  { key: 's6', frames: [[0, {}], [1200, { 6: 'target' }], [2600, { 6: 'dead' }]], label: { 6: 'role.civil' } },
  { key: 's7', frames: [[0, { 2: 'terro', 7: 'terro' }], [1600, { 2: 'dead', 7: 'terro' }], [3000, { 2: 'dead', 7: 'dead' }], [4300, { 2: 'dead', 7: 'dead', 5: 'anti', 1: 'research' }]], center: 'civils' },
  { key: 's8', frames: [[0, { 2: 'terro' }], [1500, { 1: 'dead', 3: 'dead', 4: 'dead', 2: 'terro' }], [3000, { 1: 'dead', 3: 'dead', 4: 'dead', 6: 'dead', 7: 'dead', 8: 'dead', 2: 'terro', 5: 'anti' }]], center: 'terro' },
  { key: 's9', frames: [[0, {}]], center: 'logo' },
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
            {labels?.[num] && st === 'dead' && <text x={x} y={y - 26} textAnchor="middle" className="lbl">{t(labels[num])}</text>}
            {st === 'anti' && <text x={x} y={y + 36} textAnchor="middle" className="lbl anti">{t('end.antibody')}</text>}
          </g>
        )
      })}
    </svg>
  )
}

function Center({ kind, t }) {
  if (kind === 'role') return <div className="ex-card"><div className="ex-card-inner"><span>?</span><span>{t('role.civil')}</span></div></div>
  if (kind === 'civils') return <div className="ex-center">{t('camp.civils')}</div>
  if (kind === 'terro') return <div className="ex-center red">{t('camp.terroristes')}</div>
  if (kind === 'logo') return <div className="ex-center logo-mini">PATIENT <span>ZÉRO</span></div>
  return null
}

export default function Explainer({ onClose }) {
  const { t } = useI18n()
  const [idx, setIdx] = useState(0)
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
          <p>{t(`ex.${scene.key}.d`)}</p>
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
