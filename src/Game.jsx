import { useState } from 'react'
import { mutateGame, serverNow, useNow, useAutoResolve } from './firebase'
import { ROLES, byNumber, isAlive, applyShot, applyJournal, applyTest, setVirus, setAntidote, setResearch, setBet, pauseGame, resumeGame, stopGame, resolveRound } from './engine'
import { useI18n } from './i18n'
import { Timer, Circle, Feed, Notes, ConfirmButton } from './ui'

export default function Game({ code, game, pid }) {
  const { colon, t, errText } = useI18n()
  const now = useNow()
  useAutoResolve(code, game, now)
  const [msg, setMsg] = useState(null)
  const me = game.players[pid]
  const isHost = game.hostId === pid

  const act = async (fn) => {
    setMsg(null)
    try { await mutateGame(code, (g) => fn(g, serverNow())); return true } catch (e) { setMsg(errText(e, game)); return false }
  }

  return (
    <div className="page">
      <div className="sticky-top">
        <Timer game={game} now={now} />
        <div className="me-line">n°{me.number} · {me.name} {me.alive ? '' : `· ${t('g.dead')}`}</div>
      </div>
      <RoleCard game={game} pid={pid} />
      {msg && <p className="error" onClick={() => setMsg(null)}>{msg}</p>}
      {me.alive ? <Actions game={game} pid={pid} act={act} /> : <DeadPanel game={game} pid={pid} act={act} />}
      <Notes game={game} pid={pid} />
      <Feed game={game} />
      <div className="panel"><h3>{t('g.circle')}</h3><Circle game={game} me={pid} /></div>
      {isHost && <HostControls game={game} act={act} />}
    </div>
  )
}

function RoleCard({ game, pid }) {
  const { colon, t, roleName, campName, playerLabel } = useI18n()
  const [show, setShow] = useState(false)
  const role = game.roles?.[pid]
  const R = ROLES[role]
  if (!R) return null
  const allies = (role === 'terroriste' || role === 'chercheur')
    ? Object.keys(game.players).filter((id) => id !== pid && game.roles[id] === role) : []
  return (
    <div className={`panel role-card ${show ? 'open' : ''}`} style={{ '--rc': R.color }} onClick={() => setShow(!show)}>
      {!show ? <p className="center">{t('g.tapRole')} <span className="muted">{t('g.secretly')}</span></p> : (
        <>
          <div className="role-band"><span className="role-title">{roleName(role)}</span><span className="role-camp">{t('g.camp', { c: campName(R.camp) })}</span></div>
          <div className="role-body">
            <p>{t(`role.${role}.p`)}</p>
            <p><b>{t('g.goal')}</b>{colon}{t(`role.${role}.o`)}</p>
            {allies.length > 0 && <p><b>{role === 'terroriste' ? t('g.allyT') : t('g.allyR')}</b>{colon}{allies.map((id) => playerLabel(game, id)).join(', ')}</p>}
            <p className="muted center">{t('g.tapHide')}</p>
          </div>
        </>
      )}
    </div>
  )
}

function targetsOf(game, pid, { allowSelf = false } = {}) {
  return byNumber(game).filter((id) => isAlive(game, id) && (allowSelf || id !== pid))
}

function ActionCard({ game, title, desc, mission, status, targets, onConfirm, buttonLabel, available = true }) {
  const { colon, t, playerLabel } = useI18n()
  const [step, setStep] = useState('idle') // idle | target | confirm
  const [target, setTarget] = useState(null)
  const reset = () => { setStep('idle'); setTarget(null) }
  const needTarget = !!targets
  return (
    <div className={`action ${available ? '' : 'done'}`}>
      <div className="action-head"><b>{title}</b>{status && <span className="badge">{status}</span>}</div>
      {desc && <p className="muted">{desc}</p>}
      {available && step === 'idle' && <button onClick={() => setStep(needTarget ? 'target' : 'confirm')}>{buttonLabel || t('btn.chooseTarget')}</button>}
      {step === 'target' && (
        <>
          <div className="targets">
            {targets.map((id) => (
              <button key={id} className={target === id ? 'sel' : ''} onClick={() => { setTarget(id); setStep('confirm') }}>
                <span className="tnum">{game.players[id].number}</span> {game.players[id].name}
              </button>
            ))}
          </div>
          <button className="ghost" onClick={reset}>{t('btn.cancel')}</button>
        </>
      )}
      {step === 'confirm' && (
        <div className="confirm">
          {needTarget && <p>{t('g.target')}{colon}<b>{playerLabel(game, target)}</b></p>}
          {mission ? <p className="mission"><span className="kicker">{t('g.mission')}</span><br />{mission}</p> : null}
          <div className="row">
            <button className="primary" onClick={async () => { const ok = await onConfirm(target); if (ok !== false) reset() }}>{mission ? t('btn.missionDone') : t('btn.validate')}</button>
            <button className="ghost" onClick={reset}>{t('btn.cancel')}</button>
          </div>
        </div>
      )}
    </div>
  )
}

function Actions({ game, pid, act }) {
  const { colon, t, missionText } = useI18n()
  const role = game.roles[pid]
  const m = game.missions?.[pid] || {}
  const used = game.used || {}
  const pend = game.pending || {}
  const r = game.round
  const cards = []

  if (role === 'terroriste') {
    const bulletUsed = !!used.bullet?.[pid]
    cards.push(<ActionCard key="tir" game={game} title={t('a.shootT')} mission={missionText(m.tir)}
      status={bulletUsed ? t('s.used') : t('s.oneBullet')} available={!bulletUsed} targets={targetsOf(game, pid)}
      onConfirm={(x) => act((g, now) => applyShot(g, pid, x, now))} />)
    const virusDone = !!used.virus || !!pend.virus
    cards.push(<ActionCard key="virus" game={game} title={t('a.virus')} mission={missionText(m.virus)} desc={t('a.virus.d')}
      status={used.virus ? t('s.launched') : pend.virus ? t('s.scheduled') : t('s.available')} available={!virusDone} targets={targetsOf(game, pid, { allowSelf: true })}
      onConfirm={(x) => act((g, now) => setVirus(g, pid, x, now))} />)
    const antiDone = !!used.antidote?.[pid] || !!pend.antidote?.[pid]
    cards.push(<ActionCard key="anti" game={game} title={t('a.antidote')} mission={missionText(m.antidote)} desc={t('a.antidote.d')}
      status={used.antidote?.[pid] ? t('s.used') : pend.antidote?.[pid] ? t('s.scheduled') : t('s.available')} available={!antiDone} targets={targetsOf(game, pid, { allowSelf: true })}
      onConfirm={(x) => act((g, now) => setAntidote(g, pid, x, now))} />)
  }
  if (role === 'enqueteur') {
    const done = used.shotRound?.[pid] === r
    cards.push(<ActionCard key="tir" game={game} title={t('a.shootE')} mission={missionText(m.tir)}
      status={done ? t('s.shotDone') : t('s.available')} available={!done} targets={targetsOf(game, pid)}
      onConfirm={(x) => act((g, now) => applyShot(g, pid, x, now))} />)
  }
  if (role === 'journaliste') {
    const done = used.journalRound?.[pid] === r
    cards.push(<ActionCard key="enq" game={game} title={t('a.journal')} mission={missionText(m.enquete)} desc={t('a.journal.d')}
      status={done ? t('s.doneRound') : t('s.available')} available={!done} targets={targetsOf(game, pid)}
      onConfirm={(x) => act((g, now) => applyJournal(g, pid, x, now))} />)
  }
  if (role === 'chercheur') {
    const cure = game.cure || {}
    const done = !!pend.research
    cards.push(<ActionCard key="rech" game={game} title={t('a.research')} mission={missionText(m.recherche)}
      desc={cure.impossible ? t('a.research.imp') : t('a.research.d', { n: cure.streak || 0 })}
      status={cure.impossible ? t('s.impossible') : done ? t('s.doneRound') : t('s.available')} available={!done && !cure.impossible} targets={targetsOf(game, pid)}
      onConfirm={(x) => act((g, now) => setResearch(g, pid, x, now))} />)
  }
  if (role === 'civil' || role === 'fanatique') {
    cards.push(<p key="np" className="muted">{t('a.noPower')} {role === 'fanatique' ? t('a.noPowerF') : ''}</p>)
  }
  if (Array.isArray(m.leurres)) cards.push(<Decoys key="leurres" list={m.leurres.map(missionText)} round={r} />)

  const testUsed = !!used.test?.[pid]
  cards.push(<ActionCard key="test" game={game} title={t('a.test')} mission={missionText(m.test)}
    status={testUsed ? t('s.used') : t('s.available')} available={!testUsed} buttonLabel={t('btn.doTest')}
    onConfirm={() => act((g, now) => applyTest(g, pid, now))} />)

  return <div className="panel"><h3>{t('g.actions')}</h3>{cards}</div>
}

function Decoys({ list, round }) {
  const { colon, t } = useI18n()
  const [done, setDone] = useState({})
  return (
    <div className="action">
      <div className="action-head"><b>{t('a.decoys')}</b></div>
      <p className="muted">{t('a.decoys.d')}</p>
      {list.map((txt, i) => (
        <label key={i} className="toggle"><input type="checkbox" checked={!!done[`${round}-${i}`]} onChange={(e) => setDone({ ...done, [`${round}-${i}`]: e.target.checked })} /> {txt}</label>
      ))}
    </div>
  )
}

function DeadPanel({ game, pid, act }) {
  const { colon, t } = useI18n()
  const bet = game.bets?.[pid]
  return (
    <div className="panel dead">
      <h3>{t('dead.title')}</h3>
      <p>{t('dead.text')}</p>
      {game.settings?.deadBets && (bet ? <BetSummary game={game} bet={bet} /> : <BetForm game={game} pid={pid} act={act} />)}
    </div>
  )
}

function BetForm({ game, pid, act }) {
  const { colon, t, campName } = useI18n()
  const [camp, setCamp] = useState(null)
  const [terr, setTerr] = useState({})
  const [anti, setAnti] = useState(null)
  const ids = byNumber(game).filter((id) => id !== pid)
  return (
    <div className="bet">
      <h4>{t('bet.title')}</h4>
      <p className="muted">{t('bet.once')}</p>
      <label>{t('bet.camp')}</label>
      <div className="row">
        {['civils', 'terroristes'].map((c) => <button key={c} className={camp === c ? 'sel' : ''} onClick={() => setCamp(c)}>{campName(c)}</button>)}
      </div>
      <label>{t('bet.terro')}</label>
      <div className="targets">
        {ids.map((id) => <button key={id} className={terr[id] ? 'sel' : ''} onClick={() => setTerr({ ...terr, [id]: !terr[id] })}><span className="tnum">{game.players[id].number}</span> {game.players[id].name}</button>)}
      </div>
      <label>{t('bet.anti')}</label>
      <div className="targets">
        {ids.map((id) => <button key={id} className={anti === id ? 'sel' : ''} onClick={() => setAnti(anti === id ? null : id)}><span className="tnum">{game.players[id].number}</span> {game.players[id].name}</button>)}
      </div>
      <button className="primary" disabled={!camp} onClick={() => {
        const x = {}; Object.keys(terr).forEach((k) => { if (terr[k]) x[k] = true })
        act((g, now) => setBet(g, pid, { camp, terrorists: x, antibody: anti }, now))
      }}>{t('btn.validateBet')}</button>
    </div>
  )
}

function BetSummary({ game, bet }) {
  const { colon, t, campName } = useI18n()
  const x = Object.keys(bet.terrorists || {})
  return (
    <div className="bet">
      <h4>{t('bet.yours')}</h4>
      <ul>
        <li>{t('bet.yCamp')}{colon}<b>{campName(bet.camp)}</b></li>
        <li>{t('bet.yTerro')}{colon}<b>{x.length ? x.map((id) => game.players[id]?.name).join(', ') : '—'}</b></li>
        <li>{t('bet.yAnti')}{colon}<b>{bet.antibody ? game.players[bet.antibody]?.name : '—'}</b></li>
      </ul>
    </div>
  )
}

function HostControls({ game, act }) {
  const { colon, t } = useI18n()
  const paused = game.pausedRemaining != null
  return (
    <div className="panel host">
      <h3>{t('g.host')}</h3>
      <div className="row wrap">
        {paused
          ? <button onClick={() => act((g, now) => resumeGame(g, now))}>{t('btn.resume')}</button>
          : <button onClick={() => act((g, now) => pauseGame(g, now))}>{t('btn.pause')}</button>}
        <ConfirmButton onConfirm={() => act((g, now) => resolveRound(g, now, { force: true }))}>{t('btn.endRound')}</ConfirmButton>
        <ConfirmButton onConfirm={() => act((g, now) => stopGame(g, now))}>{t('btn.stop')}</ConfirmButton>
      </div>
    </div>
  )
}
