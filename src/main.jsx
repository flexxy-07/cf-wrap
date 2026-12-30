import { SoundButton, useSound } from './Sound'
import { Progress } from './Playback'
import { FaceOffBadge, RoundVerdict, Victory } from './FaceOff'
import { roundResult, rivalCard } from './rounds'
import Judging from './Judging'
import Score from './Score'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import '@fontsource-variable/bricolage-grotesque'
import './style.css'
import './motion.css'
import Art from './Art'
import CardArt from './CardArt'
import { matchup } from './stats'
import { load } from './api'
import { storyDecks, descriptions, missingDetail } from './cards'

function Home({ start, sound }) {
  const [dual, toggle] = useState(false)
  const dialog = useRef()
  const [error, setError] = useState('')
  const [loadingHandles, setLoadingHandles] = useState(null)
  const active = useRef()
  const fields = useRef({})
  function cancel() {
    active.current?.abort()
    active.current = null
    setLoadingHandles(null)
  }
  async function submit(e) {
    e.preventDefault()
    sound.prepare(dual)
    const handle = e.currentTarget.elements.player.value.trim()
    const rival = e.currentTarget.elements.rival?.value.trim()
    fields.current = { handle, rival }
    const controller = new AbortController()
    active.current = controller
    const { signal } = controller
    setError('')
    try {
      const handles = dual ? [handle, rival] : [handle]
      setLoadingHandles(handles)
      const players = await load(handles, { signal })
      if (!signal.aborted) start(players)
    } catch (err) {
      if (!signal.aborted) {
        setError(err.message)
        setLoadingHandles(null)
      }
    }
  }
  if (loadingHandles) return <Judging sound={sound} handles={loadingHandles} cancel={cancel} />
  return <div className="shell">
    <header><strong className="flex items-center gap-3"><i className="logo" />CF Recap</strong>
      <div className="flex items-center gap-1 sm:gap-4">
        <SoundButton sound={sound} />
        <button onClick={() => dialog.current.showModal()}>How it works <span>?</span></button>
      </div>
    </header>
    <main className="hero">
      <section>
        <h1>CF Recap<br /><em>2026</em></h1>
        <p>Your year in wrong answers.</p>
        <form onSubmit={submit} autoComplete="off">
          <label htmlFor="player">Codeforces handle</label>
          <div className="input"><span>@</span><input id="player" defaultValue={fields.current.handle} placeholder="Enter your handle" required spellCheck="false" autoCapitalize="none" /></div>
          <button type="button" aria-expanded={dual} className="rival" onClick={() => toggle(!dual)}>{dual ? '− Remove rival' : '+ Add a rival'}</button>
          {dual && <div className="input"><span>@</span><input id="rival" defaultValue={fields.current.rival} aria-label="Rival handle" required placeholder="Rival handle" spellCheck="false" autoCapitalize="none" /></div>}
          {error && <p role="alert">{error}</p>}
          <button className="primary">{dual ? 'Compare us' : 'Get my Recap'} <span>→</span></button>
        </form>
      </section>
      <Art />
    </main>
    <dialog ref={dialog}><h2>How it works</h2><p>Enter a public handle. Your browser fetches submissions and rating changes directly from Codeforces and counts January 1 through December 31, 2026 in your local time. Lifetime totals and rolling profile stats cover different periods.</p>
      <p>Cards play automatically. Tap a card to advance. Hold to pause and release to resume. Swipe or use the arrows to skip. Space toggles autoplay. Refresh to clear your results.</p>
      <p>Most unique solves wins. Ties go to the hardest rated solve, then rating change.</p>
      <button className="primary" onClick={() => dialog.current.close()}>Got it</button></dialog>
  </div>
}

function Headline({ value }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    function fit() {
      // Measure with the active font and the actual column width, including versus mode.
      el.style.fontSize = ''
      const max = Math.floor(parseFloat(getComputedStyle(el).fontSize))
      let low = 12, high = max
      const lines = String(value).length > 14 ? 2 : 1
      while (low < high) {
        const size = Math.ceil((low + high) / 2)
        el.style.fontSize = size + 'px'
        if (el.scrollWidth <= el.clientWidth && el.offsetHeight <= size * lines + 1) low = size
        else high = size - 1
      }
      el.style.fontSize = low + 'px'
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el.parentElement)
    document.fonts.addEventListener('loadingdone', fit)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', fit)
    }
  }, [value])
  return <strong className="headline" ref={ref}>{value}</strong>
}

function Verdict({ handle, won, card: [title, value, joke, stamp, detail] }) {
  return <section data-won={won || undefined} data-card={title} className={'verdict ' + (stamp === 'AC' ? 'green' : stamp ? 'red' : '')}>
    {handle && <div className={handle.length > 15 ? "player-name long" : "player-name"}>@{handle}</div>}
    <div className={value === '—' ? "scene missing" : "scene"}>
      {won && <Victory />}
      <CardArt title={title} value={value} />
      {stamp && <b className="stamp">{stamp}</b>}
    </div>
    <div className="numbers">
      {title === 'Disappearance'
        ? <strong>{parseInt(value, 10)} <span>{value.split(' ')[1]}</span></strong>
        : <Headline value={value} />}
      {detail && <small>{detail}</small>}
      {joke && <p>{joke}</p>}
    </div>
  </section>
}

function Story({ players, reset, sound }) {
  const touch = useRef(null)
  const press = useRef(null)
  function startPress(e) {
    if (!e.isPrimary || e.button !== 0 || last) {
      press.current = null
      return
    }
    press.current = { x: e.clientX, y: e.clientY, time: e.timeStamp, index }
    setHolding(true)
  }
  function trackPress(e) {
    const p = press.current
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) press.current = null
  }
  function tap(e) {
    const p = press.current
    press.current = null
    if (last || !p || p.index !== index || e.timeStamp - p.time > 350) return
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) <= 10) move(1)
  }
  const [paused, setPaused] = useState(false)
  const [holding, setHolding] = useState(false)
  const togglePlayback = () => setPaused(value => !value)
  useEffect(() => {
    const releaseHold = () => setHolding(false)
    window.addEventListener('pointerup', releaseHold)
    window.addEventListener('pointercancel', releaseHold)
    window.addEventListener('blur', releaseHold)
    return () => {
      window.removeEventListener('pointerup', releaseHold)
      window.removeEventListener('pointercancel', releaseHold)
      window.removeEventListener('blur', releaseHold)
    }
  }, [])
  const transition = useRef(null)
  const target = useRef(0)
  const [{ index, direction }, navigate] = useState({ index: 0, direction: 'forward' })

  const [decks] = useState(() => storyDecks(players, Math.floor(Math.random() * 10000)))
  const deck = decks[0].map((_, i) => decks.map(d => d[i])).filter(pair => pair.some(Boolean))
  function move(delta) {
    // Input can arrive while the browser is still capturing the previous frame.
    const next = target.current + delta
    if (next < 0 || next > deck.length) return
    setHolding(false)
    target.current = next
    const advance = () => navigate({ index: next, direction: delta > 0 ? 'forward' : 'back' })
    transition.current?.skipTransition()
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      advance()
      return
    }
    const slide = document.startViewTransition(() => {
      if (transition.current === slide) flushSync(advance)
    })
    transition.current = slide
    slide.finished.finally(() => {
      if (transition.current === slide) transition.current = null
    })
  }
  useEffect(() => () => transition.current?.skipTransition(), [])
  function drag(e) {
    if (!touch.current || e.touches.length !== 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const dx = e.touches[0].clientX - touch.current.clientX
    const dy = e.touches[0].clientY - touch.current.clientY
    if (Math.abs(dx) <= Math.abs(dy) || Math.abs(dx) < 6) return
    const edge = (dx > 0 && !index) || (dx < 0 && last)
    const offset = Math.max(-120, Math.min(120, dx * (edge ? .14 : .65)))
    e.currentTarget.style.setProperty('--drag', offset + 'px')
    e.currentTarget.classList.add('dragging')
  }
  function release(e) {
    if (e.type === 'touchcancel') press.current = null
    const start = touch.current
    touch.current = null
    const end = e.changedTouches[0]
    if (start && end && e.type === 'touchend') {
      const dx = end.clientX - start.clientX
      if (Math.abs(dx) > Math.abs(end.clientY - start.clientY) && Math.abs(dx) > 55) {
        if (dx < 0 && !last) return move(1)
        if (dx > 0 && index) return move(-1)
      }
    }
    e.currentTarget.classList.remove('dragging')
    e.currentTarget.style.removeProperty('--drag')
  }
  const last = index === deck.length
  const { setStory } = sound
  useEffect(() => {
    setStory({ last, paused, holding })
  }, [setStory, last, paused, holding])
  useEffect(() => () => setStory(null), [setStory])
  const title = deck[index]?.find(Boolean)[0]
  const dual = players.length === 2
  const round = dual && !last ? roundResult(title, players) : null
  useEffect(() => {
    if (last) {
      if (!dual) sound.cue('finish')
      else sound.cue(matchup(...players).result ? 'victory' : 'tie')
    } else if (round?.winner != null) sound.cue('win')
    else if (round?.draw) sound.cue('tie')
    else sound.cue(index === 0 && direction === 'forward' ? 'start' : direction)
  }, [index])
  useEffect(() => {
    function key(e) {
      if (e.key === 'ArrowRight') move(1)
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'Escape') reset()
      if (!last && e.code === 'Space' && !e.repeat && !e.target.closest('button')) {
        e.preventDefault()
        togglePlayback()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [index, last, reset])
  return <main className="story" data-direction={direction}>
    <Progress count={deck.length + 1} index={index} dual={dual} paused={paused || holding}
      onNext={() => { if (target.current === index) move(1) }} />
    <header><strong><span className="block text-sm tracking-normal text-amber-400">2026 · Calendar year</span>{round ? 'Round ' + (index + 1) : dual ? 'Head to Head' : players.map(p => '@' + p.handle).join(' vs ')}</strong>
      <div className="story-controls">
        {!last && paused && <span className="text-amber-300">Paused</span>}
        <SoundButton sound={sound} />
        <button onClick={reset}>Close ×</button>
      </div>
    </header>
    {index === 0 && !dual && players.filter(p => !p.contests).map(p => <p key={p.handle}>No rated contests in 2026 for @{p.handle}. {p.rating != null ? 'Rank carried over from before 2026.' : 'No rating history through 2026.'}</p>)}
    {dual && index === 0 && players.some(p => !p.contests) && <p className="text-sm text-violet-200">
      {players.every(p => !p.contests) ? 'Neither player had a rated contest in 2026.' :
        '@' + players.find(p => !p.contests).handle + ' had no rated contests in 2026.'}
    </p>}
    {!last && <div className="metric" key={title} aria-live="polite">
      <h2>{title}</h2>
      <p>{round ? round.rule : descriptions[title]}</p>
    </div>}
    <div className={round ? 'stage face-off' : 'stage'} key={index}
      onPointerDown={startPress} onPointerMove={trackPress}
      onPointerCancel={() => { press.current = null }} onClick={tap}
      onContextMenu={e => { if (!last) e.preventDefault() }}
      onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null }}
      onTouchMove={drag} onTouchCancel={release} onTouchEnd={release} aria-live="polite">
      {last ? <Score players={players} /> : deck[index].map((card, i) => {
        const player = players[i]
        const display = round ? rivalCard(title, card, player) : card
        return <Verdict key={i} won={round?.winner === i} handle={dual && player.handle}
          card={display || [title, '—', null, null, missingDetail(title, player)]} />
      })}
      {round && <FaceOffBadge />}
    </div>
    {round && <RoundVerdict key={'result-' + title} round={round} />}
    <nav className="flex items-center justify-between gap-4">
      <button disabled={!index} onClick={() => move(-1)}>← Back</button>
      <span className="page-count" key={index}>{index + 1} / {deck.length + 1}</span>
      <button className="primary" onClick={() => last ? reset() : move(1)}>{last ? 'Restart' : 'Next →'}</button>
    </nav>
  </main>
}

function App() {
  const sound = useSound()
  const [players, start] = useState()
  return players ? <Story sound={sound} players={players} reset={() => start(null)} /> : <Home sound={sound} start={start} />
}
createRoot(document.getElementById('root')).render(<App />)
