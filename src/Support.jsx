import { useState, useEffect, useRef } from 'react'
import { openTicket, getTicket, peekTicket, sendTicket, myTicket, forgetTicket } from './support'
import { useI18n } from './i18n'
import { Modal } from './ui'

// Fil de discussion (utilisé côté joueur et côté admin)
export function ChatThread({ ticket, side, onSend, labels }) {
  const end = useRef(null)
  const [txt, setTxt] = useState('')
  const msgs = Object.entries(ticket?.messages || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, m]) => m)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [msgs.length])
  const fmt = (at) => new Date(at).toLocaleString(undefined, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
  return (
    <div className="chat">
      <div className="chat-list">
        {msgs.map((m, i) => (
          <div key={i} className={`bubble ${m.from === side ? 'mine' : 'theirs'}`}>
            <span className="who">{m.from === 'admin' ? labels.admin : labels.user} · {fmt(m.at)}</span>
            <span className="txt">{m.text}</span>
          </div>
        ))}
        <div ref={end} />
      </div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); if (txt.trim()) { onSend(txt); setTxt('') } }}>
        <input id="pz-support-1" name="pz-support-1" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={labels.placeholder} maxLength={500} />
        <button className="primary" type="submit" disabled={!txt.trim()}>{labels.send}</button>
      </form>
    </div>
  )
}

// Fenêtre joueur : formulaire puis discussion (actualisée toutes les 4 s)
export function SupportModal({ onClose, type = 'pin', presetName = '' }) {
  const { t } = useI18n()
  const [tk, setTk] = useState(myTicket())
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(!!tk)
  const [name, setName] = useState(presetName)
  const [phone, setPhone] = useState('')
  const [text, setText] = useState(type === 'pin' ? t('sup.msgPin') : '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!tk) { setTicket(null); setLoading(false); return }
    let alive = true
    const load = () => getTicket(tk).then((r) => {
      if (!alive) return
      if (r.gone) { forgetTicket(); setTk(null); setTicket(null) } else setTicket(r.ticket)
      setLoading(false)
    }).catch(() => setLoading(false))
    load()
    const iv = setInterval(load, 4000)
    return () => { alive = false; clearInterval(iv) }
  }, [tk])

  const showChat = tk && ticket
  return (
    <Modal onClose={onClose}>
      <h2>{showChat ? t('sup.chat') : type === 'pin' ? t('sup.title') : t('sup.contactTitle')}</h2>
      {tk && loading ? <p className="muted">{t('loading')}</p> : showChat ? (
        <>
          <p className="muted">{ticket.status === 'resolved' ? t('sup.resolved') : t('sup.waiting')}</p>
          <ChatThread ticket={ticket} side="user" onSend={async (x) => { await sendTicket(tk, x); const r = await getTicket(tk); if (r.ticket) setTicket(r.ticket) }}
            labels={{ admin: t('sup.admin'), user: t('sup.you'), placeholder: t('sup.write'), send: t('sup.sendBtn') }} />
          <button className="ghost" onClick={() => { forgetTicket(); setTk(null) }}>{t('sup.new')}</button>
        </>
      ) : (
        <form onSubmit={async (e) => {
          e.preventDefault(); e.stopPropagation(); setError(null)
          if (name.trim().length < 2) { setError(t('sup.needName')); return }
          setBusy(true)
          try { const r = await openTicket({ name, discord: phone, text: text || t('sup.msgPin'), type }); setLoading(true); setTk({ id: r.id, key: r.key }) }
          catch { setError(t('err.generic')) } finally { setBusy(false) }
        }}>
          <p className="muted">{type === 'pin' ? t('sup.text') : t('sup.contactText')}</p>
          <label htmlFor="pz-support-2">{t('sup.name')}</label>
          <input id="pz-support-2" name="pz-support-2" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder={t('acc.namePh')} />
          <label htmlFor="pz-support-3">{t('sup.discord')}</label>
          <input id="pz-support-3" name="pz-support-3" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t('sup.discordPh')} maxLength={40} autoCapitalize="off" />
          <p className="muted small">{t('sup.discord.d')}</p>
          <label htmlFor="pz-support-4">{t('sup.msg')}</label>
          <textarea id="pz-support-4" name="pz-support-4" rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={500} />
          {error && <p className="error">{error}</p>}
          <button className="primary red" type="submit" disabled={busy} style={{ width: '100%', marginTop: 12 }}>{t('sup.send')}</button>
        </form>
      )}
    </Modal>
  )
}

// Petit lien discret + pastille si l'admin a répondu
export function SupportLink({ type = 'contact', presetName = '', labelKey = 'sup.link' }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(false)
  useEffect(() => {
    if (open) return
    const tk = myTicket()
    if (!tk) return
    const check = () => peekTicket(tk).then((r) => setUnread(!!r.unread)).catch(() => {})
    check()
    const iv = setInterval(check, 30000)
    return () => clearInterval(iv)
  }, [open])
  const ticket = { unreadUser: unread }
  return (
    <>
      <button type="button" className="link" onClick={() => { setOpen(true); setUnread(false) }}>
        {t(labelKey)}{ticket?.unreadUser ? <span className="dot-badge" title={t('sup.unread')} /> : null}
      </button>
      {ticket?.unreadUser && !open && <button type="button" className="unread-banner" onClick={() => { setOpen(true); setUnread(false) }}>{t('sup.unread')}</button>}
      {open && <SupportModal type={type} presetName={presetName} onClose={() => setOpen(false)} />}
    </>
  )
}
