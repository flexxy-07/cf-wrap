import { useEffect, useRef, useState } from 'react'
import { matchup } from './stats'
import { draw, metrics, sprites } from './poster'
import Art from './Art'
import CardArt from './CardArt'
import './score.css'

function Artwork({root,player}) {
  return <div hidden ref={root} aria-hidden="true">
    <Art/>
    <CardArt title="Solved" value={player.solved}/>
    {metrics.map(([,title])=>title==='Rating' ?
      <svg key={title} viewBox="0 0 48 40" shapeRendering="crispEdges">
        <path fill="#110e28" d="M5 34V21h10v-7h10V6h12v28z"/>
        <path fill="#ffb000" d="M7 23h7v9H7z"/>
        <path fill="#71a7ff" d="M17 16h7v16h-7z"/>
        <path fill="#ff5c77" d="M27 8h8v24h-8z"/>
        <path fill="#fff094" d="M39 5h2v3h3v2h-3v3h-2v-3h-3V8h3z"/>
      </svg> : <CardArt key={title} title={title} value={player.peak[0]}/>)}
  </div>
}

export default function Score({players}) {
  const canvas = useRef()
  const artwork = useRef()
  const [status,setStatus] = useState('drawing')
  const [match] = useState(()=>players.length===2 ? matchup(...players) : null)
  const title = !match ? 'Your 2026 scorecard' : match.result ?
    '@'+players[match.result>0?0:1].handle+' wins!' : 'It’s a draw!'
  useEffect(()=>{
    let stopped = false
    Promise.all([sprites(artwork.current),document.fonts.ready]).then(([images])=>{
      if (stopped) return
      draw(canvas.current,players,images,match)
      setStatus('ready')
    }).catch(()=>{if(!stopped) setStatus('error')})
    return ()=>{stopped=true}
  },[players,match])
  function download() {
    const link = document.createElement('a')
    link.download=match?'cf-wrapped-2026-versus.png':'cf-wrapped-2026.png'
    link.href=canvas.current.toDataURL('image/png')
    link.click()
  }
  return <section className="score">
    <Artwork root={artwork} player={players[0]}/>
    <div className="fireworks" aria-hidden="true">
      {Array.from({length:32},(_,i)=><i key={i} style={{'--angle':i*11.25+'deg','--reach':i%2?'33vmin':'47vmin'}}/>)}
    </div>
    <div className="finish">
      <h2>{title}</h2>
      {match && <p>{match.reason}</p>}
    </div>
    <canvas ref={canvas} width="1080" height="1920" aria-label={players.map(p=>
      [p.handle,p.rank,p.solved+' solved',...metrics.map(([label,,get])=>label+' '+get(p))].join(', ')).join(' vs ')}/>
    {status==='error'?<p role="alert">Couldn’t draw the scorecard. Go back and try again.</p>:
      <button className="primary" disabled={status!=='ready'} onClick={download}>
        {status==='ready'?'Save scorecard ↓':'Drawing…'}
      </button>}
  </section>
}
