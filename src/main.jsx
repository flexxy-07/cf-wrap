import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState } from 'react'
import '@fontsource-variable/bricolage-grotesque'
import './style.css'
import Art from './Art'
import { load } from './api'
import { cards } from './cards'

function Home({start}) {
  const dialog = useRef()
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    const handle = e.currentTarget.elements.player.value.trim()
    setBusy(true)
    try { start(await load([handle])) }
    catch (err) { setError(err.message); setBusy(false) }
  }
  if (busy) return <main role="status" className="center"><h1>Judging…</h1><p>Checking the 2026 verdicts.</p></main>
  return <div className="shell">
    <header><strong className="flex items-center gap-3"><i className="logo"/>CF Wrapped</strong>
      <button onClick={()=>dialog.current.showModal()}>How it works <span>?</span></button>
    </header>
    <main className="hero">
      <section>
        <h1>CF Wrapped<br/><em>2026</em></h1>
        <p>Your year in wrong answers.</p>
        <form onSubmit={submit} autoComplete="off">
          <label htmlFor="player">Codeforces handle</label>
          <div className="input"><span>@</span><input id="player" placeholder="Enter your handle" required spellCheck="false" autoCapitalize="none"/></div>
          {error && <p role="alert">{error}</p>}
          <button className="primary">Get my Wrapped <span>→</span></button>
        </form>
      </section>
      <Art/>
    </main>
    <footer>NO LOGIN &nbsp; • &nbsp; NO DATA SAVED <span>UNOFFICIAL CODEFORCES RECAP</span></footer>
    <dialog ref={dialog}><h2>How it works</h2><p>Enter a public handle. Your browser fetches submissions and rating changes directly from Codeforces and counts 2026 in your local time.</p>
      <p>Use the arrows to move through the cards. Refresh to clear your results.</p>
      <button className="primary" onClick={()=>dialog.current.close()}>Got it</button></dialog>
  </div>
}

function Verdict({card:[title,value,joke,stamp,detail]}) {
  return <section className={'verdict '+(stamp==='AC'?'green':stamp?'red':'')}>
    <h2>{title}</h2>
    {stamp && <b className="stamp">{stamp}</b>}
    <strong className={String(value).length>6?'word':''}>{value}</strong>
    {detail && <small>{detail}</small>}
    <p>{joke}</p>
  </section>
}

function Story({players,reset}) {
  const [index,set] = useState(0)
  const player = players[0]
  const deck = cards(player)
  const last = index === deck.length
  useEffect(()=>{
    function key(e) {
      if (e.key==='ArrowRight' && !last) set(index+1)
      if (e.key==='ArrowLeft' && index) set(index-1)
      if (e.key==='Escape') reset()
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[index,last,reset])
  return <main className="story">
    <div className="flex gap-1">{[...deck,null].map((_,i)=><i key={i} className={'h-1 rounded grow '+(i<=index?'bg-amber-400':'bg-white/25')}/>)}</div>
    <header><strong>@{player.handle}</strong><button onClick={reset}>Close ×</button></header>
    {!player.contests && <p>No rated contests in 2026. Rating stats are unavailable.</p>}
    <div className="stage" key={index} aria-live="polite">
      {last?<h1>{player.rank} · {player.solved} solved</h1>:<Verdict card={deck[index]}/>}
    </div>
    <nav className="flex items-center justify-between gap-4">
      <button disabled={!index} onClick={()=>set(index-1)}>← Back</button>
      <span>{index+1} / {deck.length+1}</span>
      <button className="primary" onClick={()=>last?reset():set(index+1)}>{last?'Restart':'Next →'}</button>
    </nav>
  </main>
}

function App(){
  const [players,start] = useState()
  return players?<Story players={players} reset={()=>start(null)}/>:<Home start={start}/>
}
createRoot(document.getElementById('root')).render(<App/>)
