import { useEffect, useState } from 'react'
import { configOk, db, gameRef, get, set, mutateGame, getPid, setPid, newId, useValue, serverNow, login, createAccount, getSession, logout } from './firebase'
import { I18nProvider, useI18n } from './i18n'
import { GameError } from './engine'
import { TopBar } from './ui'
import Lobby from './Lobby'
import Game from './Game'
import PublicScreen from './Public'
import End, { Leaderboard } from './End'

function readUrl() {
  const p = new URLSearchParams(window.location.search)
  return { code: (p.get('g') || '').toUpperCase() || null, screen: p.get('ecran') === '1' }
}
export function go(code, screen = false) {
  const url = code ? `?g=${code}${screen ? '&ecran=1' : ''}` : window.location.pathname
  window.history.pushState({}, '', url)
  window.dispatchEvent(new Event('popstate'))
}

export default function App() {
  return <I18nProvider><Shell /></I18nProvider>
}

function Shell() {
  const { t } = useI18n()
  const [loc, setLoc] = useState(readUrl())
  const [account, setAccount] = useState(getSession())
  useEffect(() => { const f = () => setLoc(readUrl()); window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f) }, [])

  if (!configOk) return (
    <div className="app"><TopBar /><div className="center-box">
      <Brand />
      <div className="panel"><h3>{t('setup.title')}</h3><p>{t('setup.text')}</p></div>
    </div></div>
  )
  let content
  if (loc.code && loc.screen) content = <PublicScreen code={loc.code} />
  else if (!account) content = <AccountScreen onLogged={setAccount} />
  else if (!loc.code) content = <Home account={account} onLogout={() => { logout(); setAccount(null) }} />
  else content = <GameRouter code={loc.code} account={account} />
  return <div className="app"><div className="hazard" /><TopBar />{content}</div>
}

export function Brand({ small = false }) {
  const { t } = useI18n()
  return (
    <div className={`brand ${small ? 'small' : ''}`}>
      <span className="kicker">{t('app.kicker')}</span>
      <h1 className="logo">Patient <span>Zéro</span></h1>
    </div>
  )
}

// ---------- Connexion : Nom Prénom + code PIN ----------
function AccountScreen({ onLogged }) {
  const { t, errText } = useI18n()
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [pin2, setPin2] = useState('')
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const digits = (v) => v.replace(/\D/g, '').slice(0, 4)

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(null)
    try {
      if (creating) { const r = await createAccount(name, pin, pin2); onLogged(r.account) }
      else {
        const r = await login(name, pin)
        if (r.needCreate) setCreating(true); else onLogged(r.account)
      }
    } catch (err) { setError(errText(err)) } finally { setBusy(false) }
  }
  return (
    <div className="center-box">
      <Brand />
      <p className="tagline">{t('app.tagline')}</p>
      <form className="panel" onSubmit={submit}>
        <h3>{t('acc.title')}</h3>
        <p className="muted">{t('acc.text')}</p>
        <label>{t('acc.name')}</label>
        <input value={name} onChange={(e) => { setName(e.target.value); setCreating(false) }} placeholder={t('acc.namePh')} maxLength={40} autoComplete="name" />
        <label>{t('acc.pin')}</label>
        <input className="pin-input" value={pin} onChange={(e) => setPin(digits(e.target.value))} inputMode="numeric" type="password" placeholder="••••" autoComplete="current-password" />
        {creating && (
          <>
            <p className="warn">{t('acc.new')}</p>
            <label>{t('acc.pin2')}</label>
            <input className="pin-input" value={pin2} onChange={(e) => setPin2(digits(e.target.value))} inputMode="numeric" type="password" placeholder="••••" autoComplete="new-password" />
          </>
        )}
        <button className="primary" type="submit" disabled={busy}>{creating ? t('acc.create') : t('acc.login')}</button>
        <p className="muted small">{t('acc.forgot')}</p>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  )
}

// ---------- Créer / rejoindre ----------
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
async function createGame(account) {
  let code
  for (let i = 0; i < 10; i++) {
    code = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('')
    const s = await get(gameRef(code))
    if (!s.exists()) break
  }
  const pid = newId()
  const now = serverNow()
  await set(gameRef(code), {
    code, hostId: pid, createdAt: now, status: 'lobby',
    settings: { roundMinutes: 10, decoys: true, survivalBonus: false, deadBets: true, locations: ['la fenêtre', 'le canapé', 'la porte', 'la table'], group: '' },
    players: { [pid]: { name: account.name, accountId: account.id, joinedAt: now } },
  })
  setPid(code, pid)
  return code
}

async function joinGame(code, account) {
  const s = await get(gameRef(code))
  if (!s.exists()) throw new GameError('err.noGame')
  const g0 = s.val()
  // Déjà dans la partie avec ce compte (même depuis un autre appareil) → on reprend sa place
  const mine = Object.entries(g0.players || {}).find(([, p]) => p.accountId === account.id)
  if (mine) { setPid(code, mine[0]); return }
  const pid = newId()
  await mutateGame(code, (g) => {
    g.players = g.players || {}
    if (Object.values(g.players).some((p) => p.accountId === account.id)) return g
    if (g.status !== 'lobby') throw new GameError('err.alreadyStarted')
    g.players[pid] = { name: account.name, accountId: account.id, joinedAt: serverNow() }
    return g
  })
  setPid(code, pid)
}

function Home({ account, onLogout, presetCode = '' }) {
  const { t, errText } = useI18n()
  const [code, setCode] = useState(presetCode)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const { value: me } = useValue(`accounts/${account.id}`)
  const run = async (fn) => { setBusy(true); setError(null); try { await fn() } catch (e) { setError(errText(e)) } finally { setBusy(false) } }
  const st = me?.stats || {}
  return (
    <div className="center-box">
      <Brand />
      <div className="panel account-bar">
        <div>
          <div className="muted small">{t('acc.as', { name: '' })}</div>
          <div className="acc-name">{account.name}</div>
          <div className="acc-stats">{t('me.points', { n: st.points || 0 })} · {t('me.wins', { n: st.wins || 0 })} · {t('me.games', { n: st.games || 0 })}</div>
        </div>
        <button className="ghost" onClick={onLogout}>{t('acc.logout')}</button>
      </div>
      <div className="panel">
        <h3>{t('home.join')}</h3>
        <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4))} placeholder={t('home.code')} className="code-input" />
        <button disabled={busy || code.length !== 4} onClick={() => run(async () => { await joinGame(code, account); go(code) })}>{t('btn.join')}</button>
      </div>
      {!presetCode && (
        <div className="panel">
          <h3>{t('home.or')}</h3>
          <button className="primary red" disabled={busy} onClick={() => run(async () => { const c = await createGame(account); go(c) })}>{t('btn.create')}</button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      {!presetCode && <Leaderboard global highlight={account.id} />}
    </div>
  )
}

function GameRouter({ code, account }) {
  const { t } = useI18n()
  const { loading, value: game } = useValue(db ? `games/${code}` : null)
  const [autoTried, setAutoTried] = useState(false)
  let pid = getPid(code)
  // Reprise automatique : ce compte est déjà dans la partie (autre appareil / navigateur)
  if (game && (!pid || !game.players?.[pid])) {
    const mine = Object.entries(game.players || {}).find(([, p]) => p.accountId === account.id)
    if (mine) { pid = mine[0]; setPid(code, pid) }
  }
  // Lien d'invitation (QR code) : on rejoint automatiquement si la partie est dans le salon
  useEffect(() => {
    if (game && game.status === 'lobby' && !(pid && game.players?.[pid]) && !autoTried) {
      setAutoTried(true)
      joinGame(code, account).then(() => setLoc()).catch(() => {})
    }
  }, [game, pid, autoTried]) // eslint-disable-line
  const [, force] = useState(0)
  const setLoc = () => force((x) => x + 1)

  if (loading) return <div className="center-box"><p className="muted">{t('loading')}</p></div>
  if (!game) return (
    <div className="center-box"><div className="panel"><h3>{t('nf.title')}</h3><p>{t('nf.text', { code })}</p><button onClick={() => go(null)}>{t('btn.back')}</button></div></div>
  )
  if (!pid || !game.players?.[pid]) {
    if (game.status !== 'lobby') return (
      <div className="center-box"><div className="panel"><h3>{t('ip.title')}</h3><p>{t('ip.text')}</p>
        <div className="row"><button onClick={() => go(code, true)}>{t('btn.watchPublic')}</button><button onClick={() => go(null)}>{t('btn.back')}</button></div></div></div>
    )
    return <div className="center-box"><p className="muted">{t('loading')}</p></div>
  }
  if (game.status === 'lobby') return <Lobby code={code} game={game} pid={pid} />
  if (game.status === 'playing') return <Game code={code} game={game} pid={pid} />
  return <End code={code} game={game} pid={pid} />
}
