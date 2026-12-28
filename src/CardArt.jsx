import './card-art.css'

const ink = '#120f29', paper = '#fff9e6', gold = '#ffb000', lemon = '#fff494'
const orange = '#ec632a', coral = '#ff5369', wine = '#a62451', mint = '#53ffbc'
const purple = '#8356dc', lilac = '#c2a2ff', ice = '#8feaff', blue = '#4772ce'

function Rocket() {
  return <g className="launch">
    <path fill={ink} d="M18 22h9v9h-4v4h-7v3H7v-8h4v-5h7z"/>
    <path fill={orange} d="M18 24h7v6h-4v3h-7v3H9v-4h4v-5h5z"/>
    <path className="flare" fill={lemon} d="M19 25h5v4h-5v2h-4v-3h4z"/>
    <path fill={ink} d="M10 20v-6h4v-3h8V8h5V5h6V3h10v11h-2v6h-3v4h-3v8h-3v4h-7v-7h-6v-4h-4v-5z"/>
    <path fill={coral} d="M12 18v-3h4v-2h7v5zm15 9h6v4h-3v3h-3z"/>
    <path fill={paper} d="M17 20h3v-4h3v-4h4V9h5V7h6v8h-2v6h-4v3h-5v3h-5v-3h-3z"/>
    <path fill={lilac} d="M22 24h4v-2h5v-3h3v-6h5v5h-3v4h-4v3h-5v2h-5z"/>
    <path fill={coral} d="M32 6h3V5h6v8h-3v-2h-3V9h-3z"/>
    <path fill={ink} d="M26 13h2v-2h5v2h2v5h-2v2h-5v-2h-2z"/>
    <path fill={ice} d="M28 13h5v5h-5z"/><path fill="white" d="M28 13h2v2h-2z"/>
  </g>
}

function Medal({value}) {
  return <g className="medal">
    <path fill={ink} d="M10 2h28v8h-3v5h-4v4H17v-4h-4v-5h-3z"/>
    <path fill={coral} d="M12 4h9v5h3v6h-6v-3h-3V8h-3z"/>
    <path fill={blue} d="M27 4h9v4h-3v4h-3v4h-8v-5h3V8h2z"/>
    <path fill={ink} d="M17 11h14v3h4v4h3v13h-3v4h-5v3H18v-3h-5v-4h-3V18h3v-4h4z"/>
    <path fill={value?gold:lilac} d="M18 13h12v3h3v3h3v11h-3v3h-4v3H19v-3h-4v-3h-3V19h3v-3h3z"/>
    <path fill={lemon} d="M18 13h12v3H18v3h-3v7h-3v-7h3v-3h3z"/>
    <path fill={ink} d="M19 17h10v3h3v9h-3v3H19v-3h-3v-9h3z"/>
    {value ? <path className="check" fill={mint} d="M18 24h3v2h2v-3h3v-3h3v5h-3v3h-3v2h-2v-2h-3z"/>
      : <path fill={lilac} d="M20 23h8v3h-8z"/>}
  </g>
}

function Bug() {
  return <g className="bug">
    <path fill={ink} d="M10 4h4v4h4v4h12V8h4V4h4v6h-4v5h3v4h5v-4h3v7h-8v3h7v4h-7v3h5v5h-4v-3h-6v3H16v-3h-6v3H6v-5h5v-3H4v-4h7v-3H3v-7h3v4h5v-4h3v-5h-4z"/>
    <path fill={wine} d="M14 18h20v13h-4v3H18v-3h-4z"/>
    <path fill={coral} d="M17 14h14v3h3v12H14V17h3z"/>
    <path fill={ink} d="M15 17h4v2h4v6h-8zm18 0h-4v2h-4v6h8zM20 27h8v3h-8z"/>
    <path fill={lemon} className="glare" d="M17 21h4v3h-4zm10 0h4v3h-4z"/>
    <path fill={paper} d="M20 27h2v3h-2zm6 0h2v3h-2z"/>
  </g>
}

function Hourglass() {
  return <g className="glass">
    <path fill={ink} d="M9 3h30v6h-3v6h-3v3h-4v4h4v3h3v6h3v6H9v-6h3v-6h3v-3h4v-4h-4v-3h-3V9H9z"/>
    <path fill={gold} d="M11 5h26v2H11zm0 28h26v2H11z"/>
    <path fill={ice} d="M14 9h20v5h-3v3h-4v6h4v3h3v5H14v-5h3v-3h4v-6h-4v-3h-3z"/>
    <path fill={paper} d="M16 9h15v4H16zm1 18h4v3h-4z"/>
    <path fill={orange} d="M17 12h14v3h-4v2h-6v-2h-4zm-1 16h4v-2h8v2h4v3H16z"/>
    <path className="sand" fill={orange} d="M23 16h2v3h-2zm0 5h2v3h-2z"/>
  </g>
}

function Clock({value}) {
  const hour = parseInt(value,10)
  return <g>
    <path fill={ink} d="M10 6h7v3h14V6h7v3h4v7h-4v13h-4v4h3v4h-6v-3H17v3h-6v-4h3v-4h-4V16H6V9h4z"/>
    <path fill={gold} d="M8 11h4V8h4v5H8zm24-3h4v3h4v2h-8z"/>
    <path fill={coral} d="M17 9h14v3h4v4h2v11h-4v4H15v-4h-4V16h2v-4h4z"/>
    <path fill={paper} d="M18 12h12v3h3v11h-3v3H18v-3h-3V15h3z"/>
    <path fill={ink} d="M23 12h2v3h-2zm0 14h2v3h-2zm-8-7h2v2h-2zm16 0h2v2h-2z"/>
    <g transform={`rotate(${hour*30} 24 20)`}><path fill={ink} d="M23 14h2v7h-2z"/></g>
    <path className="minute" fill={wine} d="M24 12h1v9h-1z"/>
    <path fill={ink} d="M22 19h4v3h-4z"/>
  </g>
}

function Ghost() {
  return <>
    <path fill={ink} opacity=".38" d="M11 35h26v2H11z"/>
    <g className="ghost">
      <path fill={ink} d="M17 5h14v3h4v4h3v21h-8v-3h-4v3h-5v-3h-4v3h-7V12h3V8h4z"/>
      <path fill={lilac} d="M18 7h12v3h3v4h3v17h-4v-3h-8v3h-2v-3h-7v3h-3V14h3v-4h3z"/>
      <path fill={paper} d="M18 7h11v3h3v15h-5v2h-7v-2h-8V14h3v-4h3z"/>
      <path fill={ink} d="M16 14h3v6h-3zm10 0h3v6h-3zm-5 7h3v3h-3z"/>
      <path fill={coral} d="M14 20h4v2h-4zm13 0h4v2h-4z"/>
    </g>
  </>
}

function Noodles() {
  return <>
    <g className="noodles">
      <path fill={gold} d="M18 11h3v13h-3zm5 0h3v12h-3zm5 0h2v12h-2z"/>
      <path fill={ink} d="M15 10h13V8h8V6h8v3h-8v2h-8v2H15zm0 4h29v2H15z"/>
    </g>
    <path fill={ink} d="M6 20h6v-3h6v3h24v6h-3v4h-4v4h-5v3H18v-3h-5v-4H9v-4H6z"/>
    <path fill={mint} d="M13 19h4v3h-4zm16 0h6v3h-6z"/>
    <path fill={lemon} d="M8 22h32v2H8z"/>
    <path fill={coral} d="M11 26h26v3h-4v3H15v-3h-4z"/>
    <path fill={paper} d="M16 26h3v3h-3zm7 0h3v3h-3zm7 0h3v3h-3zm-10 7h8v2h-8z"/>
    <path className="hot" fill={paper} d="M9 16v-4h2V9H9V5h2v4h2v4h-2v3z"/>
  </>
}

function Sword() {
  return <>
    <g className="sword">
      <path fill={ink} d="M21 2h6v7h3v4h5v6h-5v12h-3v4h-6v-4h-3V19h-5v-6h5V9h3z"/>
      <path fill={orange} d="M23 4h2v10h-2z"/>
      <path fill={gold} d="M15 15h5v-3h8v3h5v2H15z"/>
      <path fill={coral} d="M22 13h4v4h-4z"/>
      <path fill={ice} d="M20 19h8v12h-8z"/>
      <path fill={paper} d="M20 19h4v12h-4z"/>
    </g>
    <path fill={ink} d="M7 37v-5h5v-4h6v-2h12v2h6v4h5v5z"/>
    <path fill={purple} d="M10 35v-2h5v-3h6v-2h7v2h6v3h4v2z"/>
    <path fill={lilac} d="M15 30h6v-2h6v3h-6v2h-6z"/>
  </>
}

function Heart() {
  return <>
    <g className="split">
      <path fill={ink} d="M6 10h4V6h10v4h4v6h-4v4h4v5h-4v5h3v6h-4v-4h-4v-4h-4v-4H7v-4H4v-8h2z"/>
      <path fill={coral} d="M8 12h4V8h7v4h3v3h-4v6h4v2h-4v5h-2v-3h-4v-4H9v-3H6v-4h2z"/>
      <path fill={paper} d="M10 12h5v3h-3v3h-2z"/>
    </g>
    <g className="split other">
      <path fill={ink} d="M26 10h4V6h9v4h4v4h2v7h-4v4h-4v4h-4v4h-4v3h-4v-6h-3v-4h4v-7h-4v-2h4z"/>
      <path fill={coral} d="M28 12h4V8h5v4h4v3h2v4h-4v4h-4v4h-4v4h-4v-4h1V17h-2v-1h2z"/>
    </g>
  </>
}

function Orb() {
  return <>
    <path fill={ink} d="M17 4h14v3h4v4h3v12h-3v5h-3v3h4v6H12v-6h4v-3h-3v-5h-3V11h3V7h4z"/>
    <path fill={purple} d="M18 6h12v3h3v3h3v10h-3v4h-4v3H19v-3h-4v-4h-3V12h3V9h3z"/>
    <path fill={lilac} d="M18 6h12v3h3v6h-4v3h-6v5H12V12h3V9h3z"/>
    <path fill={paper} d="M17 10h5v3h-4v4h-3v-4h2z"/>
    <path className="wish" fill={lemon} d="M24 10h3v5h2v2h4v2h-4v2h-2v5h-3v-5h-2v-2h-3v-2h3v-2h2z"/>
    <path fill={gold} d="M18 30h12v2h4v3H14v-3h4z"/>
  </>
}

const scenes = {
  Submissions:Rocket, Solved:Medal, Villain:Bug, 'Time limit exceeded':Hourglass,
  'Peak hour':Clock, Disappearance:Ghost, 'Comfort food':Noodles,
  'Biggest kill':Sword, Heartbreak:Heart, Prophecy:Orb
}

export default function CardArt({title,value}) {
  const Scene = scenes[title]
  return <svg className="pixel-art" viewBox="0 0 48 40" shapeRendering="crispEdges" aria-hidden="true">
    <g className="glints" fill={lemon}>
      <path d="M5 4h2v2h2v2H7v2H5V8H3V6h2zM41 28h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/>
      <path fill="white" d="M39 3h2v2h-2zM6 29h2v2H6zM3 20h2v2H3zM44 16h2v2h-2z"/>
    </g>
    <Scene value={value}/>
  </svg>
}
