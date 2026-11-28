// Historique détaillé des parties d'un joueur inscrit
import { useEffect, useState } from 'react'
import { api } from './firebase'
import { ROLES } from './engine'
import { useI18n } from './i18n'
import { Modal } from './ui'

export function HistoryButton() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="ghost" onClick={() => setOpen(true)}>{t('hist.btn')}</button>
      {open && <HistoryModal onClose={() => setOpen(false)} />}
    </>
  )
}

function HistoryModal({ onClose }) {
  const { t, lang, roleName, campName, colon } = useI18n()
  const [list, setList] = useState(null)
  const [err, setErr] = useState(false)
  const [openKey, setOpenKey] = useState(null)
  useEffect(() => { api('myHistory').then((r) => setList(r.list || [])).catch(() => setErr(true)) }, [])
  const fmt = (ms) => new Date(ms).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  const games = list?.length || 0
  const wins = (list || []).filter((h) => h.won).length
  const pts = (list || []).reduce((a, h) => a + (h.pts || 0), 0)
  return (
    <Modal onClose={onClose}>
      <h2>{t('hist.title')}</h2>
      {err && <p className="error">{t('err.generic')}</p>}
      {!list && !err && <p className="muted">{t('loading')}</p>}
      {list && list.length === 0 && <p className="muted">{t('hist.empty')}</p>}
      {list && list.length > 0 && (
        <>
          <div className="tiles">
            <div className="tile"><span>{t('hist.games')}</span><b>{games}</b></div>
            <div className="tile"><span>{t('hist.wins')}</span><b>{wins}</b><small>{Math.round((wins / games) * 100)} %</small></div>
            <div className="tile"><span>{t('hist.points')}</span><b>{pts}</b></div>
          </div>
          <ul className="hist-list">
            {list.map((h) => {
              const key = `${h.at}_${h.code}`
              const res = h.winner === 'egalite' ? 'draw' : h.won ? 'win' : 'loss'
              const color = ROLES[h.role]?.color
              return (
                <li key={key} className={`hist-item ${res}`}>
                  <button type="button" className="hist-head" onClick={() => setOpenKey(openKey === key ? null : key)} aria-expanded={openKey === key}>
                    <span className={`hist-res ${res}`}>{t(`hist.${res}`)}</span>
                    <span className="hist-role" style={{ color }}><span className="swatch" style={{ background: color }} />{roleName(h.role, h.sub)}</span>
                    <span className="hist-pts">+{h.pts || 0}</span>
                    <span className="hist-date muted small">{fmt(h.at)}</span>
                  </button>
                  {openKey === key && (
                    <div className="hist-body">
                      <div>{h.winner === 'egalite' ? t('end.draw') : t('end.win', { c: campName(h.winner) })}</div>
                      <div>{h.alive ? t('hist.survived') : t('hist.died', { n: h.deathRound, c: t(`cause.${h.deathCause}`) })}{h.antibody ? ` · ${t('end.antibody')}` : ''}</div>
                      <div>{t('hist.points')}{colon}{h.details?.length ? h.details.map((k) => t(k)).join(' · ') : '0'}</div>
                      <div className="muted small">{t('hist.meta', { n: h.n, r: h.rounds, m: h.minutes || '?', code: h.code })}{h.group ? ` · ${t('hist.group', { g: h.group })}` : ''}</div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </Modal>
  )
}
