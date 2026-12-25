/** instruments supplies the game loop with controls, engine audio and a HUD, advancing physics at input edges. */
import { center, duration, gates, maxSpeed } from './race.js'

const keys = {
  ArrowUp: 'throttle', ArrowDown: 'brake', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'throttle', KeyS: 'brake', KeyA: 'left', KeyD: 'right',
}
const select = selector => document.querySelector(selector)

function sounds() {
  const context = new AudioContext()
  const output = context.createGain()
  output.gain.value = .14
  output.connect(context.destination)
  const motor = context.createOscillator()
  const filter = context.createBiquadFilter()
  filter.frequency.value = 220
  motor.type = 'sawtooth'
  motor.connect(filter).connect(output)
  motor.start()
  return {
    context,
    rev(speed) {
      motor.frequency.setTargetAtTime(39+speed*3.8,context.currentTime,.11)
    },
    chime(finished) {
      const notes = finished ? [523,659,784,1047] : [740,988]
      notes.forEach((pitch,index) => {
        const tone = context.createOscillator(), volume = context.createGain()
        const start = context.currentTime+index*.11
        tone.frequency.value = pitch
        volume.gain.setValueAtTime(.8,start)
        volume.gain.exponentialRampToValueAtTime(.001,start+.41)
        tone.connect(volume).connect(output)
        tone.start(start)
        tone.stop(start+.42)
      })
    },
  }
}

export function instruments(race, restart, advance) {
  const input = {left:false,right:false,throttle:false,brake:false}
  const held = new Map()
  const controls = [...document.querySelectorAll('[data-action]')]
  const audio = select('#audio'), timer = select('#time'), result = select('#result')
  const speed = select('#speed'), count = select('#count'), rev = select('#rev'), notice = select('#notice')
  let sound, enabled = false, lastCount = 0, cleared = 0
  select('#total').textContent = gates.length

  function sync(event) {
    if (event) advance(event.timeStamp)
    const actions = new Set(held.values())
    for (const key in input) input[key] = actions.has(key)
    for (const control of controls) control.classList.toggle('held',input[control.dataset.action])
  }
  function reset() {
    held.clear()
    sync()
    lastCount = cleared = 0
    result.hidden = true
    restart()
  }
  select('#restart').onclick = select('#result button').onclick = reset
  audio.onclick = () => {
    enabled = !enabled
    sound ??= sounds()
    if (enabled) sound.context.resume()
    else sound.context.suspend()
    audio.setAttribute('aria-pressed',enabled)
    audio.querySelector('use').setAttribute('href',enabled ? '#sound' : '#muted')
  }
  addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return
    if (event.code === 'KeyR') reset()
    if (!(event.code in keys)) return
    event.preventDefault()
    held.set(event.code,keys[event.code])
    sync(event)
  })
  addEventListener('keyup', event => {
    if (held.delete(event.code)) sync(event)
  })
  addEventListener('blur', () => {
    held.clear()
    sync()
  })
  document.addEventListener('visibilitychange', () => {
    if (!enabled) return
    if (document.hidden) sound.context.suspend()
    else sound.context.resume()
  })
  for (const button of controls) {
    button.onpointerdown = event => {
      button.setPointerCapture(event.pointerId)
      held.set(event.pointerId,button.dataset.action)
      sync(event)
    }
    button.onlostpointercapture = event => {
      held.delete(event.pointerId)
      sync(event)
    }
    button.oncontextmenu = event => event.preventDefault()
  }
  function update() {
    const seconds = Math.ceil(race.remaining)
    const value = race.result ? 0 : race.speed
    const label = `0${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`
    if (timer.textContent !== label) timer.textContent = label
    timer.classList.toggle('urgent', seconds<=10)
    speed.textContent = Math.round(value * 3.6)
    count.textContent = race.count
    rev.setAttribute('stroke-dasharray',`${266*value/maxSpeed} 360`)
    if (enabled) sound.rev(value)
    if (race.count !== lastCount) {
      lastCount = race.count
      cleared = race.remaining-.82
      if (enabled) sound.chime(false)
    }
    let message = ''
    if (race.blocked) message = race.lateral < center(race.distance) ? 'Steer right →' : '← Steer left'
    else if (race.remaining > cleared && cleared) message = race.count === gates.length ? 'Finish dock ahead' : `Gate ${race.count} ✓`
    if (race.result && result.hidden) {
      result.hidden = false
      select('#result h1').textContent = race.result
      select('#result p').textContent = `${race.count} / ${gates.length} gates · ${(duration-race.remaining).toFixed(1)} s`
      if (enabled && race.remaining) sound.chime(true)
    }
    notice.textContent = race.result ? '' : message
  }
  return { input, update }
}
