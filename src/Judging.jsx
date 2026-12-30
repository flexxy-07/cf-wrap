import { useEffect, useState } from 'react'
import { SoundButton } from './Sound'
import './judging.css'

function Judge() {
  return <svg viewBox="0 0 400 220" aria-hidden="true" className="judge" shapeRendering="crispEdges">
    <defs>
      <path id="spark" d="M0 -10h4v7h6v5H4v7H0V2h-6v-5h6z" />
      <g id="hand">
        <path fill="#100d23" d="M0 0h32v6h6v22H0z" />
        <path fill="#ffb000" d="M5 5h22v5h6v13H5z" />
        <path fill="#ffec89" d="M5 5h18v5H5z" />
      </g>
    </defs>
    <g className="twinkle">
      <use href="#spark" x="78" y="54" fill="#ffb000" />
      <use href="#spark" x="340" y="96" fill="#52fac5" />
      <use href="#spark" x="260" y="17" fill="#ff7186" />
      <use href="#spark" x="57" y="143" fill="#bca5ff" />
    </g>
    <g className="bits" fill="none" strokeWidth="6">
      <path stroke="#a887ff" d="M75 88l-13 13 13 13m23-26 13 13-13 13m-7-36-10 46" />
      <path stroke="#ffb000" d="M300 74l13-13-13-13m22 26h20" />
    </g>
    <path fill="#0d0a22" d="M48 193h304v9H48zm43 9h222v6H91z" />
    <path fill="#7956ce" d="M177 142h46v26h-46z" />
    <g className="monitor">
      <path fill="#100d23" d="M133 35h134v7h9v104h-9v8H133v-8h-9V42h9z" />
      <path fill="#8154d4" d="M134 43h132v101H134z" />
      <path fill="#c0a6ff" d="M134 43h124v94H134z" />
      <path fill="#f1eaff" d="M134 43h124v6H140v83h-6z" />
      <path fill="#4f367d" d="M146 56h101v68H146z" />
      <path fill="#15122b" d="M151 61h96v63h-96z" />
      <g fill="#55ffc0" className="eyes">
        <path d="M171 78h10v18h-10zm45 0h10v18h-10z" />
      </g>
      <path fill="#55ffc0" d="M188 99h5v5h11v-5h5v10h-21z" />
      <path fill="#e77193" d="M160 99h12v5h-12zm65 0h12v5h-12z" />
      <path fill="#563793" d="M145 129h28v5h-28z" />
      <path fill="#ffb000" d="M236 129h10v5h-10z" />
    </g>
    <path fill="#100d23" d="M125 164h150v9h9v24H116v-24h9z" />
    <path fill="#906ce1" d="M131 170h138v9h8v12H123v-12h8z" />
    <path stroke="#ede5ff" strokeDasharray="9 4" strokeWidth="5" d="M134 174h132m-137 9h142" />
    <use href="#hand" x="142" y="143" className="typing" />
    <use href="#hand" x="219" y="143" className="typing right" />
    <path fill="#ffb000" d="M299 159h34v6h12v20h-12v8h-34zm34 11v9h6v-9z" fillRule="evenodd" />
    <path fill="#ffe88d" d="M299 159h34v5h-29v24h-5z" />
    <path fill="none" stroke="#dcd1ff" strokeWidth="4" className="steam" d="M310 153v-8h-4v-9m15 17v-8h-4v-13" />
  </svg>
}

function Challenger({ handle, rival }) {
  return <div className={'challenger ' + (rival ? 'berry' : 'mint')}>
    <svg viewBox="0 0 64 64" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" opacity=".25" d="M5 56h54v3H5zm7 3h40v2H12z" />
      <g className="fighter">
        <g className="helmet">
          {rival ? <>
            <path fill="#100c21" d="M10 22V5h5v4h5v4h24V9h5V5h5v17z" />
            <path fill="currentColor" d="M13 19v-9h2v3h3v3h28v-3h3v-3h2v9z" />
          </> : <>
            <path fill="#ffb000" d="M29 4h6v6h-6z" />
            <path fill="#fff7bc" d="M29 4h3v3h-3z" />
            <path fill="currentColor" d="M31 10h2v6h-2z" />
          </>}
          <path fill="#100c21" d="M16 13h32v4h6v6h4v13h-5v5H11v-5H6V23h4v-6h6z" />
          <path fill="var(--shade)" d="M13 19h38v19H13zM8 25h4v9H8zm44 0h4v9h-4z" />
          <path fill="currentColor" d="M17 15h30v4h4v14H15V19h2z" />
          <path fill="#fff9ee" d="M18 16h15v2H18zm-3 4h3v6h-3z" />
          <path fill="#16122d" d="M21 21h28v3h2v10h-3v2H21v-2h-2V24h2z" />
          <g className="duel-eyes" fill="currentColor">
            <path d="M25 25h3v2h4v5h-5v-3h-2zm19 0h-3v2h-4v5h5v-3h2z" />
          </g>
        </g>
        <path fill="#100c21" d="M19 40h26v5h6v9H38v-4H25v4H14v-8h5z" />
        <path fill="var(--shade)" d="M17 48h7v4h-7zm23-1h8v5h-8z" />
        <path fill="currentColor" d="M23 40h18v7H23z" />
        <path fill="#15122b" d="M29 41h8v2h-8zm2 2h4v2h-4z" />
        <path fill="#ffb000" d="M18 38h26v3H18zM7 39h11v3H7zm-4 3h8v3H3z" />
        <g className="glove">
          <path fill="#100c21" d="M43 37h4v-3h9v3h3v9h-4v3H43z" />
          <path fill="currentColor" d="M46 39h3v-3h6v3h2v5H46z" />
          <path fill="var(--shade)" d="M46 44h8v3h-8z" />
        </g>
      </g>
    </svg>
    <strong>@{handle}</strong>
  </div>
}

const soloLines = ['Wrapping up your year.', 'Picking out your greatest hits.', 'Saving room for the roast.']
const duelLines = ['Two handles. One scoreboard.', 'May the best debugger win.', 'Getting the verdict stamps ready.', 'Both keyboards plead innocent.']

export default function Judging({ handles, cancel, sound }) {
  const dual = handles.length === 2
  const lines = dual ? duelLines : soloLines
  const [beat, setBeat] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setBeat(n => n + 1), 2500)
    const key = e => { if (e.key === 'Escape') cancel() }
    window.addEventListener('keydown', key)
    return () => {
      clearInterval(timer)
      window.removeEventListener('keydown', key)
    }
  }, [cancel])
  const slow = beat >= (dual ? 6 : 4)
  return <div className="shell judging">
    <header>
      <strong className="flex items-center gap-3"><i className="logo" />CF Recap</strong>
      <div className="flex items-center gap-2">
        <SoundButton sound={sound} />
        <button onClick={cancel} autoFocus>Cancel ×</button>
      </div>
    </header>
    <main className={dual ? 'duel' : ''}>
      {dual ? <>
        <h1>Head to Head</h1>
        <div className="arena">
          <Challenger handle={handles[0]} />
          <div className="versus">
            <svg aria-hidden="true" viewBox="0 0 60 90" fill="#ffb000" shapeRendering="crispEdges">
              <path d="M35 0h12L33 30h18L14 90l12-40H9z" />
            </svg>
            <b>VS</b>
          </div>
          <Challenger handle={handles[1]} rival />
        </div>
      </> : <>
        <Judge />
        <h1>Judging<span>…</span></h1>
        <p className="judged">@{handles[0]}</p>
      </>}
      <div role="status">
        <span className="sr-only">{slow ? 'Still preparing your recap.' : dual ? 'Preparing your matchup.' : 'Preparing your recap.'}</span>
        <p aria-hidden="true" className="quip" key={slow ? 'slow' : beat}>
          {slow ? 'Taking a little longer. We’re still here.' : lines[beat % lines.length]}
        </p>
      </div>
    </main>
  </div>
}
