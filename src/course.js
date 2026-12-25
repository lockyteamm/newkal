/** Builds the ride's rings and landing, sharing spectator positions with the expedition crew. */
import * as THREE from 'three'
import { bake, box, group, paint, randomSource, rod, tau, tube } from './model.js'
import { finish, height, rings } from './ride.js'

export const spectators = [-1,1].flatMap(side => [
  {lateral:side*1.95,depth:.59,look:side===1 ? 4 : 1,role:'cheer'},
  {lateral:side*3.71,depth:-.58,look:side===1 ? 5 : 0,role:'wave'},
])

function drawRing(ctx) {
  ctx.translate(512,512)
  for (const [width, color, blur] of [[62,'#b1ff2055',54],[36,'#bbff0d',26],[23,'#ffe727',9],[13,'#ffff9a',2],[6,'#fffde1',0]]) {
    ctx.shadowColor = '#adff00'
    ctx.shadowBlur = blur
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.arc(0,0,368,0,tau)
    ctx.stroke()
  }
  for (const side of [-1,1]) {
    for(const angle of [.35,.55,1.74,1.96,2.19,2.52,2.71,2.89]) {
      ctx.save()
      ctx.rotate(angle*side)
      ctx.translate(0,-378)
      ctx.scale(side,1)
      const leaf = new Path2D('M-49 3 Q-23 -64 54 -47 Q42 12 -49 3')
      ctx.fillStyle = '#66de0b'
      ctx.strokeStyle = '#ecff55'
      ctx.lineWidth = 6
      ctx.fill(leaf)
      ctx.stroke(leaf)
      ctx.fillStyle = '#c5f516'
      ctx.fill(new Path2D('M-49 3 Q-22 -60 54 -47 Q21 -38 -49 3'))
      ctx.restore()
    }
  }
  ctx.translate(0,-370)
  ctx.beginPath()
  ctx.arc(0,0,77,0,tau)
  ctx.fillStyle = '#19933b'
  ctx.fill()
  ctx.lineWidth = 9
  ctx.strokeStyle = '#f4ff57'
  ctx.stroke()
  ctx.fillStyle = '#d9ff46'
  ctx.fill(new Path2D('M-33 32 C-60 -36 11 -23 41 -47 Q55 42 -33 32'))
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#1f9934'
  ctx.stroke(new Path2D('M-38 38 Q-12 10 20 -17'))
}

function platform(scene) {
  const deck = group(scene,0,height(finish)-3.04,-finish)
  for (let index=-9;index<=9;index++) box(deck,index%2 ? 0xb3652a : 0xe78c3b,0,0,index*.45,10,.2,.43)
  for(const side of [-1,1]) {
    for(let index=-1;index<=1;index++) rod(deck,0x68391e,[side*4.7,-16,index*3.8],[side*4.7,1.4,index*3.8],.187)
    rod(deck,0x9b541c,[side*4.7,1.25,-3.8],[side*4.7,1.25,3.8],.104)
    rod(deck,0x804522,[side*3.9,0,-2],[side*3.9,5.3,-2],.158)
    tube(deck,0xffcb4a,[[side*4.7,1,3.8],[side*4.7,.6,1.9],[side*4.7,1,0]],.042)
  }
  rod(deck,0x684221,[-4.3,4.9,-2],[4.3,4.9,-2],.18)
  rod(deck,0x393535,[0,3.04,0],[0,4.9,-2],.038)
  for(let index=0;index<18;index++) {
    for(let row=0;row<2;row++) box(deck,(index+row)%2 ? 0xfffedb : 0x103c32,(index-8.5)*.42,4.2+row*.42,-1.94,.423,.424,.06)
  }
  bake(deck)
  const shadow = paint(128,ctx => {
    const fade = ctx.createRadialGradient(64,64,0,64,64,64)
    fade.addColorStop(0,'#260d00b0')
    fade.addColorStop(1,'#260d0000')
    ctx.fillStyle = fade
    ctx.fillRect(0,0,128,128)
  })
  const landing = new THREE.Mesh(new THREE.PlaneGeometry(2.55,1.95),new THREE.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
  landing.position.set(-.18,.106,.05)
  landing.rotation.x = -Math.PI/2
  deck.add(landing)
  for (const {lateral,depth} of spectators) {
    const shade = landing.clone()
    shade.position.set(lateral-.14,.106,depth+.05)
    shade.scale.set(.71,.56,1)
    deck.add(shade)
  }
  return deck
}

export function makeCourse(scene) {
  const deck = platform(scene)
  const line = rod(scene,0x252433,[0,0,0],[0,height(finish),-finish],.027)
  const cable = group(scene)
  tube(cable,0x232533,[[0,0,0],[0,.6,1.2],[0,2,3.2],[0,4.7,6]],.034,24,10)
  const texture = paint(1024,drawRing)
  const random = randomSource(148)
  const stars = paint(64, ctx => {
    ctx.fillStyle = '#ffff98'
    ctx.fill(new Path2D('M32 0 Q34 29 59 32 Q34 35 32 64 Q29 35 5 32 Q29 29 32 0'))
  })
  const points = []
  for(let index=0;index<31;index++) {
    const angle = random(0,tau), radius = random(1.53,2.55)
    points.push(Math.cos(angle)*radius,Math.sin(angle)*radius,random(-.4,.4))
  }
  const dust = new THREE.BufferGeometry()
  dust.setAttribute('position', new THREE.Float32BufferAttribute(points,3))
  const gates = rings.map(({side,distance}) => {
    const gate = group(scene,side*1.58,height(distance)-1.53,-distance)
    const hoop = new THREE.Mesh(new THREE.PlaneGeometry(5.35,5.35),new THREE.MeshBasicMaterial({map:texture, transparent:true,depthWrite:false,fog:false}))
    const sparkle = new THREE.Points(dust,new THREE.PointsMaterial({map:stars,transparent:true,depthWrite:false,size:.35,fog:false}))
    gate.add(hoop,sparkle)
    return {gate,hoop,sparkle,distance}
  })
  const burst = new THREE.Points(dust,new THREE.PointsMaterial({map:stars,transparent:true,depthWrite:false,size:.42,fog:false,blending:THREE.AdditiveBlending}))
  scene.add(burst)
  let lastScore = 0
  let collected = -1
  return (ride,time) => {
    deck.visible = ride.distance > finish-102
    if (ride.score > lastScore) {
      collected = time
      burst.position.copy(gates[ride.next-1].gate.position)
    }
    lastScore = ride.score
    const age = (time-collected)*1.67
    burst.visible = age < 1 && ride.score > 0
    if (burst.visible) {
      burst.position.z = -ride.distance-.45
      burst.scale.setScalar(.49+age*1.47)
      burst.material.opacity = (1-age)**2
      burst.rotation.z = age*.5
    }
    const midpoint = (finish + ride.distance) * .5
    line.position.set(0,height(midpoint),-midpoint)
    line.scale.y = 1 - ride.distance/finish
    cable.position.set(0,height(ride.distance),-ride.distance)
    for (const {gate,hoop,sparkle,distance} of gates) {
      const ahead = distance-ride.distance
      gate.visible = ahead > -.5 && ahead < 58
      if (!gate.visible) continue
      hoop.material.opacity = Math.min(1,(58-ahead)/28,Math.max(0,.5 + ahead*1.2))
      sparkle.material.opacity = hoop.material.opacity
      sparkle.rotation.z = time*.4
      sparkle.scale.setScalar(1+.064*Math.sin(time*4))
    }
  }
}
