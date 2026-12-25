/** Browser entry point: connects the race clock, scene, driver controls and chase camera. */
import * as THREE from 'three'
import { Race, center, maxSpeed, damp, clamp, gates, mix } from './race.js'
import { daylight } from './lighting.js'
import { canal } from './canal.js'
import { speedboat } from './boat.js'
import { effects } from './effects.js'
import { locals } from './locals.js'
import { instruments } from './hud.js'
import './style.css'

const race = new Race()
const renderer = new THREE.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true})
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(56, 1, .08, 166)
camera.rotation.order = 'YXZ'
const lighting = daylight(renderer,scene,camera)
const scenery = canal(scene,lighting.walls)
const crowd = locals(scene,lighting.people,lighting.walls)
const { boat, flutter } = speedboat(lighting.wood)
scene.add(boat)
const animate = effects(scene,boat)
const hud = instruments(race, () => {
  race.reset()
  yaw = drift = heel = 0
  zoom = race.speed/maxSpeed
  last = simulated = undefined
},advance)

function resize() {
  camera.aspect = innerWidth/innerHeight
  renderer.setPixelRatio(Math.min(1.65, devicePixelRatio, Math.sqrt(2600000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight)
}
resize()
addEventListener('resize',resize)

let clock = 0, last, simulated, yaw = 0, drift = 0, heel = 0, zoom = race.speed/maxSpeed
document.addEventListener('visibilitychange', () => { last = simulated = undefined })

function advance(now) {
  const dt = Math.min(1, (now-(simulated ?? now))/1000)
  simulated = Math.max(now, simulated ?? now)
  for (let left = dt; left > 0; left -= 1/90) race.step(Math.min(1/90,left),hud.input)
}

function chase(portrait, power, dt) {
  const { lateral, distance, turn, bump } = race
  const look = Math.atan2(center(distance+16)-center(distance),16)
  yaw = damp(yaw, look*.67+turn*.086, 3.25,dt)
  drift = damp(drift, lateral, 10, dt)
  zoom = damp(zoom, power, 3, dt)
  const trail = 8.72+portrait*.28
  const behind = distance - trail
  const desired = mix(lateral,drift,.5) - 5.4*Math.sin(yaw)
  let anchor = center(behind)
  let clearance = 6.52
  let dip = 0
  for (const gate of gates) {
    const proximity = 1 - THREE.MathUtils.smoothstep(Math.abs(behind-gate), 2, 10)
    if (!proximity) continue
    anchor = mix(anchor,center(gate),proximity)
    clearance = mix(clearance,3.54,proximity)
    dip = proximity * (.37+portrait*.22)
  }
  const position = clamp(desired,anchor-clearance,anchor+clearance)
  const compensation = Math.atan2(desired-position,trail)
  camera.position.set(position,3.86+portrait*.42+bump*.038-dip,-behind)
  camera.rotation.set(-.166-portrait*.084+dip*.076,-yaw-compensation*.86,0)
  camera.fov = 56+zoom*3+portrait*20
  camera.updateProjectionMatrix()
}

function frame(now) {
  const dt = Math.min((now-(last ?? now))/1000,1)
  last = now
  clock += dt
  advance(now)
  const { lateral, distance, speed, rudder, turn, bump } = race
  const power = speed/maxSpeed
  const detailEnd = scenery(distance)
  crowd(distance,clock,detailEnd)
  const lean = Math.tanh(rudder*1.9)*(.096+.106*power)*THREE.MathUtils.smoothstep(speed,0,2.4)
  heel = damp(heel,lean,9,dt)
  boat.position.set(lateral, .034*Math.sin(clock*3.2)+bump*.075, -distance)
  boat.rotation.set(.012*Math.cos(clock*2.5)+power*.035, -turn*.32, -heel+.009*Math.sin(clock*3.5),'YXZ')
  const portrait = clamp(1.45-camera.aspect,0,1)
  chase(portrait,power,dt)
  flutter(clock,turn)
  animate(race,clock)
  hud.update()
  lighting.render(race,boat,clock)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
