import { useEffect, useState } from 'react'
import './judging.css'

function Judge() {
  return <svg viewBox="0 0 400 220" aria-hidden="true" className="judge" shapeRendering="crispEdges">
    <defs>
      <path id="spark" d="M0 -10h4v7h6v5H4v7H0V2h-6v-5h6z"/>
      <g id="hand">
        <path fill="#100d23" d="M0 0h32v6h6v22H0z"/>
        <path fill="#ffb000" d="M5 5h22v5h6v13H5z"/>
        <path fill="#ffec89" d="M5 5h18v5H5z"/>
      </g>
    </defs>
    <g className="twinkle">
      <use href="#spark" x="78" y="54" fill="#ffb000"/>
      <use href="#spark" x="340" y="96" fill="#52fac5"/>
      <use href="#spark" x="260" y="17" fill="#ff7186"/>
      <use href="#spark" x="57" y="143" fill="#bca5ff"/>
    </g>
    <g className="bits" fill="none" strokeWidth="6">
      <path stroke="#a887ff" d="M75 88l-13 13 13 13m23-26 13 13-13 13m-7-36-10 46"/>
      <path stroke="#ffb000" d="M300 74l13-13-13-13m22 26h20"/>
    </g>
    <path fill="#0d0a22" d="M48 193h304v9H48zm43 9h222v6H91z"/>
    <path fill="#7956ce" d="M177 142h46v26h-46z"/>
    <g className="monitor">
      <path fill="#100d23" d="M133 35h134v7h9v104h-9v8H133v-8h-9V42h9z"/>
      <path fill="#8154d4" d="M134 43h132v101H134z"/>
      <path fill="#c0a6ff" d="M134 43h124v94H134z"/>
      <path fill="#f1eaff" d="M134 43h124v6H140v83h-6z"/>
      <path fill="#4f367d" d="M146 56h101v68H146z"/>
      <path fill="#15122b" d="M151 61h96v63h-96z"/>
      <g fill="#55ffc0" className="eyes">
        <path d="M171 78h10v18h-10zm45 0h10v18h-10z"/>
      </g>
      <path fill="#55ffc0" d="M188 99h5v5h11v-5h5v10h-21z"/>
      <path fill="#e77193" d="M160 99h12v5h-12zm65 0h12v5h-12z"/>
      <path fill="#563793" d="M145 129h28v5h-28z"/>
      <path fill="#ffb000" d="M236 129h10v5h-10z"/>
    </g>
    <path fill="#100d23" d="M125 164h150v9h9v24H116v-24h9z"/>
    <path fill="#906ce1" d="M131 170h138v9h8v12H123v-12h8z"/>
    <path stroke="#ede5ff" strokeDasharray="9 4" strokeWidth="5" d="M134 174h132m-137 9h142"/>
    <use href="#hand" x="142" y="143" className="typing"/>
    <use href="#hand" x="219" y="143" className="typing right"/>
    <path fill="#ffb000" d="M299 159h34v6h12v20h-12v8h-34zm34 11v9h6v-9z" fillRule="evenodd"/>
    <path fill="#ffe88d" d="M299 159h34v5h-29v24h-5z"/>
    <path fill="none" stroke="#dcd1ff" strokeWidth="4" className="steam" d="M310 153v-8h-4v-9m15 17v-8h-4v-13"/>
  </svg>
}

const notes = [
  'Every “one last try” counts.',
  'Midnight submissions count as cardio.',
  'Some problems hold grudges.',
  'Preheating the roast.'
]

export default function Judging({progress,dual,cancel}) {
  const {method,handle,step,page,until,started} = progress
  const [now,tick] = useState(Date.now)
  const [opened] = useState(Date.now)
  const total = dual ? 4 : 2
  useEffect(()=>{
    const timer = setInterval(()=>tick(Date.now()),until ? 100 : 500)
    const key = e=>{if(e.key==='Escape') cancel()}
    window.addEventListener('keydown',key)
    return ()=>{
      clearInterval(timer)
      window.removeEventListener('keydown',key)
    }
  },[until,cancel])
  const remaining = Math.max(0,until-Math.max(now,started))
  const task = method==='rating' ? 'Rating history' : 'Submissions'+(page>1?' · Page '+page:'')
  const slow = !until && now-started>7000
  return <div className="shell judging">
    <header>
      <strong className="flex items-center gap-3"><i className="logo"/>CF Wrapped</strong>
      <button onClick={cancel} autoFocus>Cancel ×</button>
    </header>
    <main>
      <Judge/>
      <h1>Judging<span aria-hidden="true">...</span></h1>
      <div role="status" aria-atomic="true">
        <p className="judged">@{handle}</p>
        <div className="task">
          <b>{task}</b>
          <span>Step {step} of {total}</span>
        </div>
      </div>
      <div className="segments" aria-hidden="true">
        {Array.from({length:total},(_,i)=><div key={i} className={i+1<step?'done':i+1===step?'current':''}>
          {i+1===step && until>0 && <i style={{width:(100-remaining/21)+'%'}}/>}
          {i+1===step && !until && <i className="scan"/>}
        </div>)}
      </div>
      <div className="timing">
        {remaining>0 ? <>Next Codeforces request in <b>{(remaining/1000).toFixed(1)}s</b></>
          : slow ? <>Still waiting for Codeforces · {Math.floor((now-started)/1000)}s</>
          : 'Fetching from Codeforces…'}
      </div>
      <p className="quip">{notes[Math.floor((now-opened)/3500)%notes.length]}</p>
    </main>
  </div>
}
