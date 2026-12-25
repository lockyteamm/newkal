/** Canopy Dash browser entry point: input, simulation, follow camera, HUD and render loop. */
import * as THREE from 'three'
import './style.css'
import { advance, finish, height, rings, startRide } from './ride.js'
import { makeCourse } from './course.js'
import { makeValley } from './valley.js'
import { makeForest } from './forest.js'
import { makeRider } from './rider.js'
import { makeAtmosphere } from './atmosphere.js'
import { createSoundscape } from './sound.js'
import { makeWildlife } from './wildlife.js'
import { makeExpedition } from './expedition.js'
import { makeRiverLife } from './riverlife.js'

const select = name => document.querySelector(name)
const canvas = select('#world')
const renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:false})
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(54,1,.06,300)
scene.background = new THREE.Color(0x9eecea)
scene.fog = new THREE.FogExp2(0x9feae0,.018)
const sunlight = new THREE.DirectionalLight(0xffefbe,2.19)
sunlight.position.set(6,10,3)
const rim = new THREE.DirectionalLight(0xffeba1,2.36)
rim.position.set(3,4,-6)
scene.add(sunlight,rim,new THREE.HemisphereLight(0xe5fbff,0xffc9ac,1.57))
const clock = {value:0}
const valley = makeValley(scene,clock)
const forest = makeForest(scene,clock)
const course = makeCourse(scene)
const rider = makeRider(scene)
const atmosphere = makeAtmosphere(scene)
const wildlife = makeWildlife(scene)
const expedition = makeExpedition(scene)
const riverLife = makeRiverLife(scene)
let ride = startRide()
let ended = 0
let cameraLean = 0
const pointers = new Map()
const keys = new Set()
const controls = {ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}
const left = select('#left'), right = select('#right')
const timer = select('#time'), count = select('#count'), fill = select('#fill'), route = select('.route')
const notice = select('#notice'), sound = select('#sound')
select('#total').textContent = rings.length
let notificationEnds = 0
let audio
let resolution = 1
let sampleTime = 0
let frameCount = 0
let renderWidth = 0, renderHeight = 0

function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = 54 + 18 * Math.max(0,1-camera.aspect)
  camera.updateProjectionMatrix()
  renderer.setDrawingBufferSize(innerWidth,innerHeight,Math.min(devicePixelRatio,1.65)*resolution)
  renderWidth = innerWidth
  renderHeight = innerHeight
}

function reset() {
  ended = cameraLean = 0
  notice.textContent = ''
  ride = startRide()
}

function toggleSound() {
  audio ??= createSoundscape()
  sound.ariaPressed = String(sound.ariaPressed !== 'true')
  audio.enable(sound.ariaPressed === 'true')
}

function onRing(hit) {
  const meter = select(hit ? '#score' : '#clock')
  meter.animate([{scale:1},{scale:1.15,background:hit?'#268834':'#b84717'},{scale:1}],{duration:430})
  if (hit) {
    audio?.play([660,988])
  } else {
    audio?.play([220,165])
    notice.textContent = '−2s'
    notificationEnds = clock.value+.7
  }
}

select('#reset').onclick = reset
sound.onclick = toggleSound
window.addEventListener('keydown',event => {
  if (event.repeat) return
  if (event.code === 'KeyR') reset()
  if (event.code === 'KeyM') toggleSound()
  if (controls[event.code]) keys.add(event.code)
})
window.addEventListener('keyup',event => keys.delete(event.code))
window.addEventListener('blur',() => {keys.clear(); pointers.clear()})
for(const target of [left,right,canvas]) {
  target.onpointerdown = event => {
    target.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId,target === left ? -1 : target === right ? 1 : Math.sign(event.clientX-innerWidth/2))
  }
  target.onlostpointercapture = event => pointers.delete(event.pointerId)
}
canvas.onpointermove = event => {
  if (pointers.has(event.pointerId)) pointers.set(event.pointerId,Math.sign(event.clientX-innerWidth/2))
}

function update(delta) {
  const directions = [...pointers.values(), ...Array.from(keys,key => controls[key])]
  const direction = directions.at(-1) ?? 0
  left.classList.toggle('held',direction === -1)
  right.classList.toggle('held',direction === 1)
  if (ride.status === 'flying') {
    if (notice.textContent && clock.value > notificationEnds) notice.textContent = ''
    advance(ride,direction,delta,onRing)
    if (ride.status !== 'flying') {
      const landed = ride.status === 'landed'
      notice.textContent = `${landed ? 'Landed!' : 'Time’s up!'}  ${ride.score} / ${rings.length}`
      if (landed) audio?.play([523,659,784,1047])
    }
  } else {
    ended += delta
    if (ended > 3.5) reset()
  }
  const remaining = Math.ceil(ride.time)
  const timeText = `0:${String(remaining).padStart(2,'0')}`
  if (timer.textContent !== timeText) timer.textContent = timeText
  timer.classList.toggle('urgent',remaining <= 8)
  if (count.textContent !== String(ride.score)) count.textContent = ride.score
  fill.style.width = `${ride.distance/finish*100}%`
  route.ariaValueNow = Math.round(ride.distance/finish*100)
  cameraLean += (ride.lean-cameraLean)*(1-Math.exp(-5*delta))
  const portrait = 1-THREE.MathUtils.smoothstep(camera.aspect,.48,.91)
  const landing = THREE.MathUtils.smoothstep(ride.distance,finish-10,finish)
  const offset = Math.min(1,camera.aspect/1.3)*(1-portrait*Math.max(cameraLean**2,landing))
  const pullBack = Math.max(0,.81-camera.aspect)*2.74 + portrait*(cameraLean**2*.55+landing*2.2)
  camera.position.set(1.53*offset+cameraLean*1.06,height(ride.distance)+.91+Math.sin(clock.value*1.83)*.034,5.35+pullBack+landing-ride.distance)
  camera.rotation.set(-.293,.108*offset+cameraLean*.03,-.032*cameraLean,'YXZ')
  valley(camera,ride.distance)
  forest(ride.distance)
  course(ride,clock.value)
  rider(ride,clock.value)
  atmosphere(ride.distance,clock.value)
  wildlife(ride.distance,clock.value,camera.aspect)
  expedition(ride,clock.value)
  riverLife(ride.distance,clock.value)
  audio?.update(ride.distance)
  renderer.render(scene,camera)
}

let previous
document.addEventListener('visibilitychange',() => {
  previous = undefined
  if (sound.ariaPressed === 'true') audio.enable(!document.hidden)
})
function frame(now) {
  const delta = Math.min(.25,(now-(previous ?? now))/1000)
  previous = now
  sampleTime += delta
  frameCount++
  if (sampleTime >= 2) {
    const fps = frameCount / sampleTime
    const next = THREE.MathUtils.clamp(resolution + (fps < 33 ? -.15 : fps > 56 ? .05 : 0),.55,1)
    if (next !== resolution) {
      resolution = next
      resize()
    }
    sampleTime = frameCount = 0
  }
  if (innerWidth !== renderWidth || innerHeight !== renderHeight) resize()
  clock.value += delta
  update(delta)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
