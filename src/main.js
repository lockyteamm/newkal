/** Browser entry point: connects the race clock, scene, driver controls and chase camera. */
import * as THREE from 'three'
import { Race, center, maxSpeed, damp, clamp, gates, mix } from './race.js'
import { daylight } from './lighting.js'
import { canal } from './canal.js'
import { speedboat } from './boat.js'
import { effects } from './effects.js'
import { instruments } from './hud.js'
import './style.css'

const race = new Race()
const renderer = new THREE.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true})
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(56, 1, .08, 166)
camera.rotation.order = 'YXZ'
const lighting = daylight(renderer,scene,camera)
const scenery = canal(scene,lighting.walls)
const boat = speedboat(lighting.wood)
scene.add(boat)
const animate = effects(scene,boat)
const hud = instruments(race, () => {
  race.reset()
  yaw = 0
  last = undefined
})

function resize() {
  camera.aspect = innerWidth/innerHeight
  renderer.setPixelRatio(Math.min(1.65, devicePixelRatio))
  renderer.setSize(innerWidth,innerHeight)
}
resize()
addEventListener('resize',resize)

let clock = 0, last, yaw = 0
document.addEventListener('visibilitychange', () => { last = undefined })

function chase(portrait, power, dt) {
  const { lateral, distance, turn, bump } = race
  const look = Math.atan2(center(distance+16)-center(distance),16)
  yaw = damp(yaw, look*.68+turn*.14, 4,dt)
  const trail = 8.72+portrait*.28
  const behind = distance - trail
  const desired = lateral - 5.4*Math.sin(yaw)
  let anchor = center(behind)
  let clearance = 6.52
  let dip = 0
  for (const gate of gates) {
    const proximity = 1 - THREE.MathUtils.smoothstep(Math.abs(behind-gate), 2, 10)
    if (!proximity) continue
    anchor = mix(anchor,center(gate),proximity)
    clearance = mix(clearance,3.54,proximity)
    dip = proximity * (.56+portrait*.24)
  }
  const position = clamp(desired,anchor-clearance,anchor+clearance)
  const compensation = Math.atan2(desired-position,trail)
  camera.position.set(position,3.86+portrait*.42+bump*.09-dip,-behind)
  camera.rotation.set(-.166-portrait*.084+dip*.084,-yaw-compensation*.86,-.022*turn)
  camera.fov = 56+power*3+portrait*20
  camera.updateProjectionMatrix()
}

function frame(now) {
  const dt = Math.min((now-(last ?? now))/1000,1)
  last = now
  clock += dt
  for (let left = dt; left > 0; left -= 1/90) race.step(Math.min(1/90,left),hud.input)
  const { lateral, distance, speed, turn, bump } = race
  const power = speed/maxSpeed
  scenery(distance)
  boat.position.set(lateral, .034*Math.sin(clock*3.2)+bump*.075, -distance)
  boat.rotation.set(.012*Math.cos(clock*2.5)+power*.035, -turn*.43, -turn*.117+.013*Math.sin(clock*3.5),'YXZ')
  const portrait = clamp(1.45-camera.aspect,0,1)
  chase(portrait,power,dt)
  animate(race,clock)
  hud.update()
  lighting.render(race,boat,clock)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
