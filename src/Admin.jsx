// ============================================================
//  Page admin (adresse : /?admin) — en français uniquement
//  Demandes des joueurs (code oublié…), comptes, parties, réglages.
//  Toutes les actions passent par le serveur, qui vérifie le code admin.
// ============================================================
import { useState, useEffect, useCallback } from 'react'
import { signInWithCustomToken, signOut, onAuthStateChanged } from 'firebase/auth'
import { adminAuth, adminDb, api, useValue, composeGame } from './firebase'
import { ChatThread } from './Support'
import { ConfirmButton, Section, Switch, Segmented } from './ui'
import { ROLES, ROLE_ORDER, byNumber, defaultDistribution, MIN_PLAYERS, MAX_PLAYERS } from './engine'
import Game from './Game'
import End from './End'
import { useI18n } from './i18n'
import { Brand } from './App'

const A = { asAdmin: true }
const fmt = (at) => (at ? new Date(at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—')
const telHref = (p) => `tel:${String(p).replace(/\s/g, '')}`
const smsHref = (p, body) => `sms:${String(p).replace(/\s/g, '')}${/iPhone|iPad|Mac/.test(navigator.userAgent) ? '&' : '?'}body=${encodeURIComponent(body)}`

export default function Admin() {
  const [state, setState] = useState({ ready: false, ok: false })
  useEffect(() => onAuthStateChanged(adminAuth, async (u) => {
    if (!u) return setState({ ready: true, ok: false })
    try { const r = await u.getIdTokenResult(); setState({ ready: true, ok: !!r.claims?.admin }) } catch { setState({ ready: true, ok: false }) }
  }), [])
  if (!state.ready) return <div className="center-box"><p className="muted">Chargement…</p></div>
  if (!state.ok) return <AdminGate />
  return <AdminPanel onLogout={() => signOut(adminAuth)} />
}

function AdminGate() {
  const { errText } = useI18n()
  const [isSet, setIsSet] = useState(null)
  const [code, setCode] = useState('')
  const [code2, setCode2] = useState('')
  const [setupKey, setSetupKey] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { api('adminStatus').then((r) => setIsSet(r.set)).catch(() => setIsSet('error')) }, [])
  const submit = async (e) => {
    e.preventDefault(); setError(null); setBusy(true)
    try {
      const r = await api('adminLogin', { secret: code, secret2: code2, create: isSet === false, setupKey })
      await signInWithCustomToken(adminAuth, r.token)
    } catch (err) { setError(errText(err)) } finally { setBusy(false) }
  }
  return (
    <div className="center-box">
      <BackToSite />
      <Brand small />
      <form className="panel" onSubmit={submit}>
        <h3>Espace admin</h3>
        {isSet === null && <p className="muted">Chargement…</p>}
        {isSet === 'error' && <p className="error">Le serveur ne répond pas.</p>}
        {isSet === false && <p className="warn">Première visite : entre la clé d’installation (variable ADMIN_SETUP_KEY dans Netlify), puis choisis le code admin (6 caractères minimum).</p>}
        {isSet === false && (<><label htmlFor="pz-admin-0">Clé d’installation</label><input id="pz-admin-0" name="pz-admin-0" type="password" value={setupKey} onChange={(e) => setSetupKey(e.target.value)} /></>)}
        {(isSet === true || isSet === false) && (
          <>
            <label htmlFor="pz-admin-1">Code admin</label>
            <input id="pz-admin-1" name="pz-admin-1" type="password" value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
            {isSet === false && (<><label htmlFor="pz-admin-2">Confirme le code</label><input id="pz-admin-2" name="pz-admin-2" type="password" value={code2} onChange={(e) => setCode2(e.target.value)} /></>)}
            <button className="primary red" type="submit" disabled={busy}>{isSet === false ? 'Créer le code admin' : 'Entrer'}</button>
          </>
        )}
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  )
}

function AdminPanel({ onLogout }) {
  const [tab, setTab] = useState('tickets')
  const { value: support } = useValue('support', adminDb)
  const unread = Object.values(support || {}).filter((x) => x.unreadAdmin).length
  const tabs = [['tickets', `Demandes${unread ? ` (${unread})` : ''}`], ['demo', 'Démo'], ['accounts', 'Comptes'], ['games', 'Parties'], ['settings', 'Réglages']]
  return (
    <div className="page admin">
      <BackToSite />
      <Brand small />
      <div className="tabs">{tabs.map(([k, l]) => <button key={k} className={tab === k ? 'sel' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'tickets' && <Tickets support={support} />}
      {tab === 'demo' && <Demo />}
      {tab === 'accounts' && <Accounts />}
      {tab === 'games' && <Games />}
      {tab === 'settings' && <Settings onLogout={onLogout} />}
    </div>
  )
}

function BackToSite() {
  return <button className="ghost back-site" onClick={() => { window.location.href = window.location.pathname }}>← Retour au site</button>
}

// ---------- Partie de démonstration ----------
const DEMO_KEY = 'pz_demo_code'
function Demo() {
  const [code, setCode] = useState(() => { try { return sessionStorage.getItem(DEMO_KEY) } catch { return null } })
  const keep = (c) => { try { c ? sessionStorage.setItem(DEMO_KEY, c) : sessionStorage.removeItem(DEMO_KEY) } catch { /* rien */ } setCode(c) }
  return code ? <DemoRun code={code} onNew={() => keep(null)} /> : <DemoSetup onCreated={keep} />
}

function DemoSetup({ onCreated }) {
  const { t, roleName } = useI18n()
  const [n, setN] = useState(8)
  const [minutes, setMinutes] = useState(5)
  const [decoys, setDecoys] = useState(true)
  const [deadBets, setDeadBets] = useState(true)
  const [contact, setContact] = useState(true)
  const [shotDelay, setShotDelay] = useState(5)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const dist = defaultDistribution(n)
  return (
    <div className="panel settings-panel">
      <h3>Partie de démonstration</h3>
      <p className="muted small">{t('demo.text')}</p>
      <div className="field-label">{t('demo.players')}</div>
      <div className="stepper-big">
        <button type="button" disabled={n <= MIN_PLAYERS} onClick={() => setN(n - 1)}>−</button>
        <b>{n}</b>
        <button type="button" disabled={n >= MAX_PLAYERS} onClick={() => setN(n + 1)}>+</button>
      </div>
      <div className="chips">{ROLE_ORDER.filter((r) => dist[r] > 0).map((r) => <span key={r} className="chip-s"><span className="swatch" style={{ background: ROLES[r].color }} />{dist[r]} × {roleName(r)}</span>)}</div>
      <Section open title={t('set.rhythm')} summary={`${minutes} min · ${shotDelay === 0 ? t('lobby.instant') : `${shotDelay} s`}`}>
        <div className="field-label">{t('set.roundLen')}</div>
        <Segmented value={minutes} onChange={setMinutes} options={[2, 3, 4, 5, 7, 10, 15].map((m) => [m, `${m} min`])} />
        <div className="field-label">{t('lobby.shotDelay')}</div>
        <Segmented value={shotDelay} onChange={setShotDelay} options={[0, 3, 5, 10].map((d) => [d, d === 0 ? t('lobby.instant') : `${d} s`])} />
      </Section>
      <Section title={t('set.options')} summary={[contact && t('set.contactShort'), decoys && t('set.decoysShort'), deadBets && t('set.betsShort')].filter(Boolean).join(' · ') || '—'}>
        <Switch label={t('set.decoys')} hint={t('set.decoys.d')} value={decoys} onChange={setDecoys} />
        <Switch label={t('set.contact')} hint={t('set.contact.d')} value={contact} onChange={setContact} />
        <Switch label={t('set.bets')} hint={t('set.bets.d')} value={deadBets} onChange={setDeadBets} />
      </Section>
      <button className="primary red big" disabled={busy} onClick={async () => {
        setBusy(true); setErr(null)
        try { const r = await api('adminDemoCreate', { n, minutes, decoys, deadBets, shotDelay, contact }, A); onCreated(r.code) } catch (e) { setErr(e.key || 'Erreur') } finally { setBusy(false) }
      }}>{t('demo.launch')}</button>
      {err && <p className="error">{err}</p>}
    </div>
  )
}

function DemoRun({ code, onNew }) {
  const { t } = useI18n()
  const [data, setData] = useState(null)
  const [as, setAs] = useState(null)
  const [msg, setMsg] = useState(null)
  const load = useCallback(() => api('adminDemoView', { code }, A).then(setData).catch(() => setData({ gone: true })), [code])
  useEffect(() => { load(); const iv = setInterval(load, 1500); return () => clearInterval(iv) }, [load])
  if (!data) return <div className="panel"><p className="muted">Chargement…</p></div>
  if (data.gone) return <div className="panel"><p>Cette démo n’existe plus.</p><button onClick={onNew}>Nouvelle démo</button></div>
  const { pub, priv, secret } = data
  const ids = byNumber({ players: pub.players })
  const viewer = as && pub.players[as] ? as : ids[0]
  const game = composeGame(pub, priv?.[viewer], viewer)
  const host = async (op) => { setMsg(null); try { await api('adminDemo', { code, sub: 'host', op }, A); load() } catch (e) { setMsg(e.key) } }
  const actFn = async (action, body) => { await api('adminDemo', { code, as: viewer, sub: action, ...body }, A); load() }
  const inf = (id) => secret.infection?.[id] != null && secret.infection[id] <= pub.round
  const label = (id) => `n°${pub.players[id].number} ${pub.players[id].name}`
  return (
    <>
      <div className="panel">
        <h3>Démo {code} · {pub.status === 'ended' ? 'terminée' : `round ${pub.round}`}</h3>
        <div className="row wrap">
          {pub.status === 'playing' && (pub.pausedRemaining != null
            ? <button onClick={() => host('resume')}>Reprendre</button>
            : <button onClick={() => host('pause')}>Pause</button>)}
          {pub.status === 'playing' && <button onClick={() => host('endRound')}>Finir le round</button>}
          {pub.status === 'playing' && <ConfirmButton onConfirm={() => host('stop')}>Arrêter</ConfirmButton>}
          <button onClick={() => host('restart')}>Rejouer (mêmes réglages, nouveaux rôles)</button>
          <a className="btn-a" href={`?g=${code}&ecran=1`} target="_blank" rel="noreferrer">Écran public</a>
          <button className="ghost" onClick={onNew}>Nouvelle démo</button>
        </div>
        {msg && <p className="error">{msg}</p>}
      </div>

      <div className="panel">
        <h3>Vue d’ensemble (visible seulement ici)</h3>
        <table className="results god">
          <thead><tr><th>n°</th><th>Joueur</th><th>Rôle</th><th>État</th></tr></thead>
          <tbody>{ids.map((id) => {
            const p = pub.players[id]; const role = secret.roles[id]
            return (
              <tr key={id} className={id === viewer ? 'me' : ''}>
                <td>{p.number}</td><td>{p.name}</td>
                <td><span className="swatch" style={{ background: ROLES[role]?.color }} />{secret.subs?.[id] ? t(`sub.${secret.subs[id]}`) : t(`role.${role}`)}{id === secret.antibody ? <span className="tag">anticorps</span> : null}</td>
                <td>{p.alive ? 'Vivant' : `Mort M${p.deathRound}`} {p.alive && inf(id) ? <span className="inf">· infecté</span> : null}</td>
              </tr>
            )
          })}</tbody>
        </table>
        <p className="muted small">
          Remède : {pub.cure?.impossible ? 'impossible' : `étape ${pub.cure?.streak || 0}/2`}
          {secret.pending?.virus ? ` · Virus programmé sur ${label(secret.pending.virus.target)}` : ''}
          {secret.pending?.research ? ` · Recherche sur ${label(secret.pending.research.target)}` : ''}
        </p>
      </div>

      <div className="panel">
        <h3>Voir l’écran de…</h3>
        <div className="demo-grid">
          {ids.map((id) => (
            <button key={id} className={`${id === viewer ? 'sel' : ''} ${pub.players[id].alive ? '' : 'dead'}`} onClick={() => setAs(id)}>
              <span className="swatch" style={{ background: ROLES[secret.roles[id]]?.color }} />{label(id)}
            </button>
          ))}
        </div>
        <div className="demo-frame">
          <span className="kicker">Téléphone de {pub.players[viewer]?.name}</span>
          {game && (game.status === 'ended'
            ? <End code={code} game={game} pid={viewer} publicView />
            : <Game key={viewer} code={code} game={game} pid={viewer} actFn={actFn} />)}
        </div>
      </div>
    </>
  )
}

// ---------- Demandes ----------
function Tickets({ support }) {
  const [openId, setOpenId] = useState(null)
  const [filter, setFilter] = useState('open')
  const list = Object.entries(support || {}).map(([id, x]) => ({ id, ...x }))
    .filter((x) => (filter === 'all' ? true : filter === 'open' ? x.status !== 'resolved' : x.status === 'resolved'))
    .sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0))
  if (openId && support?.[openId]) return <TicketDetail id={openId} ticket={support[openId]} onBack={() => setOpenId(null)} />
  return (
    <div className="panel">
      <h3>Demandes des joueurs</h3>
      <div className="row wrap">{[['open', 'En cours'], ['resolved', 'Résolues'], ['all', 'Toutes']].map(([k, l]) => <button key={k} className={filter === k ? 'sel' : ''} onClick={() => setFilter(k)}>{l}</button>)}</div>
      {list.length === 0 && <p className="muted">Aucune demande.</p>}
      <ul className="admin-list">
        {list.map((x) => {
          const msgs = Object.values(x.messages || {}).sort((a, b) => a.at - b.at)
          const last = msgs[msgs.length - 1]
          return (
            <li key={x.id} onClick={() => setOpenId(x.id)} className={x.unreadAdmin ? 'unread' : ''}>
              <div className="al-top"><b>{x.name}</b><span className="tag">{x.type === 'pin' ? 'Code oublié' : 'Question'}</span>{x.status === 'resolved' && <span className="tag">résolue</span>}<span className="muted small al-date">{fmt(x.lastAt)}</span></div>
              <div className="muted small">{last ? `${last.from === 'admin' ? 'Toi : ' : ''}${last.text}` : ''}</div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function TicketDetail({ id, ticket, onBack }) {
  const { value: acc } = useValue(ticket.accountId ? `accounts/${ticket.accountId}` : null)
  const [newPin, setNewPin] = useState(null)
  const [err, setErr] = useState(null)
  const op = (o) => api('adminTicket', { id, op: o }, A)
  useEffect(() => { if (ticket.unreadAdmin) op('read').catch(() => {}) }, [ticket.unreadAdmin]) // eslint-disable-line
  const pinMsg = newPin ? `Ton code temporaire Patient Zero : ${newPin} (valable 48 h). Connecte-toi avec le pseudo « ${acc?.name || ticket.name} » et ce code : le site te demandera d’en choisir un nouveau.` : ''
  return (
    <div className="panel">
      <button className="ghost" onClick={onBack}>← Retour aux demandes</button>
      <h3>{ticket.name}</h3>
      <div className="admin-info">
        <div>Type : <b>{ticket.type === 'pin' ? 'Code oublié' : 'Question'}</b> · reçue le {fmt(ticket.at)}</div>
        <div>Compte : {acc ? <b>trouvé ({acc.stats?.points || 0} pts, {acc.stats?.games || 0} parties)</b> : <span className="warn">aucun compte à ce nom (vérifie l’orthographe dans l’onglet Comptes)</span>}</div>
        {(ticket.discord || ticket.phone) && (
          <div className="row wrap">
            <span>Discord / contact : <b>{ticket.discord || ticket.phone}</b></span>
            <button className="tiny" onClick={() => navigator.clipboard?.writeText(ticket.discord || ticket.phone).catch(() => {})}>Copier</button>
            {/^[+\d][\d .-]{7,}$/.test(ticket.discord || ticket.phone || '') && <a className="btn-a" href={smsHref(ticket.discord || ticket.phone, newPin ? pinMsg : `Salut ${ticket.name} !`)}>SMS</a>}
          </div>
        )}
      </div>
      {acc && (
        <div className="pin-box">
          {!newPin ? (
            <>
              <p className="muted small">Vérifie d’abord que c’est bien la bonne personne. Les codes sont chiffrés : on ne peut pas les relire. On génère un code temporaire (48 h) : à sa connexion, la personne devra choisir son propre code.</p>
              <ConfirmButton className="primary" onConfirm={async () => { try { const r = await api('adminAccount', { id: ticket.accountId, op: 'resetPin' }, A); setNewPin(r.pin) } catch (e) { setErr(e.key || 'Erreur') } }}>Générer un code temporaire</ConfirmButton>
            </>
          ) : (
            <>
              <p>Code temporaire (48 h) : <b className="mono big-pin">{newPin}</b></p>
              <div className="row wrap">
                <button className="primary red" onClick={() => api('adminReply', { id, text: pinMsg }, A)}>Envoyer le code dans la discussion</button>
                <button onClick={() => navigator.clipboard?.writeText(pinMsg).catch(() => {})}>Copier le message (pour Discord)</button>
              </div>
            </>
          )}
        </div>
      )}
      {err && <p className="error">{err}</p>}
      <ChatThread ticket={ticket} side="admin" onSend={(x) => api('adminReply', { id, text: x }, A)} labels={{ admin: 'Toi (admin)', user: ticket.name, placeholder: 'Répondre…', send: 'Envoyer' }} />
      <div className="row wrap">
        {ticket.status === 'resolved'
          ? <button onClick={() => op('reopen')}>Rouvrir</button>
          : <button onClick={() => op('resolve')}>Marquer résolue</button>}
        <ConfirmButton className="ghost" onConfirm={async () => { await op('delete'); onBack() }}>Supprimer (efface aussi le numéro)</ConfirmButton>
      </div>
    </div>
  )
}

// ---------- Comptes ----------
function Accounts() {
  const { value } = useValue('accounts')
  const [q, setQ] = useState('')
  const [pins, setPins] = useState({})
  const run = (id, o) => api('adminAccount', { id, op: o }, A)
  const list = Object.entries(value || {}).map(([id, a]) => ({ id, ...a }))
    .filter((a) => !q || a.name?.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
  return (
    <div className="panel">
      <h3>Comptes ({Object.keys(value || {}).length})</h3>
      <input id="pz-admin-3" name="pz-admin-3" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un nom…" />
      <ul className="admin-list static">
        {list.map((a) => (
          <li key={a.id}>
            <div className="al-top"><b>{a.name}</b><span className="muted small al-date">{a.stats?.points || 0} pts · {a.stats?.wins || 0} V · {a.stats?.games || 0} parties</span></div>
            {pins[a.id] && <p>Code temporaire (48 h) : <b className="mono big-pin">{pins[a.id]}</b></p>}
            <div className="row wrap">
              <ConfirmButton className="tiny-btn" onConfirm={async () => { const r = await run(a.id, 'resetPin'); setPins({ ...pins, [a.id]: r.pin }) }}>Code temporaire</ConfirmButton>
              <ConfirmButton className="tiny-btn" onConfirm={() => run(a.id, 'resetStats')}>Remettre les points à zéro</ConfirmButton>
              <ConfirmButton className="tiny-btn" onConfirm={() => run(a.id, 'delete')}>Supprimer</ConfirmButton>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------- Parties ----------
const STATUS = { lobby: 'Salon', playing: 'En cours', ended: 'Terminée' }
function Games() {
  const [list, setList] = useState(null)
  const load = useCallback(() => api('adminGames', {}, A).then((r) => setList((r.games || []).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)))).catch(() => setList([])), [])
  useEffect(() => { load(); const iv = setInterval(load, 15000); return () => clearInterval(iv) }, [load])
  const del = async (codes) => { await api('adminDeleteGames', { codes }, A); load() }
  if (!list) return <div className="panel"><p className="muted">Chargement…</p></div>
  const ended = list.filter((g) => g.status === 'ended')
  return (
    <div className="panel">
      <h3>Parties ({list.length})</h3>
      <div className="row wrap">
        <button onClick={load}>Actualiser</button>
        {ended.length > 0 && <ConfirmButton onConfirm={() => del(ended.map((g) => g.code))}>Supprimer les {ended.length} parties terminées</ConfirmButton>}
      </div>
      <ul className="admin-list static">
        {list.map((g) => (
          <li key={g.code}>
            <div className="al-top"><b className="mono">{g.code}</b><span className="tag">{STATUS[g.status] || g.status}</span>{g.demo && <span className="tag">démo</span>}<span className="muted small al-date">{fmt(g.createdAt)}</span></div>
            <div className="muted small">{g.players.join(', ') || '—'}{g.status === 'playing' ? ` · round ${g.round}` : ''}</div>
            <div className="row wrap">
              <a className="btn-a" href={`?g=${g.code}&ecran=1`} target="_blank" rel="noreferrer">Écran public</a>
              <ConfirmButton className="tiny-btn" onConfirm={() => del([g.code])}>Supprimer</ConfirmButton>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------- Réglages ----------
function Settings({ onLogout }) {
  const [c1, setC1] = useState('')
  const [c2, setC2] = useState('')
  const [msg, setMsg] = useState(null)
  return (
    <div className="panel">
      <h3>Réglages admin</h3>
      <label htmlFor="pz-admin-4">Nouveau code admin (6 caractères minimum)</label>
      <input id="pz-admin-4" name="pz-admin-4" type="password" value={c1} onChange={(e) => setC1(e.target.value)} />
      <label htmlFor="pz-admin-5">Confirme</label>
      <input id="pz-admin-5" name="pz-admin-5" type="password" value={c2} onChange={(e) => setC2(e.target.value)} />
      <button disabled={c1.length < 6 || c1 !== c2} onClick={async () => { await api('adminChangeCode', { secret: c1 }, A); setC1(''); setC2(''); setMsg('Code admin modifié.') }}>Changer le code admin</button>
      {msg && <p className="warn">{msg}</p>}
      <PlaylistSetting />
      <button className="ghost" onClick={onLogout}>Quitter l’espace admin</button>
    </div>
  )
}

// Playlist conseillée par défaut : proposée (QR code) sur l'écran public de chaque nouvelle partie
function PlaylistSetting() {
  const [url, setUrl] = useState('')
  const [msg, setMsg] = useState(null)
  useEffect(() => { api('adminGetPlaylist', {}, A).then((r) => setUrl(r.url || '')).catch(() => {}) }, [])
  return (
    <div className="admin-playlist">
      <h4>Playlist conseillée</h4>
      <p className="muted small">Colle le lien de partage d’une playlist (Spotify, Deezer, YouTube Music ou Apple Music). Elle sera proposée avec un QR code sur l’écran public de chaque nouvelle partie. L’hôte peut la changer dans le salon. Laisse vide pour ne rien afficher.</p>
      <input id="pz-admin-pl" name="pz-admin-pl" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://open.spotify.com/playlist/…" />
      <button onClick={async () => { try { const r = await api('adminSetPlaylist', { url }, A); setUrl(r.url || ''); setMsg(r.url ? 'Playlist enregistrée.' : 'Playlist retirée.') } catch { setMsg('Lien non reconnu : colle le lien de partage de la playlist.') } }}>Enregistrer la playlist</button>
      {msg && <p className="warn">{msg}</p>}
    </div>
  )
}
