/** Animated checkpoint lighting and motor spray for the race renderer. */
import * as THREE from 'three'
import { archPoint } from './canal.js'
import { center, finish, gates, maxSpeed } from './race.js'
import { Model, random, sides } from './geometry.js'

function sparkleTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const brush = canvas.getContext('2d')
  const fade = brush.createRadialGradient(16,16,1,16,16,16)
  fade.addColorStop(0,'#ffffff')
  fade.addColorStop(.4,'#ffffffdf')
  fade.addColorStop(1,'#ffffff00')
  brush.fillStyle = fade
  brush.fillRect(0,0,32,32)
  return new THREE.CanvasTexture(canvas)
}

function beacon() {
  const gate = new THREE.Group()
  const curve = [[6.08,0,1.68]]
  for (let col = 0; col <= 32; col++) curve.push(archPoint(col,0,1.68))
  curve.push([-6.08,0,1.68])
  const path = new THREE.CatmullRomCurve3(curve.map(point => new THREE.Vector3(...point)))
  for (const radius of [.1,.18,.28,.46,.72,1]) {
    const light = new THREE.MeshBasicMaterial({color: radius === .1 ? 0xffffae : 0xffad0a,
      blending: radius === .1 ? THREE.NormalBlending : THREE.AdditiveBlending,
      transparent:true,opacity:Math.min(1,.026/(radius*radius)), depthWrite:false})
    gate.add(new THREE.Mesh(new THREE.TubeGeometry(path,64,radius,8),light))
  }
  const model = new Model()
  for (const side of sides) {
    for (const top of [0,.56]) {
      model.face(0xffffff,[0,top,0],[side*.88,top+.37,0],[side*.88,top+.71,0],[0,top+.36,0])
    }
  }
  const arrows = model.mesh(new THREE.MeshBasicMaterial({color:0xffcb16,side:THREE.DoubleSide,transparent:true}))
  const edge = new THREE.Mesh(arrows.geometry,new THREE.MeshBasicMaterial({color:0x9e4c0a,transparent:true,side:THREE.DoubleSide}))
  edge.position.set(0,-.078,-.024)
  arrows.add(edge)
  gate.add(arrows)
  return { gate, arrows, edge }
}

export function effects(scene, boat) {
  const { gate, arrows, edge } = beacon()
  scene.add(gate)
  const rng = random(763)
  const sprite = sparkleTexture()
  const embers = new THREE.BufferAttribute(new Float32Array(96*3),3)
  const glow = new THREE.Points(new THREE.BufferGeometry().setAttribute('position',embers),
    new THREE.PointsMaterial({color:0xffce32,map:sprite,size:.226,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}))
  glow.frustumCulled = false
  gate.add(glow)
  const cloud = new THREE.BufferGeometry()
  const drops = Array.from({ length: 600 }, () => [rng(),rng(),rng(),rng()])
  const points = new THREE.BufferAttribute(new Float32Array(drops.length*3),3)
  cloud.setAttribute('position',points)
  const spray = new THREE.Points(cloud,new THREE.PointsMaterial({color:0xeeffff,map:sprite,size:.077,opacity:.88,transparent:true,depthWrite:false}))
  spray.frustumCulled = false
  boat.add(spray)
  return (race, clock) => {
    const target = gates[race.count] ?? finish
    gate.position.set(center(target),0,-target)
    gate.visible = target-race.distance < 95 && race.distance < finish
    arrows.position.set(0,2.4+.16*Math.sin(clock*4),1.98)
    arrows.material.opacity = THREE.MathUtils.smoothstep(target-race.distance,2,9)
    edge.material.opacity = .87*arrows.material.opacity
    for (let index = 0; index < embers.count; index++) {
      const [phase,reach,height,length] = drops[index]
      const distance = (phase + clock*.27) % 1
      const [left,top] = archPoint(32*reach,-.18-distance*1.09)
      embers.setXYZ(index,left,top+height-.78,1.84+length*.69)
    }
    embers.needsUpdate = true
    const energy = .56+.44*race.speed/maxSpeed
    spray.visible = !race.result && race.speed > .08
    spray.material.opacity = .87*THREE.MathUtils.smoothstep(race.speed,0,2.3)
    drops.forEach(([phase,reach,height,length],index) => {
      const age = (phase+clock*(1.45+length))%1
      const side = index%2 ? 1 : -1
      points.setXYZ(index, side*(1.065+age*(.26+reach*1.32)),energy*height*age*(1-age)*3.45, -.58+length*2.65+age*3.22)
    })
    points.needsUpdate = true
  }
}
