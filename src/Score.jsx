import { useEffect, useRef } from 'react'
import { matchup } from './stats'

function draw(canvas, players) {
  const ctx = canvas.getContext('2d')
  const gold = '#ffb000', night = '#15122b'
  function box(x,y,w,h,color,r=0) {
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.roundRect(x,y,w,h,r)
    ctx.fill()
  }
  function text(value,x,y,size,color='white',width=920) {
    ctx.fillStyle=color
    ctx.font='800 '+size+'px "Bricolage Grotesque Variable", sans-serif'
    ctx.fillText(value,x,y,width)
  }
  box(0,0,1080,1920,night)
  for(let i=0;i<70;i++){
    const x=i*307%1080, y=i*i*17%1920
    if(y<370 && x<790) continue
    box(x,y,12,24,[gold,'#875cff','#1fa971','#d7263d'][i%4])
  }
  text('CF Wrapped',70,175,124)
  text('2026',70,353,210,gold)
  const dual = players.length===2
  const result = dual ? Math.sign(matchup(...players).result) : 0
  const winner = result>0?0:1
  const width = dual?458:940
  players.forEach((p,i)=>{
    const x=70+i*482
    const lose = result && i!==winner
    const accent = lose?'#ff7083':'#47e7a9'
    box(x,430,width,1270,'#302554',40)
    text('@'+p.handle,x+34,536,68,'white',width-68)
    text(p.rank+(p.rating!=null?' · '+p.rating:'')+(!p.contests && p.rating!=null?' (carried over)':''),x+34,612,47,accent,width-68)
    text(p.solved,x+34,855,190,gold,width-68)
    text('Solved in 2026',x+34,922,46,'white',width-68)
    const rows = [['Submissions',p.total],['Hardest solve',p.hardest?.rating??'—'],['Time limits',p.tle],
      ['Rating change',p.contests?(p.change>0?'+':'')+p.change:'No rated contests']]
    rows.forEach(([label,value],j)=>{
      const y=978+j*132
      box(x+34,y,width-68,2,'#786da0')
      text(label,x+34,y+48,35,'#d2c6ed')
      text(value,x+34,y+110,60,'white',width-68)
    })
    ctx.save()
    ctx.translate(x+45,1564)
    ctx.rotate(-.06)
    ctx.lineWidth=7
    ctx.strokeStyle=accent
    ctx.strokeRect(0,0,360,95)
    text(dual?(result?(lose?'REJECTED':'WINNER'):'DRAW'):'JUDGED',18,72,62,accent,322)
    ctx.restore()
  })
  text(dual?matchup(...players).reason:'Your year in wrong answers.',70,1820,60,gold)
}

export default function Score({players}) {
  const canvas = useRef()
  useEffect(()=>{
    draw(canvas.current,players)
    document.fonts.ready.then(()=>{if(canvas.current) draw(canvas.current,players)})
  },[players])
  function download() {
    const link = document.createElement('a')
    link.download='cf-wrapped-2026.png'
    link.href=canvas.current.toDataURL('image/png')
    link.click()
  }
  const {result,reason} = players.length===2 ? matchup(...players) : {}
  return <section className="score">
    <div className="fireworks" aria-hidden="true">
      {Array.from({length:32},(_,i)=><i key={i} style={{'--angle':i*11.25+'deg','--reach':i%2?'33vmin':'47vmin'}}/>)}
    </div>
    {players.length===2 && <h2>{result?'@'+players[result>0?0:1].handle+' wins!':'It’s a draw!'}</h2>}
    {reason && <p className="text-amber-300">{reason}</p>}
    <canvas ref={canvas} width="1080" height="1920" aria-label={players.map(p=>p.handle+' '+p.rank+' '+p.solved+' solved').join(' vs ')}/>
    <button className="primary" onClick={download}>Save scorecard ↓</button>
  </section>
}
