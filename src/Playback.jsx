import { useLayoutEffect, useRef } from 'react'

export function Progress({count,index,dual,paused,onNext}) {
  const bar = useRef(null)
  const next = useRef(onNext)
  const elapsed = useRef(0)
  const duration = dual ? 8000 : 6000
  useLayoutEffect(()=>{next.current = onNext})
  useLayoutEffect(()=>{
    elapsed.current = 0
    bar.current.style.setProperty('--played','0')
  },[index])
  useLayoutEffect(()=>{
    if (paused || index===count-1) return
    let frame
    let previous
    function tick(now) {
      if (previous!=null) elapsed.current+=now-previous
      previous=now
      const fraction = Math.min(1,elapsed.current/duration)
      bar.current.style.setProperty('--played',fraction)
      if (fraction<1) frame=requestAnimationFrame(tick)
      else next.current()
    }
    function visibility() {
      cancelAnimationFrame(frame)
      previous=undefined
      if (!document.hidden) frame=requestAnimationFrame(tick)
    }
    visibility()
    document.addEventListener('visibilitychange',visibility)
    return ()=>{
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',visibility)
    }
  },[count,index,duration,paused])
  return <div className="progress flex gap-1" ref={bar} aria-hidden="true">
    {Array.from({length:count},(_,i)=>
      <i key={i} className={i<=index?'filled':''} data-playing={i===index && index<count-1 || undefined}/>)}
  </div>
}
