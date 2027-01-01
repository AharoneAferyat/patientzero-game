import { useEffect, useRef, useState } from 'react'
import { configOk, api, useValue, useGame, login, createAccount, guestLogin, upgradeGuest, logout, useSession, reconnectLogin, demoFrame } from './firebase'
import { I18nProvider, useI18n } from './i18n'
import { TopBar, Modal, Segmented, setCurrentGame } from './ui'
import { CHANGELOG } from './changelog'
import { HistoryButton } from './History'
import Lobby from './Lobby'
import Game from './Game'
import PublicScreen from './Public'
import End, { Leaderboard } from './End'
import { SupportLink } from './Support'
import Admin from './Admin'
import Tutorial from './Tutorial'

function readUrl() {
  const p = new URLSearchParams(window.location.search)
  return { code: (p.get('g') || '').toUpperCase() || null, screen: p.get('ecran') === '1', admin: p.has('admin'), rc: p.get('rc') || null, tuto: p.has('tuto') }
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
  else if (loc.tuto) content = <Tutorial account={account} />
  else if (loc.code && loc.rc) content = <Reconnect code={loc.code} token={loc.rc} onLogged={setAccount} />
  else if (!account) content = <AccountScreen onLogged={setAccount} joinCode={loc.code} />
  else if (!loc.code) content = <Home account={account} onLogout={async () => { await logout(); setAccount(null) }} />
  else content = <GameRouter code={loc.code} account={account} />
  // Le bloc « C'est quoi Patient Zero ? » n'apparaît que sur l'accueil
  const seo = document.getElementById('seo-about')
  if (seo) seo.hidden = !!(loc.code || loc.admin || loc.tuto)
  // Classement accessible seulement hors partie
  return <div className="app"><div className="hazard" /><TopBar ranking={!loc.code && !loc.admin && !!account} screen={!!(loc.code && loc.screen)} admin={loc.admin} />{content}</div>
}

export function Brand({ small = false }) {
  const { t } = useI18n()
  return (
    <div className={`brand ${small ? 'small' : ''}`}>
      <span className="kicker">{t('app.kicker')}</span>
      <h1 className="logo">Patient <span>Zero</span></h1>
    </div>
  )
}

// ---------- Accueil sans compte : jouer en invité d'abord, compte en option ----------
function AccountScreen({ onLogged, joinCode = null }) {
  const { t, errText } = useI18n()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [accOpen, setAccOpen] = useState(false)
  const play = async (e) => {
    e.preventDefault(); setBusy(true); setError(null)
    try { const r = await guestLogin(name); onLogged(r.account) } catch (err) { setError(errText(err)) } finally { setBusy(false) }
  }
  return (
    <div className="center-box">
      <Brand />
      {!joinCode && <p className="tagline">{t('app.tagline')}</p>}
      {joinCode && <div className="panel join-banner"><span className="kicker">{t('home.joining')}</span><div className="game-code"><span className="hash">#</span>{joinCode}</div></div>}
      <form className="panel play-panel" onSubmit={play}>
        <h3>{joinCode ? t('play.titleJoin') : t('play.title')}</h3>
        <label htmlFor="pz-play-1">{t('play.name')}</label>
        <input id="pz-play-1" name="pz-play-1" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('play.namePh')} maxLength={30} autoComplete="nickname" autoFocus={!!joinCode} />
        <button className="primary red big" type="submit" disabled={busy || name.trim().length < 2}>{joinCode ? t('play.goJoin') : t('play.go')}</button>
        <p className="muted small">{t('play.note')}</p>
      </form>
      {error && <p className="error">{error}</p>}
      {!joinCode && (
        <div className="panel steps-panel">
          <h3>{t('steps.title')}</h3>
          <ol className="steps3"><li>{t('steps.1')}</li><li>{t('steps.2')}</li><li>{t('steps.3')}</li></ol>
          <button type="button" className="tuto-btn" onClick={() => { window.history.pushState({}, '', '?tuto=1'); window.dispatchEvent(new Event('popstate')) }}>{t('tu.start')}</button>
        </div>
      )}
      <div className="acc-alt">
        {!accOpen ? <button type="button" className="link" onClick={() => setAccOpen(true)}>{t('play.account')}</button>
          : <AccountForm onLogged={onLogged} onClose={() => setAccOpen(false)} />}
      </div>
      <Footer presetName={name} />
    </div>
  )
}

// ---------- Compte (classement) : pseudo + code secret à 4 chiffres ----------
function AccountForm({ onLogged, onClose }) {
  const { t, errText } = useI18n()
  const [mode, setMode] = useState('login') // 'login' | 'create'
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [pin2, setPin2] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [unknown, setUnknown] = useState(false)
  const [changePin, setChangePin] = useState(false) // code temporaire : on en choisit un nouveau
  const [np, setNp] = useState('')
  const [np2, setNp2] = useState('')
  const digits = (v) => v.replace(/\D/g, '').slice(0, 4)
  const creating = mode === 'create'
  const switchTo = (m) => { setMode(m); setError(null); setUnknown(false); setPin2(''); setChangePin(false) }

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(null); setUnknown(false)
    try {
      if (creating) { const r = await createAccount(name, pin, pin2); onLogged(r.account) }
      else {
        const r = changePin ? await login(name, pin, np, np2) : await login(name, pin)
        if (r.needCreate) setUnknown(true)
        else if (r.changePin) setChangePin(true)
        else onLogged(r.account)
      }
    } catch (err) { setError(errText(err)) } finally { setBusy(false) }
  }
  return (
    <form className="panel acc-form" onSubmit={submit}>
      <div className="row between"><h3>{t('acc.title2')}</h3><button type="button" className="ghost tiny-btn" onClick={onClose}>{t('btn.close')}</button></div>
      <Segmented value={mode} onChange={switchTo} options={[['login', t('acc.tabLogin')], ['create', t('acc.tabCreate')]]} />
      <p className="muted small">{creating ? t('acc.textCreate') : t('acc.text')}</p>
      <label htmlFor="pz-app-1">{t('acc.name')}</label>
      <input id="pz-app-1" name="pz-app-1" value={name} onChange={(e) => { setName(e.target.value); setUnknown(false); setChangePin(false) }} placeholder={t('acc.namePh')} maxLength={30} autoComplete="username" />
      <label htmlFor="pz-app-2">{t('acc.pinLabel')}</label>
      <input id="pz-app-2" name="pz-app-2" className="pin-input" value={pin} onChange={(e) => setPin(digits(e.target.value))} inputMode="numeric" type="password" placeholder="••••" autoComplete={creating ? 'new-password' : 'current-password'} />
      <p className="pin-hint">{t('acc.pinHint')}</p>
      {creating && (
        <>
          <label htmlFor="pz-app-3">{t('acc.pin2')}</label>
          <input id="pz-app-3" name="pz-app-3" className="pin-input" value={pin2} onChange={(e) => setPin2(digits(e.target.value))} inputMode="numeric" type="password" placeholder="••••" autoComplete="new-password" />
        </>
      )}
      {changePin && mode === 'login' && (
        <>
          <p className="warn">{t('acc.tempOk')}</p>
          <label htmlFor="pz-app-5">{t('acc.newPin')}</label>
          <input id="pz-app-5" name="pz-app-5" className="pin-input" value={np} onChange={(e) => setNp(digits(e.target.value))} inputMode="numeric" type="password" placeholder="••••" autoComplete="new-password" />
          <label htmlFor="pz-app-6">{t('acc.pin2')}</label>
          <input id="pz-app-6" name="pz-app-6" className="pin-input" value={np2} onChange={(e) => setNp2(digits(e.target.value))} inputMode="numeric" type="password" placeholder="••••" autoComplete="new-password" />
        </>
      )}
      {unknown && <p className="warn">{t('acc.unknown')} <button type="button" className="link" onClick={() => switchTo('create')}>{t('acc.tabCreate')}</button></p>}
      <button className="primary" type="submit" disabled={busy}>{creating ? t('acc.create') : changePin ? t('acc.saveNewPin') : t('acc.login')}</button>
      {mode === 'login' && <div className="foot-links"><SupportLink type="pin" presetName={name} labelKey="acc.forgot" /></div>}
      {error && <p className="error">{error}</p>}
    </form>
  )
}

// ---------- Reconnexion par QR code (invité qui a perdu sa session pendant la partie) ----------
function Reconnect({ code, token, onLogged }) {
  const { t, errText } = useI18n()
  const [error, setError] = useState(null)
  const done = useRef(false)
  useEffect(() => {
    if (done.current) return
    done.current = true
    reconnectLogin(code, token).then((r) => { onLogged(r.account); window.history.replaceState({}, '', `?g=${code}`); window.dispatchEvent(new Event('popstate')) })
      .catch((e) => setError(errText(e)))
  }, []) // eslint-disable-line
  return (
    <div className="center-box">
      <div className="panel">
        <h3>{t('rc2.joining')}</h3>
        {error ? <><p className="error">{error}</p><button onClick={() => go(null)}>{t('btn.home')}</button></> : <p className="muted">{t('loading')}</p>}
      </div>
    </div>
  )
}

// Invité → compte : garde les points gagnés en invité
export function UpgradeGuest({ name: name0 = '', compact = false }) {
  const { t, errText } = useI18n()
  const [open, setOpen] = useState(!compact)
  const [name, setName] = useState(name0)
  const [pin, setPin] = useState('')
  const [pin2, setPin2] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const digits = (v) => v.replace(/\D/g, '').slice(0, 4)
  if (!open) return <button className="ghost" onClick={() => setOpen(true)}>{t('up.btn')}</button>
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError(null)
    // On revient à l'accueil (le joueur change d'identité) avec un message de confirmation
    try { await upgradeGuest(name, pin, pin2, (r) => { try { sessionStorage.setItem('pz_flash', t('up.done', { n: r.kept?.points || 0 })) } catch { /* rien */ } go(null) }) } catch (err) { setError(errText(err)); setBusy(false) }
  }
  return (
    <form className="panel upgrade" onSubmit={submit}>
      <h3>{t('up.title')}</h3>
      <p className="muted">{t('up.text')}</p>
      <label htmlFor="pz-up-1">{t('acc.name')}</label>
      <input id="pz-up-1" name="pz-up-1" value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoComplete="username" />
      <label htmlFor="pz-up-2">{t('acc.pin')}</label>
      <input id="pz-up-2" name="pz-up-2" className="pin-input" value={pin} onChange={(e) => setPin(digits(e.target.value))} inputMode="numeric" type="password" placeholder="••••" autoComplete="new-password" />
      <label htmlFor="pz-up-3">{t('acc.pin2')}</label>
      <input id="pz-up-3" name="pz-up-3" className="pin-input" value={pin2} onChange={(e) => setPin2(digits(e.target.value))} inputMode="numeric" type="password" placeholder="••••" autoComplete="new-password" />
      <button className="primary red" type="submit" disabled={busy}>{t('up.go')}</button>
      {error && <p className="error">{error}</p>}
    </form>
  )
}

// Pied de page : contacter l'admin (connecté ou non), nouveautés, accès admin
function Footer({ presetName = '' }) {
  const { t } = useI18n()
  const [news, setNews] = useState(false)
  const [privacy, setPrivacy] = useState(false)
  return (
    <>
      <div className="foot-links"><SupportLink type="contact" presetName={presetName} /></div>
      <div className="foot-links">
        <button type="button" className="link faint" onClick={() => setNews(true)}>{t('news.btn')}</button>
        <span className="faint"> · </span>
        <button type="button" className="link faint" onClick={() => setPrivacy(true)}>{t('privacy.link')}</button>
      </div>
      {news && <NewsModal onClose={() => setNews(false)} />}
      {privacy && <PrivacyModal onClose={() => setPrivacy(false)} />}
    </>
  )
}

// Confidentialité : dans un popup (on ferme et on revient où on était), dans la langue choisie
function PrivacyModal({ onClose }) {
  const { t } = useI18n()
  const sec = [
    ['pv.h1', ['pv.l1', 'pv.l2', 'pv.l3', 'pv.l4', 'pv.l5', 'pv.l6'], 'pv.p1'],
    ['pv.h2', ['pv.l7', 'pv.l8', 'pv.l9']],
    ['pv.h3', [], 'pv.p3'],
    ['pv.h4', [], 'pv.p4'],
  ]
  return (
    <Modal onClose={onClose}>
      <div className="privacy">
        <h2>{t('privacy.link')}</h2>
        <p className="lead">{t('pv.lead')}</p>
        {sec.map(([h, items, para]) => (
          <section key={h}>
            <h3>{t(h)}</h3>
            {items.length > 0 && <ul>{items.map((k) => <li key={k}><b>{t(k + 'b')}</b> {t(k)}</li>)}</ul>}
            {para && <p>{t(para)}</p>}
          </section>
        ))}
        <button type="button" className="primary modal-ok" onClick={onClose}>{t('pv.back')}</button>
      </div>
    </Modal>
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
          {(() => {
            const d = e[lang] || e.fr || {}
            if (Array.isArray(d)) return <ul>{d.map((x, i) => <li key={i}>{x}</li>)}</ul>
            return ['new', 'changed', 'fixed'].filter((k) => d[k]?.length).map((k) => (
              <div key={k} className={`news-cat news-${k}`}>
                <div className="news-cat-head"><span className="news-tag">{t(`news.cat.${k}`)}</span><span className="muted small">{d[k].length}</span></div>
                <ul>{d[k].map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
            ))
          })()}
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
  const { value: me } = useValue(account.guest ? null : `accounts/${account.id}`)
  const run = async (fn) => { setBusy(true); setError(null); try { await fn() } catch (e) { setError(errText(e)) } finally { setBusy(false) } }
  const st = me?.stats || {}
  const [flash] = useState(() => { try { const f = sessionStorage.getItem('pz_flash'); sessionStorage.removeItem('pz_flash'); return f } catch { return null } })
  return (
    <div className="center-box">
      <Brand />
      <div className="panel account-bar">
        <div>
          <div className="muted small">{account.guest ? t('acc.asGuest') : t('acc.as', { name: '' })}</div>
          <div className="acc-name">{me?.name || account.name}{account.guest && <span className="tag">{t('acc.guestTag')}</span>}</div>
          {account.guest
            ? <div className="acc-stats">{t('acc.guestNoRank')}</div>
            : <div className="acc-stats">{t('me.points', { n: st.points || 0 })} · {t('me.wins', { n: st.wins || 0 })} · {t('me.games', { n: st.games || 0 })}</div>}
        </div>
        <button className="ghost" onClick={onLogout}>{account.guest ? t('acc.guestLeave') : t('acc.logout')}</button>
      </div>
      {flash && <p className="ok panel">{flash}</p>}
      <ResumeGame uid={account.id} />
      {account.guest ? <UpgradeGuest name={account.name} compact /> : <HistoryButton />}
      <div className="panel join-panel">
        <h3>{t('home.join')}</h3>
        <label htmlFor="pz-app-4">{t('home.codeLabel')}</label>
        <div className="code-field"><span className="hash">#</span><input id="pz-app-4" name="pz-app-4" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4))} placeholder="ABCD" className="code-input" autoCapitalize="characters" autoComplete="off" /></div>
        <p className="muted small">{t('home.codeHint')}</p>
        <button className="primary" disabled={busy || code.length !== 4} onClick={() => run(async () => { await api('join', { code }); go(code) })}>{t('btn.join')}</button>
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

// Partie en cours : bouton pour y retourner (après être revenu à l'accueil)
function ResumeGame({ uid }) {
  const { t } = useI18n()
  const [code] = useState(() => { try { return localStorage.getItem('pz_lastGame') } catch { return null } })
  const { value: pub } = useValue(code ? `games/${code}/pub` : null)
  if (!code || !pub || pub.status === 'ended' || !pub.players?.[uid]) return null
  return (
    <div className="panel resume">
      <div><div className="kicker">{t(pub.status === 'lobby' ? 'resume.lobby' : 'resume.playing')}</div><div className="big-code">{code}</div></div>
      <button className="primary red" onClick={() => go(code)}>{t('resume.btn')}</button>
    </div>
  )
}

function GameRouter({ code, account }) {
  const { t, errText, setGameBoth } = useI18n()
  const uid = account.id
  const { loading, game } = useGame(code, uid)
  // Les règles s'adaptent à la partie affichée
  useEffect(() => { setCurrentGame(game || null) }, [game])
  useEffect(() => () => setCurrentGame(null), [])
  // On retient la partie en cours, pour pouvoir la reprendre depuis l'accueil
  useEffect(() => { if (game?.players?.[uid] && game.status !== 'ended' && !demoFrame) { try { localStorage.setItem('pz_lastGame', code) } catch { /* rien */ } } }, [game?.status, !!game?.players?.[uid]]) // eslint-disable-line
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
      <div className="center-box"><div className="panel"><h3>{t('ip.title')}</h3><p>{t('ip.text')}</p><p className="muted small">{t('ip.reconnect')}</p>
        <div className="row"><button onClick={() => go(code, true)}>{t('btn.watchPublic')}</button><button onClick={() => go(null)}>{t('btn.back')}</button></div></div></div>
    )
    return <div className="center-box">{joinError ? <p className="error">{joinError}</p> : <p className="muted">{t('loading')}</p>}</div>
  }
  if (game.status === 'lobby') return <Lobby code={code} game={game} pid={uid} />
  if (game.status === 'playing') return <Game code={code} game={game} pid={uid} />
  return <End code={code} game={game} pid={uid} />
}
