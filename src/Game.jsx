import { useState } from 'react'
import { api, useNow, useAutoResolve } from './firebase'
import { ROLES, SUB_ACTIVE, byNumber, isAlive, activeSpots, missionsOn, opt } from './engine'
import { useI18n } from './i18n'
import { Circle, Notes, ConfirmButton, RolesSheetButton, CheckRow, AskModal, useAskPref, Switch, Modal, QR } from './ui'
import { ShotBanner, DeathOverlay } from './Fx'
import { PhaseBar, GateBanner, powerGate, PhoneAnnouncer, BreakPanel, Timeline, CircleLegend, SuspectCard, QuarantineCard, LastWordsCard, KnownMissions, neighborIds, RoleReveal, SpectatorPanel } from './Live'

// actFn : utilisé par la démo admin pour jouer à la place d'un faux joueur
// tutorial : partie d'entraînement locale (annonces et révélation du rôle affichées comme en vrai)
export default function Game({ code, game, pid, actFn = null, tutorial = false, onRevealed }) {
  const { colon, t, errText } = useI18n()
  const now = useNow()
  const isHost = game.hostId === pid
  useAutoResolve(code, game, now, { poll: isHost && !actFn })
  const [msg, setMsg] = useState(null)
  const me = game.players[pid]
  const gate = powerGate(game, pid, now)

  // Toutes les actions passent par le serveur, qui vérifie les droits
  const act = async (body, action = 'act') => {
    setMsg(null)
    try { await (actFn ? actFn(action, body) : api(action, { code, ...body })); return true } catch (e) { setMsg(errText(e, game)); return false }
  }

  return (
    <div className="page game-page">
      <div className="sticky-top">
        <PhaseBar game={game} now={now} />
        <ShotBanner game={game} now={now} />
      </div>
      {(!actFn || tutorial) && <PhoneAnnouncer game={game} pid={pid} />}
      {(!actFn || tutorial) && <RoleReveal game={game} pid={pid} storageKey={`pz_reveal_${code}_${game.createdAt}_${pid}`} onDone={onRevealed} />}
      <DeathOverlay game={game} pid={pid} storageKey={`pz_dead_${code}_${game.createdAt}_${pid}`} contained={!!actFn && !tutorial} />
      <BreakPanel game={game} now={now} auto={!tutorial}>
        <QuarantineCard game={game} pid={pid} act={act} />
        {isHost && !actFn && <BreakHost game={game} act={act} />}
      </BreakPanel>
      <div className="panel circle-panel">
        <div className="me-line"><span className="me-num">{me.number}</span><span className="me-name">{me.name}</span>{!me.alive && <span className="tag dead-tag">{t('g.dead')}</span>}<span className="me-alive">{t('g.aliveN', { n: Object.values(game.players).filter((p) => p.alive).length, t: Object.keys(game.players).length })}</span></div>
        <Circle game={game} me={pid} size={300} />
        <CircleLegend game={game} />
      </div>
      <RoleCard game={game} pid={pid} />
      <RolesSheetButton game={game} mine={{ role: game.roles?.[pid], sub: game.roles?.[pid] === 'civil' ? game.subs?.[pid] : null }} />
      <SpotsBox game={game} />
      {msg && <p className="error" onClick={() => setMsg(null)}>{msg}</p>}
      {me.alive ? <Actions game={game} pid={pid} act={act} gate={gate} /> : <DeadPanel game={game} pid={pid} act={act} />}
      <Notes game={game} pid={pid} />
      <KnownMissions game={game} />
      <Timeline game={game} />
      {isHost && !actFn && <HostControls code={code} game={game} act={act} />}
    </div>
  )
}

// Rappel des lieux du jeu (mode Long)
function SpotsBox({ game }) {
  const { t } = useI18n()
  const s = game.settings || {}
  const list = activeSpots(s)
  if (!missionsOn(s) || !list.length) return null
  return (
    <div className="panel spots-box">
      <h3>{t('g.spots')}</h3>
      <ul>{list.map((k) => <li key={k}><b>{t(`spotN.${k}`)}</b><span>{s.spots[k]}</span></li>)}</ul>
    </div>
  )
}

function RoleCard({ game, pid }) {
  const { colon, t, roleName, campName, playerLabel } = useI18n()
  const [show, setShow] = useState(false)
  const role = game.roles?.[pid]
  const sub = role === 'civil' ? game.subs?.[pid] : null
  const R = ROLES[role]
  if (!R) return null
  const known = game.allies?.[pid] || []
  const allies = sub === 'jumeau' ? [] : known
  const twins = sub === 'jumeau' ? known : []
  const ci = game.contact?.[pid]
  return (
    <div className={`panel role-card ${show ? 'open' : ''}`} style={{ '--rc': R.color }} onClick={() => setShow(!show)}>
      {!show ? <p className="center">{t('g.tapRole')} <span className="muted">{t('g.secretly')}</span></p> : (
        <>
          <div className="role-band"><span className="role-title">{roleName(role, sub)}</span><span className="role-camp">{sub ? `${t('role.civil')} · ` : ''}{t('g.camp', { c: campName(R.camp) })}</span></div>
          <div className="role-body">
            {sub ? <p>{t(`sub.${sub}.p`)}</p> : <p>{t(`role.${role}.p`)}</p>}
            {sub && <p className="muted">{t('role.civil.p')}</p>}
            <p><b>{t('g.goal')}</b>{colon}{t(`role.${role}.o`)}</p>
            {R.camp === 'neutre' && <p className="solo-line">{t('g.solo')}</p>}
            {allies.length > 0 && <p><b>{role === 'chercheur' ? t('g.allyR') : t('g.allyT')}</b>{colon}{allies.map((id) => `${playerLabel(game, id)}${role !== 'chercheur' ? ` (${roleName(game.roles[id])})` : ''}`).join(', ')}</p>}
            {(['terroriste', 'chercheur'].includes(role) || sub === 'jumeau' || (role === 'complice' && ci)) && <p className="muted">{game.settings?.contact ? t('g.knowContact') : t('g.knowBase')}</p>}
            {ci && ci.toFind > 0 && <p className="muted"><b>{t('g.contactLeft')}</b>{colon}{t('g.contactLeft.d', { n: ci.toFind, k: ci.left })}</p>}
            {twins.length > 0 && <p><b>{t('g.twin')}</b>{colon}{twins.map((id) => playerLabel(game, id)).join(', ')}</p>}
            <div className="howto">
              <div className="howto-title">{t('g.howto')}</div>
              <p>{sub ? t(`tip.sub.${sub}`) : t(`tip.${role}`)}</p>
              <p className="howto-when"><b>{t('g.when')}</b>{colon}{t(`when.${role}`)}</p>
            </div>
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

// multi : nombre de cibles à choisir (ex. 3) ; textInput : message à écrire
function ActionCard({ game, title, desc, mission, status, targets, onConfirm, buttonLabel, available = true, multi = 0, textInput = false, warnAllies = null, locked = false, maxLen = 120 }) {
  const { t, playerLabel } = useI18n()
  const [ask] = useAskPref()
  const [open, setOpen] = useState(false) // liste des cibles affichée
  const [picked, setPicked] = useState([])
  const [text, setText] = useState('')
  const [pending, setPending] = useState(null) // en attente du « Tu es sûr ? »
  const [busy, setBusy] = useState(false)
  const reset = () => { setOpen(false); setPicked([]); setText('') }
  const run = async (v) => { setBusy(true); try { const ok = await onConfirm(v); if (ok !== false) reset() } finally { setBusy(false) } }
  // Un clic = l'action (ou la petite confirmation si le joueur l'a activée)
  // Viser un allié connu (ou soi-même) avec une action dangereuse : avertissement obligatoire
  const allyHit = (v) => !!warnAllies && typeof v === 'string' && warnAllies.includes(v)
  const go = (v) => (ask || allyHit(v) ? setPending({ v, ally: allyHit(v) }) : run(v))
  const detailOf = (v) => (Array.isArray(v) ? v.map((x) => playerLabel(game, x)).join(', ') : textInput ? `« ${v} »` : v ? playerLabel(game, v) : null)
  return (
    <div className={`action ${available ? '' : 'done'}`}>
      <div className="action-head"><b>{title}</b>{status && <span className="badge">{status}</span>}</div>
      {desc && <p className="muted">{desc}</p>}
      {available && mission && <p className="mission"><span className="kicker">{t('g.mission')}</span><br />{mission}</p>}
      {available && targets && !open && <button disabled={busy || locked} onClick={() => setOpen(true)}>{buttonLabel || t('btn.chooseTarget')}</button>}
      {available && targets && open && (
        <>
          {multi > 0 && <p className="muted">{t('a.pickN', { n: multi, k: picked.length })}</p>}
          {!multi && <p className="muted small">{mission ? t('a.tapAfterMission') : t('a.tapTarget')}</p>}
          <div className="targets">
            {targets.map((id) => (
              <button key={id} disabled={busy || locked} className={multi && picked.includes(id) ? 'sel' : ''} onClick={() => {
                if (!multi) { go(id); return }
                setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : picked.length < multi ? [...picked, id] : picked)
              }}>
                <span className="tnum">{game.players[id].number}</span> {game.players[id].name}
                {warnAllies?.includes(id) && <span className="tag ally-tag">{id === warnAllies[0] ? t('a.youTag') : t('a.allyTag')}</span>}
              </button>
            ))}
          </div>
          {targets.length === 0 && <p className="muted">{t('a.noTarget')}</p>}
          <div className="row">
            {multi > 0 && <button className="primary" disabled={busy || picked.length !== multi} onClick={() => go(picked)}>{t('btn.validate')}</button>}
            <button className="ghost" onClick={reset}>{t('btn.close')}</button>
          </div>
        </>
      )}
      {available && textInput && (
        <>
          <textarea id="pz-game-1" name="pz-game-1" rows={2} maxLength={maxLen} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('a.msgPh', { n: maxLen })} />
          <button className="primary" disabled={busy || locked || text.trim().length < 2} onClick={() => go(text.trim())}>{buttonLabel || t('btn.send')}</button>
        </>
      )}
      {available && !targets && !textInput && <button className="primary" disabled={busy || locked} onClick={() => go(null)}>{buttonLabel || t('btn.validate')}</button>}
      {pending && <AskModal title={title} detail={detailOf(pending.v)} mission={mission} warning={pending.ally ? t(pending.v === warnAllies?.[0] ? 'ask.self' : 'ask.ally') : null} onYes={() => { const v = pending.v; setPending(null); run(v) }} onNo={() => setPending(null)} />}
    </div>
  )
}

function Actions({ game, pid, act, gate }) {
  const { t, missionText: mt0, playerLabel } = useI18n()
  const uses = game.missionUses?.[pid] || {}
  const missionText = (x, k) => mt0(x, game.settings, k ? (uses[k] || 0) : 0)
  const role = game.roles[pid]
  const sub = role === 'civil' ? game.subs?.[pid] : null
  const m = game.missions?.[pid] || {}
  const used = game.used || {}
  const pend = game.pending || {}
  const r = game.round
  const cards = []
  const locked = !!gate
  // Pendant le temps mort : pas de pouvoir, juste le récap (et le vote de quarantaine au-dessus)
  if (game.phase === 'break') return <div className="panel"><h3>{t('g.actions')}</h3><GateBanner gate={gate} /></div>

  if (role === 'terroriste') {
    const bulletUsed = !!used.bullet?.[pid]
    cards.push(<ActionCard game={game} locked={locked} key="tir" title={t('a.shootT')} mission={missionText(m.tir)}
      status={bulletUsed ? t('s.used') : t('s.oneBullet')} available={!bulletUsed} targets={targetsOf(game, pid)}
      onConfirm={(x) => act({ kind: 'shot', target: x })} warnAllies={[pid, ...(game.allies?.[pid] || [])]} />)
    const vote = game.virusVote
    const virusDone = !!used.virus || !!pend.virus || !!vote
    if (vote && !vote.mine && !vote.voted) {
      // Un autre terroriste propose de lancer le virus : on accepte ou on refuse, sans connaître la cible
      cards.push(
        <div key="vote" className="action vote-card">
          <div className="action-head"><b>{t('a.virusVote')}</b><span className="badge">{t('s.voteN', { k: vote.yes, n: vote.total })}</span></div>
          <p>{vote.by ? t('a.virusVote.byT', { by: playerLabel(game, vote.by), target: vote.target === pid ? t('a.you') : playerLabel(game, vote.target) }) : t('a.virusVote.anon')}</p>
          <p className="muted small">{vote.by ? t('a.virusVote.dKnown') : t('a.virusVote.d')}</p>
          <div className="row">
            <button className="primary red" onClick={() => act({ kind: 'virusVote', yes: true })}>{t('a.virusVote.yes')}</button>
            <button onClick={() => act({ kind: 'virusVote', yes: false })}>{t('a.virusVote.no')}</button>
          </div>
        </div>)
    }
    cards.push(<ActionCard game={game} locked={locked} key="virus" title={t('a.virus')} mission={missionText(m.virus)} desc={vote?.mine ? t('a.virus.waiting', { k: vote.yes, n: vote.total, target: playerLabel(game, vote.target) }) : vote && vote.voted ? t('a.virus.voted', { k: vote.yes, n: vote.total }) : t('a.virus.d2')}
      status={used.virus ? t('s.launched') : pend.virus ? t('s.scheduled') : vote ? t('s.voting') : t('s.available')} available={!virusDone} targets={targetsOf(game, pid, { allowSelf: true })}
      onConfirm={(x) => act({ kind: 'virus', target: x })} warnAllies={[pid, ...(game.allies?.[pid] || [])]} />)
    const antiDone = !!used.antidote?.[pid] || !!pend.antidote?.[pid]
    cards.push(<ActionCard game={game} locked={locked} key="anti" title={t('a.antidote')} mission={missionText(m.antidote)} desc={t('a.antidote.d')}
      status={used.antidote?.[pid] ? t('s.used') : pend.antidote?.[pid] ? t('s.scheduled') : t('s.available')} available={!antiDone} targets={targetsOf(game, pid, { allowSelf: true })}
      onConfirm={(x) => act({ kind: 'antidote', target: x })} />)
  }
  if (role === 'enqueteur') {
    const done = used.shotRound?.[pid] === r
    const early = opt(game, 'enqPlus') && r < 2
    cards.push(<ActionCard game={game} locked={locked} key="tir" title={t('a.shootE')} mission={missionText(m.tir)} desc={early ? t('a.shootE.r2') : null}
      status={early ? t('s.fromRound2') : done ? t('s.shotDone') : t('s.available')} available={!done && !early} targets={targetsOf(game, pid)}
      onConfirm={(x) => act({ kind: 'shot', target: x })} />)
    if (opt(game, 'enqPlus')) {
      const fd = !!used.follow?.[pid]
      cards.push(<ActionCard game={game} locked={locked} key="follow" title={t('a.follow')} mission={missionText(m.follow, 'follow')} desc={t('a.follow.d')}
        status={fd ? t('s.used') : t('s.available')} available={!fd} targets={targetsOf(game, pid)}
        onConfirm={(x) => act({ kind: 'follow', target: x })} />)
    }
  }
  if (role === 'journaliste') {
    const done = used.journalRound?.[pid] === r
    cards.push(<ActionCard game={game} locked={locked} key="enq" title={t('a.journal')} mission={missionText(m.enquete, 'enquete')} desc={t('a.journal.d')}
      status={done ? t('s.doneRound') : t('s.available')} available={!done} targets={targetsOf(game, pid)}
      onConfirm={(x) => act({ kind: 'journal', target: x })} />)
  }
  if (role === 'chercheur') {
    const cure = game.cure || {}
    const done = !!pend.research
    cards.push(<ActionCard game={game} locked={locked} key="rech" title={t('a.research')} mission={missionText(m.recherche)}
      desc={cure.impossible ? t('a.research.imp') : t('a.research.d', { n: cure.streak || 0 })}
      status={cure.impossible ? t('s.impossible') : done ? t('s.doneRound') : t('s.available')} available={!done && !cure.impossible} targets={targetsOf(game, pid)}
      onConfirm={(x) => act({ kind: 'research', target: x })} />)
  }
  if (role === 'medecin') {
    const done = !!used.vaccine?.[pid]
    cards.push(<ActionCard game={game} locked={locked} key="vac" title={t('a.vaccine')} mission={missionText(m.vaccine)} desc={t('a.vaccine.d')}
      status={done ? t('s.used') : t('s.available')} available={!done} targets={targetsOf(game, pid, { allowSelf: true })}
      onConfirm={(x) => act({ kind: 'vaccine', target: x })} />)
  }
  if (role === 'garde') {
    const gd = game.guard?.[pid]
    const done = gd?.round === r
    cards.push(<ActionCard game={game} locked={locked} key="guard" title={t('a.guard')} mission={missionText(m.guard, 'guard')} desc={done ? t('a.guard.on', { target: playerLabel(game, gd.target) }) : t('a.guard.d')}
      status={done ? t('s.doneRound') : t('s.available')} available={!done} targets={targetsOf(game, pid)}
      onConfirm={(x) => act({ kind: 'guard', target: x })} />)
  }
  if (role === 'temoin') {
    const done = !!used.witness?.[pid]
    const victims = byNumber(game).filter((id) => !game.players[id].alive && game.players[id].deathCause === 'balle')
    cards.push(<ActionCard game={game} locked={locked} key="wit" title={t('a.witness')} mission={missionText(m.witness)} desc={t('a.witness.d')}
      status={done ? t('s.used') : t('s.available')} available={!done} targets={victims}
      onConfirm={(x) => act({ kind: 'witness', target: x })} />)
  }
  if (role === 'fanatique') {
    const done = !!used.claim?.[pid]
    cards.push(<ActionCard game={game} locked={locked} key="claim" title={t('a.claim')} mission={missionText(m.claim, 'claim')} desc={t('a.claim.d')}
      status={done ? t('s.used') : t('s.available')} available={!done} targets={targetsOf(game, pid)}
      onConfirm={(x) => act({ kind: 'claim', target: x })} />)
  }
  if (role === 'complice') {
    const done = !!used.scramble?.[pid]
    cards.push(<ActionCard game={game} locked={locked} key="scr" title={t('a.scramble')} mission={missionText(m.scramble, 'scramble')} desc={t('a.scramble.d')}
      status={done ? t('s.used') : t('s.available')} available={!done} targets={targetsOf(game, pid)}
      onConfirm={(x) => act({ kind: 'scramble', target: x })} />)
  }
  if (role === 'civil' && sub && SUB_ACTIVE[sub]) {
    const done = !!used.minor?.[pid]
    const kind = SUB_ACTIVE[sub]
    const luckGone = sub === 'portebonheur' && !!used.luck?.[pid] && !done
    const tg = kind === 'target' || kind === 'three' ? targetsOf(game, pid) : kind === 'neighbor' ? neighborIds(game, pid).filter((id) => isAlive(game, id)) : null
    cards.push(<ActionCard game={game} locked={locked} key="minor" title={t(`sub.${sub}.a`)} mission={missionText(m.minor)} desc={t(`sub.${sub}.ad`)}
      status={done ? t('s.used') : luckGone ? t('s.luckGone') : t('s.available')} available={!done && !luckGone}
      targets={tg} multi={kind === 'three' ? 3 : 0} textInput={kind === 'text'} maxLen={sub === 'jumeau' ? 60 : 120}
      buttonLabel={kind === 'none' ? t('btn.use') : kind === 'text' ? t('btn.send') : undefined}
      onConfirm={(x) => act(kind === 'three' ? { kind: 'minor', targets: x } : kind === 'text' ? { kind: 'minor', text: x } : kind === 'none' ? { kind: 'minor' } : { kind: 'minor', target: x })} />)
  }
  const ci = game.contact?.[pid]
  if (ci) {
    const known = game.allies?.[pid] || []
    const done = ci.toFind === 0
    cards.push(<ActionCard game={game} locked={locked} key="contact" title={t('a.contact')} mission={missionText(m.contact, 'contact')}
      desc={done ? t('a.contact.all') : t(`a.contact.d.${role === 'civil' ? 'jumeau' : role}`, { n: ci.toFind, k: ci.left })}
      status={done ? t('s.contactAll') : ci.left ? t('s.tries', { k: ci.left }) : t('s.noTries')} available={!done && ci.left > 0}
      targets={targetsOf(game, pid).filter((id) => !known.includes(id))}
      onConfirm={(x) => act({ kind: 'contact', target: x })} />)
  }
  if (role === 'civil' && !sub) cards.push(<p key="np" className="muted">{t('a.noPower')}</p>)
  if (Array.isArray(m.leurres)) cards.push(<Decoys key="leurres" list={m.leurres.map((x) => mt0(x, game.settings, r - 1))} round={r} />)

  const testUsed = !!used.test?.[pid]
  cards.push(<ActionCard game={game} locked={locked} key="test" title={t('a.test')} mission={missionText(m.test)}
    status={testUsed ? t('s.used') : t('s.available')} available={!testUsed} buttonLabel={t('btn.doTest')}
    onConfirm={() => act({ kind: 'test' })} />)

  return (
    <div className="panel">
      <h3>{t('g.actions')}</h3>
      <GateBanner gate={gate} />
      <AskToggle />
      {cards}
      <SuspectCard game={game} pid={pid} act={act} />
    </div>
  )
}

// Option par joueur : petite confirmation avant chaque action, ou action directe
function AskToggle() {
  const { t } = useI18n()
  const [ask, setAsk] = useAskPref()
  return <Switch label={t('ask.pref')} hint={ask ? t('ask.pref.on') : t('ask.pref.off')} value={ask} onChange={setAsk} />
}

function Decoys({ list, round }) {
  const { colon, t } = useI18n()
  const [done, setDone] = useState({})
  return (
    <div className="action">
      <div className="action-head"><b>{t('a.decoys')}</b><span className="counter">{t('a.decoysDone', { n: list.filter((_, i) => done[`${round}-${i}`]).length, t: list.length })}</span></div>
      <p className="muted">{t('a.decoys.d')}</p>
      {list.map((txt, i) => (
        <CheckRow key={i} label={txt} value={!!done[`${round}-${i}`]} onChange={(v) => setDone({ ...done, [`${round}-${i}`]: v })} />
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
      <LastWordsCard game={game} pid={pid} act={act} />
      <SpectatorPanel game={game} />
      <SuspectCard game={game} pid={pid} act={act} ghost />
      {game.settings?.deadBets && !opt(game, 'deadSee') && (bet ? <BetSummary game={game} bet={bet} /> : <BetForm game={game} pid={pid} act={act} />)}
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
        act({ kind: 'bet', bet: { camp, terrorists: x, antibody: anti } })
      }}>{t('btn.validateBet')}</button>
    </div>
  )
}

function BetSummary({ game, bet }) {
  const { colon, t, campName, playerLabel } = useI18n()
  const x = Object.keys(bet.terrorists || {})
  return (
    <div className="bet">
      <h4>{t('bet.yours')}</h4>
      <ul>
        <li>{t('bet.yCamp')}{colon}<b>{campName(bet.camp)}</b></li>
        <li>{t('bet.yTerro')}{colon}<b>{x.length ? x.map((id) => playerLabel(game, id)).join(', ') : '—'}</b></li>
        <li>{t('bet.yAnti')}{colon}<b>{bet.antibody ? playerLabel(game, bet.antibody) : '—'}</b></li>
      </ul>
    </div>
  )
}

// Contrôles de l'hôte pendant le temps mort
function BreakHost({ game, act }) {
  const { t } = useI18n()
  return (
    <div className="row wrap break-host">
      <button className="primary red" onClick={() => act({ op: 'skipBreak' }, 'host')}>{t('btn.skipBreak', { n: game.round + 1 })}</button>
      <button onClick={() => act({ op: 'addBreak' }, 'host')}>{t('btn.addBreak')}</button>
    </div>
  )
}

function HostControls({ code, game, act }) {
  const { t } = useI18n()
  const paused = game.pausedRemaining != null
  const brk = game.phase === 'break'
  const [rc, setRc] = useState(null) // { id, url }
  const [pick, setPick] = useState(false)
  const guests = byNumber(game).filter((id) => game.players[id].guest || id.startsWith('guest-'))
  const makeLink = async (id) => {
    try {
      const r = await api('reconnectLink', { code, target: id })
      setRc({ id, url: `${window.location.origin}${window.location.pathname}?g=${code}&rc=${r.token}` })
      setPick(false)
    } catch { /* message déjà affiché ailleurs */ }
  }
  return (
    <div className="panel host">
      <h3>{t('g.host')}</h3>
      <div className="row wrap">
        {paused
          ? <button onClick={() => act({ op: 'resume' }, 'host')}>{t('btn.resume')}</button>
          : <button onClick={() => act({ op: 'pause' }, 'host')}>{t('btn.pause')}</button>}
        {brk
          ? <button onClick={() => act({ op: 'skipBreak' }, 'host')}>{t('btn.skipBreak', { n: game.round + 1 })}</button>
          : <ConfirmButton onConfirm={() => act({ op: 'endRound' }, 'host')}>{t('btn.endRound')}</ConfirmButton>}
        {brk && <button onClick={() => act({ op: 'addBreak' }, 'host')}>{t('btn.addBreak')}</button>}
        <ConfirmButton onConfirm={() => act({ op: 'stop' }, 'host')}>{t('btn.stop')}</ConfirmButton>
      </div>
      <div className="field-label">{t('rc2.title')}</div>
      <p className="muted small">{t('rc2.d')}</p>
      {guests.length === 0 ? <p className="muted small">{t('rc2.none')}</p> : !pick ? <button onClick={() => setPick(true)}>{t('rc2.btn')}</button> : (
        <div className="targets">
          {guests.map((id) => <button key={id} onClick={() => makeLink(id)}><span className="tnum">{game.players[id].number}</span> {game.players[id].name}</button>)}
          <button className="ghost" onClick={() => setPick(false)}>{t('btn.close')}</button>
        </div>
      )}
      {rc && (
        <Modal onClose={() => setRc(null)}>
          <h2>{t('rc2.qrTitle', { name: game.players[rc.id]?.name || '' })}</h2>
          <p className="muted">{t('rc2.qrD')}</p>
          <div className="center"><QR text={rc.url} size={220} /></div>
          <p className="muted small center">{t('rc2.qrExp')}</p>
        </Modal>
      )}
    </div>
  )
}
