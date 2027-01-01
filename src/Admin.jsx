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
import { VirusReplay } from './Live'
import { Circle } from './ui'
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
  const tabs = [['tickets', `Demandes${unread ? ` (${unread})` : ''}`], ['played', 'Parties jouées'], ['demo', 'Démo'], ['accounts', 'Comptes'], ['games', 'Parties en base'], ['settings', 'Réglages']]
  return (
    <div className="page admin">
      <BackToSite />
      <Brand small />
      <div className="tabs">{tabs.map(([k, l]) => <button key={k} className={tab === k ? 'sel' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'tickets' && <Tickets support={support} />}
      {tab === 'played' && <Played />}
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
  const { roleName } = useI18n()
  const [n, setN] = useState(8)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const dist = defaultDistribution(n)
  return (
    <div className="panel settings-panel">
      <h3>Partie de démonstration</h3>
      <p className="muted small">Une vraie partie avec de faux joueurs : même salon, mêmes réglages, mêmes écrans que pour les joueurs. Tu ouvres le téléphone de chaque faux joueur pour jouer à sa place. Le joueur n°1 est l’hôte : c’est lui qui règle et lance la partie.</p>
      <div className="field-label">Nombre de joueurs</div>
      <div className="stepper-big">
        <button type="button" disabled={n <= MIN_PLAYERS} onClick={() => setN(n - 1)}>−</button>
        <b>{n}</b>
        <button type="button" disabled={n >= MAX_PLAYERS} onClick={() => setN(n + 1)}>+</button>
      </div>
      <div className="chips">{ROLE_ORDER.filter((r) => dist[r] > 0).map((r) => <span key={r} className="chip-s"><span className="swatch" style={{ background: ROLES[r].color }} />{dist[r]} × {roleName(r)}</span>)}</div>
      <button className="primary red big" disabled={busy} onClick={async () => {
        setBusy(true); setErr(null)
        try { const r = await api('adminDemoCreate', { n }, A); onCreated(r.code) } catch (e) { setErr(e.key || 'Erreur') } finally { setBusy(false) }
      }}>Créer la démo</button>
      {err && <p className="error">{err}</p>}
    </div>
  )
}

function DemoRun({ code, onNew }) {
  const { t } = useI18n()
  const [data, setData] = useState(null)
  const [as, setAs] = useState(null)
  const [frames, setFrames] = useState({}) // joueur → adresse de son téléphone
  const load = useCallback(() => api('adminDemoView', { code }, A).then(setData).catch(() => setData({ gone: true })), [code])
  useEffect(() => { load(); const iv = setInterval(load, 2000); return () => clearInterval(iv) }, [load])
  const ids = data?.pub ? byNumber({ players: data.pub.players }) : []
  const viewer = as && data?.pub?.players?.[as] ? as : ids[0]
  useEffect(() => {
    if (!viewer || frames[viewer]) return
    api('adminDemoToken', { code, as: viewer }, A).then((r) => setFrames((f) => ({ ...f, [viewer]: `?g=${code}&demoAs=${encodeURIComponent(r.token)}&demoName=${encodeURIComponent(r.name)}` }))).catch(() => {})
  }, [viewer, code]) // eslint-disable-line
  if (!data) return <div className="panel"><p className="muted">Chargement…</p></div>
  if (data.gone) return <div className="panel"><p>Cette démo n’existe plus.</p><button onClick={onNew}>Nouvelle démo</button></div>
  const { pub, secret } = data
  const inf = (id) => secret.infection?.[id] != null && secret.infection[id] <= pub.round
  const label = (id) => `${pub.players[id].number ? `n°${pub.players[id].number} ` : ''}${pub.players[id].name}`
  const status = pub.status === 'lobby' ? 'salon' : pub.status === 'ended' ? 'terminée' : pub.phase === 'break' ? `temps mort après la manche ${pub.round}` : `manche ${pub.round}`
  return (
    <>
      <div className="panel">
        <h3>Démo {code} · {status}</h3>
        {pub.status === 'lobby' && <p className="muted small">Ouvre le téléphone de {pub.players[pub.hostId]?.name} (l’hôte) pour régler la partie et la lancer, exactement comme un vrai hôte.</p>}
        <div className="row wrap">
          <a className="btn-a" href={`?g=${code}&ecran=1`} target="_blank" rel="noreferrer">Écran public</a>
          <button className="ghost" onClick={onNew}>Nouvelle démo</button>
        </div>
      </div>

      <div className="panel">
        <h3>Téléphone de…</h3>
        <div className="demo-grid">
          {ids.map((id) => (
            <button key={id} className={`${id === viewer ? 'sel' : ''} ${pub.players[id].alive === false ? 'dead' : ''}`} onClick={() => setAs(id)}>
              <span className="swatch" style={{ background: ROLES[secret.roles?.[id]]?.color || 'var(--line2)' }} />{label(id)}{id === pub.hostId ? ' · hôte' : ''}
            </button>
          ))}
        </div>
        <div className="demo-phone-wrap">
          {Object.entries(frames).map(([id, src]) => (
            <div key={id} className="demo-phone" style={{ display: id === viewer ? 'block' : 'none' }}>
              <div className="demo-phone-head"><b>{label(id)}</b><a className="btn-a" href={src} target="_blank" rel="noreferrer">Ouvrir dans un onglet</a></div>
              <iframe title={`Téléphone de ${pub.players[id]?.name}`} src={src} />
            </div>
          ))}
          {!frames[viewer] && <p className="muted">Ouverture du téléphone…</p>}
        </div>
      </div>

      <div className="panel">
        <h3>Vue d’ensemble (visible seulement ici)</h3>
        {pub.status === 'lobby' ? <p className="muted small">Les rôles seront tirés au lancement.</p> : (
          <>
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
          </>
        )}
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

// ---------- Parties jouées : revoir une partie en détail ----------
const KIND = {
  shot: 'Tir', journal: 'Enquête', test: 'Test d’infection', virus: 'Virus', antidote: 'Antidote', research: 'Recherche', vaccine: 'Vaccin',
  guard: 'Protection', witness: 'Témoin', contact: 'Prise de contact', virusVote: 'Vote du virus', minor: 'Pouvoir de petit rôle', claim: 'Revendication',
  scramble: 'Brouillage', follow: 'Filature', suspect: 'Suspect', quarantine: 'Vote de quarantaine', lastWords: 'Dernier souffle', bet: 'Pari',
  start: 'Lancement de la partie', pause: 'Pause', resume: 'Reprise', endRound: 'Fin de manche forcée', skipBreak: 'Temps mort passé', addBreak: '+30 s de temps mort',
  stop: 'Partie arrêtée', reset: 'Retour au salon (rejouer)', restart: 'Relance', reconnect: 'Reconnexion par QR code',
}
const WIN = { civils: 'Victoire des civils', terroristes: 'Victoire des terroristes', egalite: 'Égalité' }
const hms = (at) => (at ? new Date(at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '')
const dur = (a, b) => { if (!a || !b) return '—'; const m = Math.round((b - a) / 60000); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` }

function Played() {
  const [list, setList] = useState(null)
  const [open, setOpen] = useState(null)
  const [q, setQ] = useState('')
  const load = useCallback(() => api('adminPlayed', {}, A).then((r) => setList((r.games || []).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)))).catch(() => setList([])), [])
  useEffect(() => { load() }, [load])
  if (open) return <PlayedDetail id={open} onBack={() => { setOpen(null); load() }} />
  if (!list) return <div className="panel"><p className="muted">Chargement…</p></div>
  const shown = list.filter((g) => !q || `${g.code} ${g.players.join(' ')}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="panel">
      <h3>Parties jouées ({list.length})</h3>
      <p className="muted small">Toutes les parties lancées, même après « Rejouer » ou une suppression. Ouvre une partie pour voir qui avait quel rôle et tout ce qui s’est passé, minute par minute.</p>
      <div className="row wrap"><input placeholder="Chercher un code ou un joueur" value={q} onChange={(e) => setQ(e.target.value)} /><button onClick={load}>Actualiser</button></div>
      {shown.length === 0 && <p className="muted">Aucune partie.</p>}
      <ul className="admin-list played-list">
        {shown.map((g) => (
          <li key={g.id}>
            <button type="button" className="played-item" onClick={() => setOpen(g.id)}>
              <div className="al-top"><b className="mono">{g.code}</b>
                <span className={`tag played-${g.winner || g.status}`}>{g.status === 'ended' ? WIN[g.winner] || 'Terminée' : g.status === 'playing' ? `En cours · M${g.round}` : g.status}</span>
                {!g.audit && <span className="tag" title="Partie jouée avant le journal détaillé">reconstituée</span>}
                <span className="muted small al-date">{fmt(g.createdAt)}</span></div>
              <div className="muted small">{g.players.length} joueurs · {g.round ? `${g.round} manche(s)` : ''}{g.endedAt ? ` · ${dur(g.createdAt, g.endedAt)}` : ''}</div>
              <div className="small played-names">{g.players.join(', ')}</div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function PlayedDetail({ id, onBack }) {
  const { msg, roleName, t } = useI18n()
  const [data, setData] = useState(null)
  const [who, setWho] = useState('all')
  const [show, setShow] = useState({ act: true, pub: true, sec: true, err: true, host: true })
  const [phone, setPhone] = useState(null)
  useEffect(() => { api('adminPlayedView', { id }, A).then(setData).catch(() => setData({ gone: true })) }, [id])
  if (!data) return <div className="panel"><p className="muted">Chargement…</p></div>
  if (data.gone) return <div className="panel"><p className="muted">Partie introuvable.</p><button onClick={onBack}>Retour</button></div>
  const g = data.state
  const ids = byNumber(g)
  const P = g.players
  const label = (pid) => (P[pid] ? `${P[pid].name} (n°${P[pid].number ?? '?'})` : pid ? '?' : '—')
  const roleOf = (pid) => `${roleName(g.roles?.[pid], g.subs?.[pid])}`
  const game = { ...composeGame(data.pub, null, null), roles: g.roles, subs: g.subs }
  const res = g.result
  const hasAudit = Object.keys(data.audit || {}).length > 0

  // Journal complet : actions (journal admin), annonces publiques, infos secrètes de chaque joueur
  const rows = []
  for (const [k, a] of Object.entries(data.audit || {})) {
    const target = a.target ? ` → ${label(a.target)}` : a.targets ? ` → ${[].concat(a.targets).map(label).join(', ')}` : ''
    const extra = a.text ? ` « ${a.text} »` : a.yes != null ? (a.yes ? ' : oui' : ' : non') : a.bet ? ` (camp : ${a.bet.camp || '—'})` : ''
    const cat = a.ok === false ? 'err' : a.type === 'act' ? 'act' : 'host'
    rows.push({ at: a.at, k, cat, pid: a.by, round: a.round, text: <><b>{label(a.by)}</b> <span className="muted">[{roleOf(a.by)}]</span> · {KIND[a.kind] || a.kind}{target}{extra}{a.ok === false && <span className="played-err"> — refusé : {t(a.err)}</span>}</> })
  }
  for (const [k, f] of Object.entries(g.feed || {})) rows.push({ at: f.at, k: 'f' + k, cat: 'pub', round: f.round, text: <>📢 {msg(f, game)}</> })
  for (const [pid, notes] of Object.entries(g.notes || {})) {
    for (const [k, n] of Object.entries(notes || {})) rows.push({ at: n.at, k: 'n' + pid + k, cat: 'sec', pid, round: n.round, text: <>🔒 <b>{label(pid)}</b> voit : {msg(n, game)}</> })
  }
  const visible = rows
    .filter((r) => show[r.cat])
    .filter((r) => who === 'all' || r.pid === who || (r.cat === 'pub' && who === 'all'))
    .sort((a, b) => (a.at || 0) - (b.at || 0) || (a.k < b.k ? -1 : 1))
  let lastRound = null

  return (
    <>
      <div className="panel">
        <button onClick={onBack}>← Toutes les parties</button>
        <h3>Partie {g.code} · {fmt(g.createdAt)}</h3>
        <p><b>{g.status === 'ended' ? WIN[res?.winner] || 'Terminée' : g.status === 'playing' ? `En cours (manche ${g.round})` : g.status}</b>
          {res && <> · {t(res.reason || '')} {res.how?.k && res.how.k !== 'how.other' ? `(${msg(res.how, game)})` : ''}</>}</p>
        <p className="muted small">{ids.length} joueurs · {g.round || 0} manche(s) · durée {dur(g.createdAt, res?.at)} · manches de {Math.round((g.settings?.roundSeconds || 0) / 60 * 10) / 10} min · hôte : {label(g.hostId)}</p>
        {!hasAudit && <p className="warn small">Partie jouée avant le journal détaillé : les actions sont reconstituées à partir des annonces et des infos secrètes reçues par chaque joueur. Les actions refusées et les clics de l’hôte n’apparaissent pas.</p>}
      </div>

      <div className="panel">
        <h3>Joueurs et rôles</h3>
        <div className="table-wrap">
          <table className="end-table">
            <thead><tr><th>N°</th><th>Joueur</th><th>Rôle</th><th>État</th><th>Pts</th></tr></thead>
            <tbody>{ids.map((pid) => {
              const p = P[pid]
              return (
                <tr key={pid}>
                  <td>{p.number}</td>
                  <td>{p.name}{p.guest && <span className="tag">invité</span>}{pid === g.hostId && <span className="tag">hôte</span>}</td>
                  <td style={{ color: ROLES[g.roles?.[pid]]?.color }}>{roleOf(pid)}{pid === g.antibody && <span className="tag">anticorps</span>}</td>
                  <td>{p.alive === false ? `Mort M${p.deathRound} · ${p.deathCause === 'balle' ? `balle${p.killedBy ? ` de ${label(p.killedBy)}` : ''}` : 'virus'}` : g.infection?.[pid] != null ? 'Vivant · infecté' : 'Vivant'}</td>
                  <td>{res?.points?.[pid] ?? '—'}{(res?.details?.[pid] || []).length > 0 && <div className="muted small">{res.details[pid].map((x) => t(x)).join(' · ')}</div>}</td>
                </tr>
              )
            })}</tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <h3>Tout ce qui s’est passé</h3>
        <div className="row wrap played-filters">
          <select value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="all">Tous les joueurs</option>
            {ids.map((pid) => <option key={pid} value={pid}>{label(pid)} · {roleOf(pid)}</option>)}
          </select>
          {[['act', 'Actions'], ['err', 'Refusées'], ['host', 'Hôte'], ['pub', 'Annonces'], ['sec', 'Infos secrètes']].map(([k, l]) => (
            <label key={k} className="played-chk"><input type="checkbox" checked={show[k]} onChange={(e) => setShow({ ...show, [k]: e.target.checked })} /> {l}</label>
          ))}
        </div>
        <p className="muted small">{visible.length} ligne(s). Heures réelles de la partie.</p>
        <ol className="played-log">
          {visible.map((r) => {
            const head = r.round != null && r.round !== lastRound ? r.round : null
            if (head != null) lastRound = r.round
            return (
              <li key={r.k} className={`pl-${r.cat}`}>
                {head != null && <div className="pl-round">Manche {head}</div>}
                <span className="pl-time mono">{hms(r.at)}</span><span className="pl-text">{r.text}</span>
              </li>
            )
          })}
        </ol>
      </div>

      {g.status === 'ended' && g.infHist && (
        <div className="panel"><VirusReplay game={{ ...game, infHist: g.infHist }} Circle={Circle} /></div>
      )}

      <div className="panel">
        <h3>Revoir l’écran d’un joueur (fin de partie)</h3>
        <div className="demo-grid">
          {ids.map((pid) => <button key={pid} className={phone === pid ? 'sel' : ''} onClick={() => setPhone(phone === pid ? null : pid)}><span className="swatch" style={{ background: ROLES[g.roles?.[pid]]?.color }} />{label(pid)}</button>)}
        </div>
        {phone && (
          <div className="demo-frame">
            <span className="kicker">Téléphone de {P[phone]?.name}</span>
            {g.status === 'ended'
              ? <End code={g.code} game={composeGame(data.pub, data.priv?.[phone], phone)} pid={phone} publicView />
              : <Game key={phone} code={g.code} game={composeGame(data.pub, data.priv?.[phone], phone)} pid={phone} actFn={async () => {}} />}
          </div>
        )}
      </div>
    </>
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
