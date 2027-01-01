// ============================================================
//  Tutoriel : une vraie partie, jouée en local avec 7 faux joueurs.
//  Le moteur du jeu tourne dans le navigateur (aucun serveur, rien n'est enregistré).
//  Un panneau en bas guide le joueur étape par étape.
// ============================================================
import { useEffect, useMemo, useRef, useState } from 'react'
import * as E from './engine'
import { publicView, privateViews } from './views'
import { composeGame } from './firebase'
import { useI18n } from './i18n'
import Game from './Game'
import End from './End'
import { go } from './App'

const ME = 'me'
const BOTS = [
  ['lina', 'Lina', 'civil', 'portebonheur'],
  ['max', 'Max', 'terroriste'],
  ['sofia', 'Sofia', 'chercheur'],
  ['yanis', 'Yanis', 'enqueteur'],
  ['chloe', 'Chloé', 'civil', 'confident'],
  ['noah', 'Noah', 'chercheur'],
  ['ines', 'Inès', 'fanatique'],
]

function newGame(myName, now) {
  const players = { [ME]: { name: myName, accountId: ME, joinedAt: 0 } }
  BOTS.forEach(([id, name], i) => { players[id] = { name, accountId: id, joinedAt: i + 1 } })
  const g = {
    code: 'local', hostId: ME, createdAt: now, status: 'lobby', players,
    settings: { roundSeconds: 300, missions: false, contact: false, decoys: false, breakSeconds: 60, lockSeconds: 0, cooldownSeconds: 0, notifDelay: false, suspicion: true, lastWords: true, vibrate: false, deadBets: true, shotDelay: 3 },
  }
  E.startGame(g, now, Math.random)
  // Partie écrite d'avance : toujours les mêmes rôles et les mêmes places
  g.players[ME].number = 1
  BOTS.forEach(([id], i) => { g.players[id].number = i + 2 })
  g.roles = { [ME]: 'journaliste' }; g.subs = {}
  BOTS.forEach(([id, , role, sub]) => { g.roles[id] = role; if (sub) g.subs[id] = sub })
  g.antibody = 'chloe'
  g.missions = {}; g.notes = {}; g.contact = {}
  return g
}

// Actions du joueur (mêmes règles que sur le serveur)
function apply(g, uid, action, body, now) {
  const t = body?.target
  if (action !== 'act') return g
  const k = body.kind
  const f = {
    shot: () => E.applyShot(g, uid, t, now), journal: () => E.applyJournal(g, uid, t, now), test: () => E.applyTest(g, uid, now),
    suspect: () => E.setSuspect(g, uid, t, now), quarantine: () => E.setQuarantineVote(g, uid, t || null, now),
    lastWords: () => E.setLastWords(g, uid, body.text, now), bet: () => E.setBet(g, uid, body.bet, now),
    minor: () => E.applyMinor(g, uid, body, now),
  }[k]
  if (!f) throw new E.GameError('err.tutoOnly')
  // Tutoriel : en manche 2, l'enquête doit viser Max (sauf si on le connaît déjà)
  const known = g.tutoJournal?.[1] === 'max'
  if (k === 'journal' && g.round === 2 && !known && t !== 'max') throw new E.GameError('err.tutoMax')
  f()
  if (k === 'journal') g.tutoJournal = { ...(g.tutoJournal || {}), [g.round]: t }
  return g
}

export default function Tutorial({ account }) {
  const { t } = useI18n()
  const [g, setG] = useState(() => newGame(account?.name || t('tu.you'), Date.now()))
  const [step, setStep] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const ref = useRef(g)
  ref.current = g
  const update = (fn) => {
    const copy = JSON.parse(JSON.stringify(ref.current))
    const now = Date.now()
    fn(copy, now)
    ref.current = copy
    setG(copy)
  }
  // Horloge locale : impacts des tirs, et le chrono ne tombe jamais à 0 pendant qu'on lit
  useEffect(() => {
    const id = setInterval(() => {
      const cur = ref.current
      if (cur.status !== 'playing') return
      const now = Date.now()
      const due = (cur.pendingShots && Object.keys(cur.pendingShots).length) || (cur.phase !== 'break' && cur.roundEndsAt - now < 60000) || (cur.phase === 'break' && cur.breakEndsAt - now < 20000)
      if (!due) return
      update((x, n) => {
        E.resolveShots(x, n)
        if (x.status !== 'playing') return
        if (x.phase !== 'break' && x.roundEndsAt - n < 60000) x.roundEndsAt = n + 180000
        if (x.phase === 'break' && x.breakEndsAt - n < 20000) x.breakEndsAt = n + 60000
      })
    }, 400)
    return () => clearInterval(id)
  }, [])

  const view = useMemo(() => composeGame(publicView(g), privateViews(g)[ME], ME), [g])
  const actFn = async (action, body) => { update((x, n) => apply(x, ME, action, body, n)) }

  const r = g.round
  const used = g.used || {}
  // Étapes : texte, condition pour passer (ou bouton), action des faux joueurs
  const STEPS = [
    { k: 'circle' },
    { k: 'power', done: () => used.journalRound?.[ME] === r, scroll: '.panel h3' },
    { k: 'secret', scroll: '.notes, .panel.notes' },
    { k: 'suspect', done: () => !!g.susp?.[r]?.[ME] },
    { k: 'shot', manual: true, enter: () => update((x, n) => { E.setVirus(x, 'max', 'lina', n); E.applyShot(x, 'max', 'ines', n) }), done: () => !E.isAlive(g, 'ines') },
    { k: 'endRound', btn: 'tu.btn.endRound', action: () => update((x, n) => E.resolveRound(x, n, { force: true })), done: () => g.phase === 'break' },
    { k: 'recap', btn: 'tu.btn.next', action: () => update((x, n) => E.endBreak(x, n, { force: true, rng: () => 0.99 })), done: () => g.round === 2 && g.phase !== 'break' },
    { k: 'test', done: () => !!used.test?.[ME] },
    g.tutoJournal?.[1] === 'max' ? { k: 'findKnown' } : { k: 'find', done: () => used.journalRound?.[ME] === 2 },
    { k: 'convince', btn: 'tu.btn.convince', action: () => update((x, n) => E.applyShot(x, 'yanis', 'max', n)), done: () => g.status === 'ended' },
    { k: 'end' },
  ]
  const S = STEPS[step] || STEPS[STEPS.length - 1]
  const canNext = !S.done || S.done()
  // Passage automatique quand la condition est remplie (sauf étapes à bouton)
  useEffect(() => {
    if (!revealed) return
    if (S.done && S.done() && !S.btn && !S.manual && step < STEPS.length - 1) { const tm = setTimeout(() => setStep(step + 1), 900); return () => clearTimeout(tm) }
    if (S.btn && S.done && S.done() && step < STEPS.length - 1) setStep(step + 1)
  }, [g, step, revealed]) // eslint-disable-line
  // Actions des faux joueurs en entrant dans une étape
  const entered = useRef({})
  useEffect(() => {
    if (!revealed || entered.current[step]) return
    entered.current[step] = true
    if (S.enter) setTimeout(S.enter, 1200)
    if (S.scroll) setTimeout(() => document.querySelector(S.scroll)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300)
  }, [step, revealed]) // eslint-disable-line

  const restart = () => { entered.current = {}; setStep(0); setRevealed(false); const x = newGame(account?.name || t('tu.you'), Date.now()); ref.current = x; setG(x) }

  return (
    <div className="tuto">
      {g.status === 'ended'
        ? <End code="local" game={view} pid={ME} local />
        : <Game code={`local-${g.createdAt}`} game={view} pid={ME} actFn={actFn} tutorial onRevealed={() => setRevealed(true)} />}
      {revealed && (
        <div className="coach" role="region" aria-label={t('tu.title')} aria-live="polite">
          <div className="coach-head"><span className="kicker">{t('tu.title')} · {step + 1}/{STEPS.length}</span><button type="button" className="link faint" onClick={() => go(null)}>{t('tu.quit')}</button></div>
          <p className="coach-text">{t(`tu.${S.k}`, { n: r })}</p>
          {S.k === 'shot' && !E.isAlive(g, 'ines') && <p className="coach-text coach-note">{t('tu.shotAfter')}</p>}
          {S.k === 'secret' && g.tutoJournal?.[1] === 'ines' && <p className="coach-text coach-note">{t('tu.secretFan')}</p>}
          {S.k === 'secret' && g.tutoJournal?.[1] === 'max' && <p className="coach-text coach-note">{t('tu.secretMax')}</p>}
          <div className="row wrap coach-btns">
            {S.btn && <button className="primary red" onClick={S.action}>{t(S.btn)}</button>}
            {!S.btn && (!S.done || S.manual) && step < STEPS.length - 1 && <button className="primary" disabled={!canNext} onClick={() => setStep(step + 1)}>{t('tu.btn.next')}</button>}
            {S.done && !S.btn && !S.manual && !canNext && <span className="muted small coach-wait">{t('tu.wait')}</span>}
            {step === STEPS.length - 1 && <><button className="primary red" onClick={restart}>{t('tu.btn.again')}</button><button onClick={() => go(null)}>{t('tu.btn.play')}</button></>}
          </div>
        </div>
      )}
    </div>
  )
}
