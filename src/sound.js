/** Optional Web Audio soundscape; the ride passes its position and ring or landing melodies. */
import { waterfalls } from './valley.js'

export function createSoundscape() {
  const context = new AudioContext()
  const noise = context.createBuffer(1,context.sampleRate*3,context.sampleRate)
  const samples = noise.getChannelData(0)
  for(let index=0;index<samples.length;index++) samples[index] = Math.random()*2-1
  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const level = context.createGain()
  level.gain.value = .032
  filter.type = 'lowpass'
  filter.frequency.value = 940
  source.buffer = noise
  source.loop = true
  source.connect(filter).connect(level).connect(context.destination)
  source.start()
  let enabled = false
  let nextChirp = 1.9

  function note(frequency,delay,volume=.09,end=frequency) {
    const start = context.currentTime + delay
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.setValueAtTime(frequency,start)
    oscillator.frequency.exponentialRampToValueAtTime(end,start+.15)
    gain.gain.setValueAtTime(.0001,start)
    gain.gain.exponentialRampToValueAtTime(volume,start+.015)
    gain.gain.exponentialRampToValueAtTime(.0001,start+.46)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start+.47)
  }

  return {
    enable(active) {
      enabled = active
      if (active) {
        context.resume()
        note(880,0)
      } else context.suspend()
    },
    play(melody) {
      if(enabled) melody.forEach((frequency,index)=>note(frequency,index*.106))
    },
    update(distance) {
      if(!enabled) return
      const nearest = Math.min(...waterfalls.map(([depth])=>Math.abs(depth-distance)))
      const volume = .031+.104*Math.exp(-nearest*.16)
      level.gain.setTargetAtTime(volume,context.currentTime,.3)
      if (context.currentTime > nextChirp) {
        const pitch = 1420+Math.random()*630
        note(pitch,0,.014,pitch*1.58)
        note(pitch*1.16,.152,.012,pitch*.81)
        nextChirp = context.currentTime + 3 + Math.random()*4
      }
    },
  }
}
