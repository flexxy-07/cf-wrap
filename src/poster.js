const gold = '#ffb000', night = '#15122b', paper = '#fffbf3'
const mint = '#57f3bb', rose = '#ff748b', lavender = '#d4c8ff'

export const metrics = [
  ['Submissions','Submissions',p=>p.total],
  ['Hardest solve','Biggest kill',p=>p.hardest?.rating ?? '—'],
  ['Time limits','Time limit exceeded',p=>p.tle],
  ['Rating change','Rating',p=>p.contests ? (p.change>0?'+':'')+p.change : 'No contests'],
  ['Peak hour','Peak hour',p=>p.peaks.length>1?p.peaks.length+' tied':(p.peak[0]%12||12)+(p.peak[0]<12?' AM':' PM')],
  ['Longest break','Disappearance',p=>p.gap+(p.gap===1?' day':' days')]
]

// Rasterize only bundled artwork. External images would taint the export canvas.
export async function sprites(root) {
  const images = await Promise.all([...root.children].map(async svg=>{
    const source = svg.cloneNode(true)
    source.setAttribute('width','540')
    source.setAttribute('height','480')
    const img = new Image()
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(source))
    await img.decode()
    return img
  }))
  return images
}

export function draw(canvas,players,art,match) {
  const ctx = canvas.getContext('2d')
  const dual = players.length===2
  function box(x,y,w,h,color,r=0) {
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.roundRect(x,y,w,h,r)
    ctx.fill()
  }
  function text(value,x,y,size,color=paper,width=940,align='left') {
    ctx.fillStyle=color
    ctx.textAlign=align
    ctx.font='800 '+size+'px "Bricolage Grotesque Variable", sans-serif'
    ctx.fillText(value,x,y,width)
  }
  function icon(index,x,y,w) {
    ctx.drawImage(art[index],x,y,w,w*8/9)
  }
  function stamp(value,x,y,color,angle) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    box(-171,-47,342,94,color,12)
    box(-163,-39,326,78,night,6)
    text(value,0,21,58,color,296,'center')
    ctx.restore()
  }
  const sky = ctx.createLinearGradient(0,0,1080,1920)
  sky.addColorStop(0,night)
  sky.addColorStop(.48,'#392266')
  sky.addColorStop(1,night)
  box(0,0,1080,1920,sky)
  for(let i=0;i<36;i++){
    const x=i*30
    for (const y of [0,1860]) box(x,y+(i%2)*30,30,30,'#6848be')
  }
  for(let y=410;y<1690;y+=64) {
    box(12,y,10,10,'#8467c9')
    box(1058,y,10,10,'#8467c9')
  }
  text('CF Recap',56,204,114,paper,656)
  text('2026',52,383,220,'#954019',640)
  text('2026',52,370,220,gold,640)
  icon(0,701,60,370)
  box(42,438,996,1290,'#0c0920',44)
  box(42,422,996,1290,'#8460d5',44)
  box(48,428,984,1278,'#241b48',40)

  if (!dual) {
    const p = players[0]
    text('@'+p.handle,94,554,98,paper,890)
    text(p.rank+(p.rating!=null?' · '+p.rating:'')+(!p.contests && p.rating!=null?' (carried over)':''),96,627,52,mint,890)
    box(96,675,888,4,'#57458a')
    icon(1,636,688,330)
    text(p.solved,83,912,274,gold,556)
    text(p.solved===1?'Problem solved':'Problems solved',99,994,63,paper,552)
    metrics.forEach(([label,,get],i)=>{
      const x = 76+(i%2)*476, y=1050+Math.floor(i/2)*209
      box(x,y,452,187,'#392c65',24)
      icon(2+i,x+8,y+33,132)
      text(label,x+149,y+65,36,lavender,288)
      text(get(p),x+149,y+145,71,paper,280)
    })
  } else {
    players.forEach((p,i)=>{
      const x = i ? 778 : 302
      const won = i===(match.result>0?0:1)
      const accent = !match.result?gold:won?mint:rose
      if(p.handle.length>15) {
        const split = Math.ceil(p.handle.length/2)
        text('@'+p.handle.slice(0,split),x,491,44,paper,410,'center')
        text(p.handle.slice(split),x,536,44,paper,410,'center')
      } else text('@'+p.handle,x,529,60,paper,418,'center')
      text(p.rank,x,588,43,accent,422,'center')
      if(p.rating!=null) text(p.rating+(p.contests?'':' (carried over)'),x,637,36,lavender,414,'center')
      text(p.solved,x,819,205,gold,395,'center')
      text('Solved',x,877,50,paper,414,'center')
      stamp(!match.result?'DRAW':won?'WINNER':'REJECTED',x,963,accent,i?.055:-.055)
    })
    box(534,490,10,162,'#504077')
    text('VS',540,783,54,lavender,86,'center')
    metrics.forEach(([label,,get],i)=>{
      const y = 1050+i*105
      box(74,y,932,94,i%2?'#2c2252':'#392c65',16)
      icon(2+i,330,y+4,96)
      text(label,433,y+62,41,lavender,310)
      players.forEach((p,index)=>text(get(p),index?875:205,y+67,56,paper,230,'center'))
    })
  }
  text(match?.reason ?? 'Your year in wrong answers.',540,1787,55,gold,964,'center')
  text('cf-recap.vercel.app',540,1841,37,lavender,930,'center')
}
