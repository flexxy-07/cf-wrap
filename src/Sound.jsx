import { useEffect, useRef, useState } from 'react'
import chime from './achievement.wav'
import party from './party.mp3'
import battle from './battle.mp3'
import celebration from './celebration.mp3'
import win from './win.wav'
import tie from './tie.wav'
import victory from './victory.wav'

const rivalCues = {win,tie,victory}

function useTrack(engine,url,enabled) {
  const [track,setTrack] = useState(null)
  useEffect(()=>{
    if (!enabled || track || !engine.current) return
    const {context,output,load} = engine.current
    load(url).then(buffer=>setTrack({context,output,buffer})).catch(()=>{})
  },[engine,url,enabled,track])
  return track
}

function fadeOut({source,gain},timeConstant) {
  const now = source.context.currentTime
  gain.setTargetAtTime(0,now,timeConstant)
  source.stop(now+6*timeConstant)
}

// One player survives the form, loading screen and story. Switch sources only
// when a different loop is ready, so a slow battle download never creates a gap.
function useMusic(track,story,level) {
  const playing = useRef(null)
  const {last,paused,holding} = story ?? {}
  useEffect(()=>{
    if (!track) {
      if (playing.current) fadeOut(playing.current,.025)
      playing.current = null
      return
    }
    const {context,output,buffer} = track
    if (playing.current?.source.buffer !== buffer) {
      if (playing.current) fadeOut(playing.current,.16)
      const source = context.createBufferSource()
      const node = context.createGain()
      node.gain.value = 0
      source.buffer = buffer
      source.loop = true
      source.connect(node).connect(output)
      source.start()
      playing.current = {source,gain:node.gain}
    }
    const {gain} = playing.current
    const update = ()=>{
      const quiet = document.hidden || (!last && (paused || holding))
      // Leave space for the first second of the scorecard chime or fanfare.
      const fade = last ? .68 : .16
      gain.setTargetAtTime(quiet ? 0 : level,context.currentTime,quiet ? .055 : fade)
    }
    // A quick tap advances the card without interrupting the beat.
    const timer = holding ? setTimeout(update,200) : null
    if (!holding) update()
    document.addEventListener('visibilitychange',update)
    return ()=>{
      clearTimeout(timer)
      document.removeEventListener('visibilitychange',update)
    }
  },[track,last,paused,holding,level])
  useEffect(()=>()=>playing.current?.source.stop(),[])
}

export function useSound() {
  const [music,setMusic] = useState(party)
  const [story,setStory] = useState(null)
  const engine = useRef(null)
  const [enabled,setEnabled] = useState(true)

  // Start immediately when autoplay is allowed. Otherwise resume on interaction.
  function unlock() {
    try {
      if (!engine.current) {
        const context = new AudioContext()
        const output = context.createGain()
        output.connect(context.destination)
        const load = url=>fetch(url,{credentials:'omit'})
          .then(response=>response.arrayBuffer())
          .then(bytes=>context.decodeAudioData(bytes))
        const audio = {context,output,load,effects:{}}
        engine.current = audio
        load(chime).then(buffer=>{audio.effects.chime=buffer}).catch(()=>{})
      }
      if (engine.current.context.state==='suspended') engine.current.context.resume().catch(()=>{})
    } catch {
      // Audio may be disabled by the browser.
    }
  }

  useEffect(()=>{
    if (!enabled) return
    unlock()
    const events = ['pointerdown','pointerup','keydown','click']
    for (const event of events) window.addEventListener(event,unlock,true)
    return ()=>{
      for (const event of events) window.removeEventListener(event,unlock,true)
    }
  },[enabled])

  function prepare(dual) {
    setMusic(dual ? battle : party)
    if (enabled) unlock()
  }

  useEffect(()=>{
    const audio = engine.current
    if (!enabled || music!==battle || !audio) return
    for (const [name,url] of Object.entries(rivalCues)) {
      if (!audio.effects[name]) {
        audio.load(url).then(buffer=>{audio.effects[name]=buffer}).catch(()=>{})
      }
    }
  },[enabled,music])

  const home = useTrack(engine,party,enabled)
  const rival = useTrack(engine,battle,enabled && music===battle)
  const finale = useTrack(engine,celebration,enabled && Boolean(story))
  const inBattle = story && music===battle
  const ready = story && (!inBattle || rival)
  const current = inBattle && rival ? rival : home
  const track = story?.last && finale ? finale : current
  useMusic(track,story,story?.last ? .14 : ready ? .21 : .09)

  function cue(kind) {
    const audio = engine.current
    if (!enabled || !audio || audio.context.state!=='running' || document.hidden) return
    const {context,output,effects} = audio
    const effect = effects[kind]
    const buffer = effect || effects.chime
    if (!buffer) return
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
    const [level,sustain,duration] = effect
      ? [kind==='victory' ? .16 : .18,buffer.duration-.04,buffer.duration]
      : finale ? [.20,.7,buffer.duration]
      : kind==='start' ? [.27,.15,.31] : [.36,.10,.18]
    source.playbackRate.value = effect || finale ? 1 : kind==='back' ? .58 : kind==='start' ? .95 : .8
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
  return {setStory,enabled,toggle,cue,prepare}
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
