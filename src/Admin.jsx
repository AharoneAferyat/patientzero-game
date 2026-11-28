// ============================================================
//  Page admin (adresse : /?admin) — en français uniquement
//  Demandes des joueurs (code oublié…), comptes, parties, réglages.
//  Toutes les actions passent par le serveur, qui vérifie le code admin.
// ============================================================
import { useState, useEffect, useCallback } from 'react'
import { signInWithCustomToken, signOut, onAuthStateChanged } from 'firebase/auth'
import { adminAuth, adminDb, api, useValue } from './firebase'
import { ChatThread } from './Support'
import { ConfirmButton } from './ui'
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
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { api('adminStatus').then((r) => setIsSet(r.set)).catch(() => setIsSet('error')) }, [])
  const submit = async (e) => {
    e.preventDefault(); setError(null); setBusy(true)
    try {
      const r = await api('adminLogin', { secret: code, secret2: code2, create: isSet === false })
      await signInWithCustomToken(adminAuth, r.token)
    } catch (err) { setError(errText(err)) } finally { setBusy(false) }
  }
  return (
    <div className="center-box">
      <Brand small />
      <form className="panel" onSubmit={submit}>
        <h3>Espace admin</h3>
        {isSet === null && <p className="muted">Chargement…</p>}
        {isSet === 'error' && <p className="error">Le serveur ne répond pas.</p>}
        {isSet === false && <p className="warn">Première visite : choisis le code admin (6 caractères minimum). Garde-le bien, il protège cette page.</p>}
        {(isSet === true || isSet === false) && (
          <>
            <label>Code admin</label>
            <input type="password" value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
            {isSet === false && (<><label>Confirme le code</label><input type="password" value={code2} onChange={(e) => setCode2(e.target.value)} /></>)}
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
  const tabs = [['tickets', `Demandes${unread ? ` (${unread})` : ''}`], ['accounts', 'Comptes'], ['games', 'Parties'], ['settings', 'Réglages']]
  return (
    <div className="page admin">
      <Brand small />
      <div className="tabs">{tabs.map(([k, l]) => <button key={k} className={tab === k ? 'sel' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'tickets' && <Tickets support={support} />}
      {tab === 'accounts' && <Accounts />}
      {tab === 'games' && <Games />}
      {tab === 'settings' && <Settings onLogout={onLogout} />}
    </div>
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
  const pinMsg = newPin ? `Ton nouveau code PIN : ${newPin}. Connecte-toi avec « ${acc?.name || ticket.name} » et ce code.` : ''
  return (
    <div className="panel">
      <button className="ghost" onClick={onBack}>← Retour aux demandes</button>
      <h3>{ticket.name}</h3>
      <div className="admin-info">
        <div>Type : <b>{ticket.type === 'pin' ? 'Code oublié' : 'Question'}</b> · reçue le {fmt(ticket.at)}</div>
        <div>Compte : {acc ? <b>trouvé ({acc.stats?.points || 0} pts, {acc.stats?.games || 0} parties)</b> : <span className="warn">aucun compte à ce nom (vérifie l’orthographe dans l’onglet Comptes)</span>}</div>
        {ticket.phone && (
          <div className="row wrap">
            <span>Téléphone : <b>{ticket.phone}</b></span>
            <a className="btn-a" href={telHref(ticket.phone)}>Appeler</a>
            <a className="btn-a" href={smsHref(ticket.phone, newPin ? pinMsg : `Salut ${ticket.name.split(' ').slice(-1)[0]} !`)}>SMS</a>
          </div>
        )}
      </div>
      {acc && (
        <div className="pin-box">
          {!newPin ? (
            <>
              <p className="muted small">Vérifie d’abord que c’est bien la bonne personne. Les codes sont chiffrés : on ne peut pas les relire, on en génère un nouveau.</p>
              <ConfirmButton className="primary" onConfirm={async () => { try { const r = await api('adminAccount', { id: ticket.accountId, op: 'resetPin' }, A); setNewPin(r.pin) } catch (e) { setErr(e.key || 'Erreur') } }}>Générer un nouveau code PIN</ConfirmButton>
            </>
          ) : (
            <>
              <p>Nouveau code : <b className="mono big-pin">{newPin}</b></p>
              <div className="row wrap">
                <button className="primary red" onClick={() => api('adminReply', { id, text: pinMsg }, A)}>Envoyer le code dans la discussion</button>
                {ticket.phone && <a className="btn-a" href={smsHref(ticket.phone, pinMsg)}>Envoyer par SMS</a>}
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
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un nom…" />
      <ul className="admin-list static">
        {list.map((a) => (
          <li key={a.id}>
            <div className="al-top"><b>{a.name}</b><span className="muted small al-date">{a.stats?.points || 0} pts · {a.stats?.wins || 0} V · {a.stats?.games || 0} parties</span></div>
            {pins[a.id] && <p>Nouveau code : <b className="mono big-pin">{pins[a.id]}</b></p>}
            <div className="row wrap">
              <ConfirmButton className="tiny-btn" onConfirm={async () => { const r = await run(a.id, 'resetPin'); setPins({ ...pins, [a.id]: r.pin }) }}>Nouveau code PIN</ConfirmButton>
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
            <div className="al-top"><b className="mono">{g.code}</b><span className="tag">{STATUS[g.status] || g.status}</span><span className="muted small al-date">{fmt(g.createdAt)}</span></div>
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
      <label>Nouveau code admin (6 caractères minimum)</label>
      <input type="password" value={c1} onChange={(e) => setC1(e.target.value)} />
      <label>Confirme</label>
      <input type="password" value={c2} onChange={(e) => setC2(e.target.value)} />
      <button disabled={c1.length < 6 || c1 !== c2} onClick={async () => { await api('adminChangeCode', { secret: c1 }, A); setC1(''); setC2(''); setMsg('Code admin modifié.') }}>Changer le code admin</button>
      {msg && <p className="warn">{msg}</p>}
      <button className="ghost" onClick={onLogout}>Quitter l’espace admin</button>
    </div>
  )
}
