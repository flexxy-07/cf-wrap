import './face-off.css'

function Crown() {
  return <svg viewBox="0 0 24 18" aria-hidden="true" shapeRendering="crispEdges">
    <path fill="#ffb000" d="M1 3h3v3h3v2h2V5h2V1h2v4h2v3h2V6h3V3h3v6h-2v7H3V9H1z"/>
    <path fill="#ffed98" d="M3 12h18v2H3zM1 2h3v3H1zm19 0h3v3h-3zm-9-2h2v3h-2z"/>
    <path fill="#e84d67" d="M11 8h2v3h-2z"/>
  </svg>
}

export function RoundVerdict({round}) {
  return <div className="round-verdict" role="status">
    <b>{round.winner!=null && <Crown/>}{round.label}</b>
    {round.line && <p>{round.line}</p>}
  </div>
}

export function FaceOffBadge() {
  return <div className="face-off-badge" aria-hidden="true">VS</div>
}

export function Victory() {
  return <div className="celebrate" aria-hidden="true">
    <Crown/>
    {Array.from({length:9},(_,i)=><i key={i} style={{'--angle':(i-4)*19+'deg'}}/>)}
  </div>
}
