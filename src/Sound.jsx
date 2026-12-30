import { useEffect, useRef, useState } from 'react'
import chime from './achievement.wav'
import party from './party.mp3'
import battle from './battle.mp3'

// Keep the same beat across card changes and mute toggles.
export function useStoryMusic(track, last, paused, holding) {
  const volume = useRef(null)
  useEffect(()=>{
    if (!track || last) return
    const {context,output,buffer} = track
    const source = context.createBufferSource()
    const gain = context.createGain()
    volume.current = gain.gain
    gain.gain.value = 0
    source.buffer = buffer
    source.loop = true
    source.connect(gain).connect(output)
    source.start()
    return ()=>{
      volume.current = null
      gain.gain.setTargetAtTime(0,context.currentTime,.025)
      source.stop(context.currentTime+.15)
    }
  },[track,last])

  useEffect(()=>{
    const gain = volume.current
    if (!gain) return
    const update = ()=>gain.setTargetAtTime(
      paused || holding || document.hidden ? 0 : .21,track.context.currentTime,.055)
    // A quick tap advances the card without interrupting the beat.
    const timer = holding ? setTimeout(update,200) : null
    if (!holding) update()
    document.addEventListener('visibilitychange',update)
    return ()=>{
      clearTimeout(timer)
      document.removeEventListener('visibilitychange',update)
    }
  },[track,last,paused,holding])
}

export function useSound() {
  const [music,setMusic] = useState(null)
  const [tracks,setTracks] = useState({})
  const engine = useRef(null)
  const [enabled,setEnabled] = useState(true)

  // Unlock audio only on a user gesture. Failure never blocks the recap.
  function unlock() {
    try {
      if (!engine.current) {
        const context = new AudioContext()
        const output = context.createGain()
        output.connect(context.destination)
        const load = url=>fetch(url,{credentials:'omit'})
          .then(response=>response.arrayBuffer())
          .then(bytes=>context.decodeAudioData(bytes))
        const audio = {context,output,load,buffer:null}
        engine.current = audio
        load(chime).then(buffer=>{audio.buffer=buffer}).catch(()=>{})
      }
      engine.current.context.resume().catch(()=>{})
    } catch {
      // Audio may be disabled by the browser.
    }
  }

  function prepare(dual) {
    setMusic(dual ? battle : party)
    if (enabled) unlock()
  }

  const track = tracks[music]
  // Decode only the selected soundtrack. A late download stays keyed to its mode.
  useEffect(()=>{
    if (!enabled || !music || track || !engine.current) return
    const {context,output,load} = engine.current
    load(music).then(buffer=>{
      setTracks(previous=>({...previous,[music]:{context,output,buffer}}))
    }).catch(()=>{})
  },[enabled,music,track])

  function cue(kind) {
    const audio = engine.current
    if (!enabled || !audio?.buffer || audio.context.state!=='running' || document.hidden) return
    const {context,output,buffer} = audio
    const time = context.currentTime
    if (audio.active) {
      audio.active.gain.gain.cancelScheduledValues(time)
      audio.active.gain.gain.setTargetAtTime(0,time,.006)
      audio.active.source.stop(time+.03)
    }
    const source = context.createBufferSource()
    source.buffer = buffer
    const gain = context.createGain()
    source.connect(gain).connect(output)
    const finale = kind==='finish'
    // Let the first note sound before fading. The full fanfare needs less gain.
    const [level,sustain,duration] = finale ? [.20,.7,buffer.duration]
      : kind==='start' ? [.27,.15,.31] : [.36,.10,.18]
    source.playbackRate.value = finale ? 1 : kind==='back' ? .58 : kind==='start' ? .95 : .8
    gain.gain.setValueAtTime(0,time)
    gain.gain.linearRampToValueAtTime(level,time+.008)
    gain.gain.setValueAtTime(level,time+sustain)
    gain.gain.linearRampToValueAtTime(0,time+duration)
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
  return {track,enabled,toggle,cue,prepare}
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
