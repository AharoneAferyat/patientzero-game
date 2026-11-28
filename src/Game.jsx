import { useState } from 'react'
import { mutateGame, serverNow, useNow, useAutoResolve } from './firebase'
import { ROLES, CAMP_LABEL, byNumber, isAlive, applyShot, applyJournal, applyTest, setVirus, setAntidote, setResearch, setBet, pauseGame, resumeGame, stopGame, resolveRound, label } from './engine'
import { Timer, Circle, Feed, Notes, ConfirmButton } from './ui'

export default function Game({ code, game, pid }) {
  const now = useNow()
  useAutoResolve(code, game, now)
  const [msg, setMsg] = useState(null)
  const me = game.players[pid]
  const isHost = game.hostId === pid

  const act = async (fn) => {
    setMsg(null)
    try { await mutateGame(code, (g) => fn(g, serverNow())); return true } catch (e) { setMsg(e.message); return false }
  }

  return (
    <div className="page">
      <div className="sticky-top">
        <Timer game={game} now={now} />
        <div className="me-line">n°{me.number} · {me.name} {me.alive ? '' : '· ☠️ mort(e)'}</div>
      </div>
      <RoleCard game={game} pid={pid} />
      {msg && <p className="error" onClick={() => setMsg(null)}>{msg}</p>}
      {me.alive ? <Actions game={game} pid={pid} act={act} /> : <DeadPanel game={game} pid={pid} act={act} />}
      <Notes game={game} pid={pid} />
      <Feed game={game} />
      <div className="panel"><h3>Le cercle</h3><Circle game={game} me={pid} /></div>
      {isHost && <HostControls game={game} act={act} />}
    </div>
  )
}

function RoleCard({ game, pid }) {
  const [show, setShow] = useState(false)
  const role = game.roles?.[pid]
  const R = ROLES[role]
  if (!R) return null
  const allies = (role === 'terroriste' || role === 'chercheur')
    ? Object.keys(game.players).filter((id) => id !== pid && game.roles[id] === role) : []
  return (
    <div className={`panel role-card ${show ? 'open' : ''}`} style={{ '--rc': R.color }} onClick={() => setShow(!show)}>
      {!show ? <p className="center">👁️ Appuie pour voir ton rôle <span className="muted">(en cachette !)</span></p> : (
        <>
          <div className="role-title">{R.emoji} {R.label}</div>
          <div className="muted">Camp : {CAMP_LABEL[R.camp]}</div>
          <p>{R.pouvoir}</p>
          <p><b>Objectif :</b> {R.objectif}</p>
          {allies.length > 0 && <p><b>{role === 'terroriste' ? 'Autres terroristes' : 'Autres chercheurs'} :</b> {allies.map((id) => label(game, id)).join(', ')}</p>}
          <p className="muted center">Appuie pour cacher</p>
        </>
      )}
    </div>
  )
}

function targetsOf(game, pid, { allowSelf = false } = {}) {
  return byNumber(game).filter((id) => isAlive(game, id) && (allowSelf || id !== pid))
}

function ActionCard({ game, title, desc, mission, status, targets, onConfirm, buttonLabel = 'Choisir une cible', available = true, accent }) {
  const [step, setStep] = useState('idle') // idle | target | confirm
  const [target, setTarget] = useState(null)
  const reset = () => { setStep('idle'); setTarget(null) }
  const needTarget = !!targets
  return (
    <div className="action" style={accent ? { '--ac': accent } : undefined}>
      <div className="action-head"><b>{title}</b>{status && <span className="badge">{status}</span>}</div>
      {desc && <p className="muted">{desc}</p>}
      {available && step === 'idle' && <button onClick={() => setStep(needTarget ? 'target' : 'confirm')}>{buttonLabel}</button>}
      {step === 'target' && (
        <>
          <div className="targets">
            {targets.map((id) => (
              <button key={id} className={target === id ? 'sel' : ''} onClick={() => { setTarget(id); setStep('confirm') }}>
                n°{game.players[id].number} {game.players[id].name}
              </button>
            ))}
          </div>
          <button className="ghost" onClick={reset}>Annuler</button>
        </>
      )}
      {step === 'confirm' && (
        <div className="confirm">
          {needTarget && <p>Cible : <b>{label(game, target)}</b></p>}
          {mission ? <p className="mission">🎯 Mission : {mission}</p> : null}
          <div className="row">
            <button className="primary" onClick={async () => { const ok = await onConfirm(target); if (ok !== false) reset() }}>{mission ? '✅ Mission faite — valider' : '✅ Valider'}</button>
            <button className="ghost" onClick={reset}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  )
}

function Actions({ game, pid, act }) {
  const role = game.roles[pid]
  const m = game.missions?.[pid] || {}
  const used = game.used || {}
  const pend = game.pending || {}
  const r = game.round
  const cards = []

  if (role === 'terroriste') {
    const bulletUsed = !!used.bullet?.[pid]
    cards.push(<ActionCard key="tir" game={game} title="🔫 Tirer (effet immédiat)" accent="#ff4d5e" mission={m.tir}
      status={bulletUsed ? 'utilisée' : '1 balle'} available={!bulletUsed} targets={targetsOf(game, pid)}
      onConfirm={(t) => act((g, now) => applyShot(g, pid, t, now))} />)
    const virusDone = !!used.virus || !!pend.virus
    cards.push(<ActionCard key="virus" game={game} title="🦠 Lancer le virus (équipe, 1 fois)" accent="#ff4d5e" mission={m.virus}
      desc="Effet à la fin du round. Puis le virus se propage aux voisins."
      status={used.virus ? 'lancé' : pend.virus ? 'programmé' : 'disponible'} available={!virusDone} targets={targetsOf(game, pid, { allowSelf: true })}
      onConfirm={(t) => act((g, now) => setVirus(g, pid, t, now))} />)
    const antiDone = !!used.antidote?.[pid] || !!pend.antidote?.[pid]
    cards.push(<ActionCard key="anti" game={game} title="💉 Antidote (1 fois)" accent="#ff4d5e" mission={m.antidote}
      desc="Guérit quelqu'un (toi compris) à la fin du round et bloque la propagation ce round-là."
      status={used.antidote?.[pid] ? 'utilisé' : pend.antidote?.[pid] ? 'programmé' : 'disponible'} available={!antiDone} targets={targetsOf(game, pid, { allowSelf: true })}
      onConfirm={(t) => act((g, now) => setAntidote(g, pid, t, now))} />)
  }
  if (role === 'enqueteur') {
    const done = used.shotRound?.[pid] === r
    cards.push(<ActionCard key="tir" game={game} title="🔫 Tirer (1 fois par round)" accent="#f4a261" mission={m.tir}
      status={done ? 'déjà tiré ce round' : 'disponible'} available={!done} targets={targetsOf(game, pid)}
      onConfirm={(t) => act((g, now) => applyShot(g, pid, t, now))} />)
  }
  if (role === 'journaliste') {
    const done = used.journalRound?.[pid] === r
    cards.push(<ActionCard key="enq" game={game} title="🔎 Enquêter (1 fois par round)" accent="#4cc9f0" mission={m.enquete}
      desc="Le résultat arrive tout de suite dans tes infos secrètes."
      status={done ? 'fait ce round' : 'disponible'} available={!done} targets={targetsOf(game, pid)}
      onConfirm={(t) => act((g, now) => applyJournal(g, pid, t, now))} />)
  }
  if (role === 'chercheur') {
    const cure = game.cure || {}
    const done = !!pend.research
    cards.push(<ActionCard key="rech" game={game} title="🧪 Recherche (1 fois par round pour l'équipe)" accent="#2ec4b6" mission={m.recherche}
      desc={cure.impossible ? 'Le remède est devenu impossible.' : `Remède : étape ${cure.streak || 0}/2. Il faut tomber sur le porteur d'anticorps 2 rounds de suite. La cible saura que tu as fait une recherche avec elle.`}
      status={cure.impossible ? 'impossible' : done ? 'faite ce round' : 'disponible'} available={!done && !cure.impossible} targets={targetsOf(game, pid)}
      onConfirm={(t) => act((g, now) => setResearch(g, pid, t, now))} />)
  }
  if (role === 'civil' || role === 'fanatique') {
    cards.push(<p key="np" className="muted">Tu n'as pas de pouvoir : observe, discute, bluffe. {role === 'fanatique' ? 'Fais-toi passer pour un terroriste !' : ''}</p>)
  }
  if (Array.isArray(m.leurres)) cards.push(<Decoys key="leurres" list={m.leurres} round={r} />)

  const testUsed = !!used.test?.[pid]
  cards.push(<ActionCard key="test" game={game} title="🩺 Test d'infection (1 fois dans la partie)" accent="#9aa0b5" mission={m.test}
    status={testUsed ? 'utilisé' : 'disponible'} available={!testUsed} buttonLabel="Faire mon test"
    onConfirm={() => act((g, now) => applyTest(g, pid, now))} />)

  return <div className="panel"><h3>Mes actions</h3>{cards}</div>
}

function Decoys({ list, round }) {
  const [done, setDone] = useState({})
  return (
    <div className="action" style={{ '--ac': '#b388ff' }}>
      <div className="action-head"><b>🎭 Fausses missions (sans effet)</b></div>
      <p className="muted">Fais-les pour avoir l'air suspect et brouiller les pistes.</p>
      {list.map((t, i) => (
        <label key={i} className="toggle"><input type="checkbox" checked={!!done[`${round}-${i}`]} onChange={(e) => setDone({ ...done, [`${round}-${i}`]: e.target.checked })} /> {t}</label>
      ))}
    </div>
  )
}

function DeadPanel({ game, pid, act }) {
  const bet = game.bets?.[pid]
  return (
    <div className="panel dead">
      <h3>☠️ Tu es mort(e)</h3>
      <p>Reste silencieux : tu ne dois plus parler ni faire de signes aux vivants.</p>
      {game.settings?.deadBets && (bet ? <BetSummary game={game} bet={bet} /> : <BetForm game={game} pid={pid} act={act} />)}
    </div>
  )
}

function BetForm({ game, pid, act }) {
  const [camp, setCamp] = useState(null)
  const [terr, setTerr] = useState({})
  const [anti, setAnti] = useState(null)
  const ids = byNumber(game).filter((id) => id !== pid)
  return (
    <div className="bet">
      <h4>🎲 Paris des morts (+1 point par bon pari)</h4>
      <p className="muted">Un seul pari, définitif.</p>
      <label>Quel camp va gagner ?</label>
      <div className="row">
        {['civils', 'terroristes'].map((c) => <button key={c} className={camp === c ? 'sel' : ''} onClick={() => setCamp(c)}>{CAMP_LABEL[c]}</button>)}
      </div>
      <label>Qui sont les terroristes ? (il faut tous les trouver)</label>
      <div className="targets">
        {ids.map((id) => <button key={id} className={terr[id] ? 'sel' : ''} onClick={() => setTerr({ ...terr, [id]: !terr[id] })}>n°{game.players[id].number} {game.players[id].name}</button>)}
      </div>
      <label>Qui porte l'anticorps ?</label>
      <div className="targets">
        {ids.map((id) => <button key={id} className={anti === id ? 'sel' : ''} onClick={() => setAnti(anti === id ? null : id)}>n°{game.players[id].number} {game.players[id].name}</button>)}
      </div>
      <button className="primary" disabled={!camp} onClick={() => {
        const t = {}; Object.keys(terr).forEach((k) => { if (terr[k]) t[k] = true })
        act((g, now) => setBet(g, pid, { camp, terrorists: t, antibody: anti }, now))
      }}>Valider mon pari</button>
    </div>
  )
}

function BetSummary({ game, bet }) {
  const t = Object.keys(bet.terrorists || {})
  return (
    <div className="bet">
      <h4>🎲 Ton pari</h4>
      <ul>
        <li>Camp gagnant : <b>{CAMP_LABEL[bet.camp]}</b></li>
        <li>Terroristes : <b>{t.length ? t.map((id) => game.players[id]?.name).join(', ') : '—'}</b></li>
        <li>Anticorps : <b>{bet.antibody ? game.players[bet.antibody]?.name : '—'}</b></li>
      </ul>
    </div>
  )
}

function HostControls({ game, act }) {
  const paused = game.pausedRemaining != null
  return (
    <div className="panel host">
      <h3>👑 Contrôles de l'hôte</h3>
      <div className="row wrap">
        {paused
          ? <button onClick={() => act((g, now) => resumeGame(g, now))}>▶️ Reprendre</button>
          : <button onClick={() => act((g, now) => pauseGame(g, now))}>⏸️ Pause</button>}
        <ConfirmButton onConfirm={() => act((g, now) => resolveRound(g, now, { force: true }))}>⏭️ Finir le round maintenant</ConfirmButton>
        <ConfirmButton onConfirm={() => act((g, now) => stopGame(g, now))}>🛑 Arrêter (égalité)</ConfirmButton>
      </div>
    </div>
  )
}
