import { useEffect, useState } from 'react'
import { configOk, api, useValue, useGame, login, createAccount, logout, useSession } from './firebase'
import { I18nProvider, useI18n } from './i18n'
import { TopBar, Modal } from './ui'
import { CHANGELOG } from './changelog'
import Lobby from './Lobby'
import Game from './Game'
import PublicScreen from './Public'
import End, { Leaderboard } from './End'
import { SupportLink } from './Support'
import Admin from './Admin'

function readUrl() {
  const p = new URLSearchParams(window.location.search)
  return { code: (p.get('g') || '').toUpperCase() || null, screen: p.get('ecran') === '1', admin: p.has('admin') }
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
  const [session, setAccount] = useSession()
  useEffect(() => { const f = () => setLoc(readUrl()); window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f) }, [])

  if (!configOk) return (
    <div className="app"><TopBar /><div className="center-box">
      <Brand />
      <div className="panel"><h3>{t('setup.title')}</h3><p>{t('setup.text')}</p></div>
    </div></div>
  )
  const account = session.account
  let content
  if (loc.admin) content = <Admin />
  else if (loc.code && loc.screen) content = <PublicScreen code={loc.code} />
  else if (!session.ready) content = <div className="center-box"><p className="muted">{t('loading')}</p></div>
  else if (!account) content = <AccountScreen onLogged={setAccount} />
  else if (!loc.code) content = <Home account={account} onLogout={async () => { await logout(); setAccount(null) }} />
  else content = <GameRouter code={loc.code} account={account} />
  // Classement accessible seulement hors partie
  return <div className="app"><div className="hazard" /><TopBar ranking={!loc.code && !loc.admin && !!account} />{content}</div>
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
        <label htmlFor="pz-app-1">{t('acc.name')}</label>
        <input id="pz-app-1" name="pz-app-1" value={name} onChange={(e) => { setName(e.target.value); setCreating(false) }} placeholder={t('acc.namePh')} maxLength={40} autoComplete="name" />
        <label htmlFor="pz-app-2">{t('acc.pin')}</label>
        <input id="pz-app-2" name="pz-app-2" className="pin-input" value={pin} onChange={(e) => setPin(digits(e.target.value))} inputMode="numeric" type="password" placeholder="••••" autoComplete="current-password" />
        {creating && (
          <>
            <p className="warn">{t('acc.new')}</p>
            <label htmlFor="pz-app-3">{t('acc.pin2')}</label>
            <input id="pz-app-3" name="pz-app-3" className="pin-input" value={pin2} onChange={(e) => setPin2(digits(e.target.value))} inputMode="numeric" type="password" placeholder="••••" autoComplete="new-password" />
          </>
        )}
        <button className="primary" type="submit" disabled={busy}>{creating ? t('acc.create') : t('acc.login')}</button>
        <div className="foot-links"><SupportLink type="pin" presetName={name} labelKey="acc.forgot" /></div>
      </form>
      {error && <p className="error">{error}</p>}
      <Footer presetName={name} />
    </div>
  )
}

// Pied de page : contacter l'admin (connecté ou non), nouveautés, accès admin
function Footer({ presetName = '' }) {
  const { t } = useI18n()
  const [news, setNews] = useState(false)
  return (
    <>
      <div className="foot-links"><SupportLink type="contact" presetName={presetName} /></div>
      <div className="foot-links">
        <button type="button" className="link faint" onClick={() => setNews(true)}>{t('news.btn')}</button>
        <button type="button" className="link faint" onClick={() => { window.location.href = '?admin' }}>Admin</button>
      </div>
      {news && <NewsModal onClose={() => setNews(false)} />}
    </>
  )
}

function NewsModal({ onClose }) {
  const { t, lang } = useI18n()
  return (
    <Modal onClose={onClose}>
      <h2>{t('news.title')}</h2>
      {CHANGELOG.length === 0 && <p className="muted">{t('news.empty')}</p>}
      {CHANGELOG.map((e) => (
        <div key={e.v} className="news-entry">
          <div className="news-head"><b>{t('news.version', { v: e.v })}</b>{e.date && <span className="muted small">{new Date(e.date).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>}</div>
          <ul>{(e[lang] || e.fr || []).map((x, i) => <li key={i}>{x}</li>)}</ul>
        </div>
      ))}
    </Modal>
  )
}

function Home({ account, onLogout }) {
  const { t, errText } = useI18n()
  const [code, setCode] = useState('')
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
          <div className="acc-name">{me?.name || account.name}</div>
          <div className="acc-stats">{t('me.points', { n: st.points || 0 })} · {t('me.wins', { n: st.wins || 0 })} · {t('me.games', { n: st.games || 0 })}</div>
        </div>
        <button className="ghost" onClick={onLogout}>{t('acc.logout')}</button>
      </div>
      <div className="panel">
        <h3>{t('home.join')}</h3>
        <input id="pz-app-4" name="pz-app-4" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4))} placeholder={t('home.code')} className="code-input" />
        <button disabled={busy || code.length !== 4} onClick={() => run(async () => { await api('join', { code }); go(code) })}>{t('btn.join')}</button>
      </div>
      <div className="panel">
        <h3>{t('home.or')}</h3>
        <button className="primary red" disabled={busy} onClick={() => run(async () => { const r = await api('create'); go(r.code) })}>{t('btn.create')}</button>
      </div>
      {error && <p className="error">{error}</p>}
      <Leaderboard global highlight={account.id} />
      <Footer presetName={me?.name || account.name} />
    </div>
  )
}

function GameRouter({ code, account }) {
  const { t, errText, setGameBoth } = useI18n()
  const uid = account.id
  const { loading, game } = useGame(code, uid)
  // Partie bilingue : les deux langues par défaut (chacun peut changer avec le bouton +EN / +FR)
  useEffect(() => { setGameBoth(!!game?.settings?.bilingual); return () => setGameBoth(false) }, [game?.settings?.bilingual]) // eslint-disable-line
  const [joinTried, setJoinTried] = useState(false)
  const [joinError, setJoinError] = useState(null)
  // Lien d'invitation (QR code) : on rejoint automatiquement si la partie est dans le salon
  useEffect(() => {
    if (game && game.status === 'lobby' && !game.players?.[uid] && !joinTried) {
      setJoinTried(true)
      api('join', { code }).catch((e) => setJoinError(errText(e)))
    }
  }, [game, uid, joinTried]) // eslint-disable-line

  if (loading) return <div className="center-box"><p className="muted">{t('loading')}</p></div>
  if (!game) return (
    <div className="center-box"><div className="panel"><h3>{t('nf.title')}</h3><p>{t('nf.text', { code })}</p><button onClick={() => go(null)}>{t('btn.back')}</button></div></div>
  )
  if (!game.players?.[uid]) {
    if (game.status !== 'lobby') return (
      <div className="center-box"><div className="panel"><h3>{t('ip.title')}</h3><p>{t('ip.text')}</p>
        <div className="row"><button onClick={() => go(code, true)}>{t('btn.watchPublic')}</button><button onClick={() => go(null)}>{t('btn.back')}</button></div></div></div>
    )
    return <div className="center-box">{joinError ? <p className="error">{joinError}</p> : <p className="muted">{t('loading')}</p>}</div>
  }
  if (game.status === 'lobby') return <Lobby code={code} game={game} pid={uid} />
  if (game.status === 'playing') return <Game code={code} game={game} pid={uid} />
  return <End code={code} game={game} pid={uid} />
}
