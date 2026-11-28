import { db, useValue, useNow, useAutoResolve } from './firebase'
import { ROLES, activeDistribution, ROLE_ORDER } from './engine'
import { Timer, Circle, Feed } from './ui'
import End from './End'

export default function PublicScreen({ code }) {
  const { loading, value: game } = useValue(db ? `games/${code}` : null)
  const now = useNow()
  useAutoResolve(code, game, now)
  if (loading) return <div className="center-box"><p className="muted">Chargement…</p></div>
  if (!game) return <div className="center-box"><p>Partie {code} introuvable.</p></div>
  const joinUrl = `${window.location.origin}${window.location.pathname}?g=${code}`

  if (game.status === 'lobby') {
    const { dist } = activeDistribution(game)
    return (
      <div className="public">
        <div className="brand"><span className="kicker">Jeu à rôles cachés</span><h1 className="logo">Patient Zéro</h1></div>
        <p className="tagline">Rejoins sur ton téléphone avec le code</p>
        <div className="big-code huge">{code}</div>
        <p className="muted">{joinUrl}</p>
        <div className="public-players">{Object.values(game.players || {}).map((p, i) => <span key={i} className="chip">{p.name}</span>)}</div>
        <div className="public-players">{ROLE_ORDER.filter((r) => dist[r] > 0).map((r) => <span key={r} className="chip" style={{ color: ROLES[r].color }}>{dist[r]} {ROLES[r].label}</span>)}</div>
      </div>
    )
  }
  if (game.status === 'ended') return <End code={code} game={game} pid={null} publicView />
  return (
    <div className="public">
      <Timer game={game} now={now} big />
      <div className="public-grid">
        <div className="panel"><Circle game={game} size={520} /></div>
        <Feed game={game} limit={14} />
      </div>
    </div>
  )
}
