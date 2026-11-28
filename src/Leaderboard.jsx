import { db, slugify, useValue } from './firebase'
import { useI18n } from './i18n'

// Classement général (tous les comptes) ou d'un groupe. Ta ligne est surlignée,
// et si tu n'es pas dans le haut du tableau, elle est ajoutée en bas avec ta vraie place.
export function Leaderboard({ group, global = false, highlight = null, limit = 20, bare = false }) {
  const { t } = useI18n()
  const slug = slugify(group)
  const { value, loading } = useValue(db ? (global ? 'accounts' : slug ? `groups/${slug}` : null) : null)
  const rows = (global
    ? Object.entries(value || {}).map(([id, a]) => ({ id, name: a.name, ...(a.stats || {}) }))
    : Object.entries(value?.players || {}).map(([id, e]) => ({ id, ...e })))
    .filter((e) => e.name)
    .sort((a, b) => (b.points || 0) - (a.points || 0) || (b.wins || 0) - (a.wins || 0) || (a.name || '').localeCompare(b.name || ''))
    .map((e, i) => ({ ...e, rank: i + 1 }))
  const top = rows.slice(0, limit)
  const mine = rows.find((e) => e.id === highlight)
  if (mine && !top.includes(mine)) top.push(mine)
  const body = (
    <>
      <h3>{global ? t('lb.global') : t('lb.title', { g: group })}</h3>
      {loading ? <p className="muted">{t('loading')}</p> : top.length === 0 ? <p className="muted">{t('lb.empty')}</p> : (
        <table className="results">
          <thead><tr><th>#</th><th>{t('end.colPlayer')}</th><th>{t('lb.pts')}</th><th>{t('lb.wins')}</th><th>{t('lb.games')}</th></tr></thead>
          <tbody>{top.map((e) => <tr key={e.id} className={e.id === highlight ? 'me' : ''}><td>{e.rank}</td><td>{e.name}</td><td><b>{e.points || 0}</b></td><td>{e.wins || 0}</td><td>{e.games || 0}</td></tr>)}</tbody>
        </table>
      )}
    </>
  )
  return bare ? body : <div className="panel">{body}</div>
}
