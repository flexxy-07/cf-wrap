import { useRef, useState } from 'react'
import chime from './achievement.wav'

export function useSound() {
  const engine = useRef(null)
  const [enabled,setEnabled] = useState(true)

  // Unlock audio only on a user gesture. Failure never blocks the recap.
  function unlock() {
    try {
      if (!engine.current) {
        const context = new AudioContext()
        const output = context.createGain()
        output.connect(context.destination)
        const audio = {context,output,buffer:null}
        engine.current = audio
        fetch(chime,{credentials:'omit'})
          .then(response=>response.arrayBuffer())
          .then(bytes=>context.decodeAudioData(bytes))
          .then(buffer=>{audio.buffer=buffer})
          .catch(()=>{})
      }
      engine.current.context.resume().catch(()=>{})
    } catch {
      // Audio may be disabled by the browser.
    }
  }

  function cue(kind) {
    const audio = engine.current
    if (!enabled || !audio?.buffer || audio.context.state!=='running' || document.hidden) return
    const {context,output,buffer} = audio
    const time = context.currentTime
    if (audio.active) {
      audio.active.gain.gain.setTargetAtTime(0,time,.006)
      audio.active.source.stop(time+.03)
    }
    const source = context.createBufferSource()
    source.buffer = buffer
    const gain = context.createGain()
    source.connect(gain).connect(output)
    const finale = kind==='finish'
    const duration = finale ? buffer.duration : kind==='start' ? .31 : .14
    source.playbackRate.value = finale ? 1 : kind==='back' ? .58 : kind==='start' ? .95 : .8
    gain.gain.setValueAtTime(0,time)
    gain.gain.linearRampToValueAtTime(finale ? .52 : .23,time+.008)
    if (finale) gain.gain.setValueAtTime(.52,time+.7)
    gain.gain.exponentialRampToValueAtTime(.0001,time+duration)
    source.start(time)
    source.stop(time+duration)
    audio.active = {source,gain}
    source.onended = ()=>{if (audio.active?.source===source) audio.active=null}
  }

  function toggle() {
    if (!enabled) unlock()
    if (engine.current) {
      const {context,output} = engine.current
      output.gain.setTargetAtTime(enabled?0:1,context.currentTime,.008)
    }
    setEnabled(!enabled)
  }
  return {enabled,toggle,cue,unlock:()=>{if(enabled) unlock()}}
}

export function SoundButton({sound}) {
  const label = sound.enabled ? 'Mute sounds' : 'Enable sounds'
  return <button className="grid size-10 place-items-center rounded-full hover:bg-white/10"
    aria-label={label} title={label} type="button" onClick={sound.toggle}>
    <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9h4l5-4v14l-5-4H3z"/>
      <path d={sound.enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6'}/>
    </svg>
  </button>
}
