/** effects animates a circling flock, the active gate and motor spray for the race renderer. */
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

function gulls(scene) {
  const feather = new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true})
  const plumage = new Model(), wing = new Model()
  plumage.oval(0,0,0,.105,.09,.283,0xfffbeb)
  plumage.oval(0,.075,.238,.085,.087,.106,0xfffaf2)
  plumage.tube([0,.055,.305],[0,.045,.43],.037,0xffb121,5,.002)
  plumage.face(0xe2e5ed,[0,0,-.1],[-.135,.014,-.43],[.135,.014,-.43])
  wing.face(0xfdfbf0,[0,0,-.135],[0,0,.156],[.425,.166,.12],[.438,.153,-.061])
  wing.face(0xf1f2f5,[.438,.153,-.061],[.425,.166,.12],[.733,.064,-.066],[.693,.052,-.178])
  wing.face(0x293857,[.733,.064,-.066],[.693,.052,-.178],[.937,-.053,-.292])
  const bird = plumage.mesh(feather), feathering = wing.mesh(feather)
  for (const side of sides) {
    const arm = feathering.clone()
    arm.scale.x = side
    bird.add(arm)
  }
  const flock = Array.from({length:6}, () => bird.clone())
  scene.add(...flock)
  return (distance,clock) => {
    flock.forEach((gull,index) => {
      const arc = clock*(.43+.027*index) + index*1.48+.53
      const ahead = THREE.MathUtils.euclideanModulo(14+index*9.6+clock*1.4-distance,58)
      const along = distance+ahead
      const reach = Math.sin(arc)*5.96
      const gap = Math.min(...gates.map(at => Math.abs(at-along)))
      const climb = 1-THREE.MathUtils.smoothstep(gap,3,12)
      const height = 6.67+index*.32+Math.sin(arc*1.52)*.61
      gull.position.set(center(along)+reach,height+3.42*climb,-along)
      gull.rotation.y = Math.atan2(Math.cos(arc)*2.85,-1.4)
      gull.rotation.z = .22*Math.sin(arc)
      gull.scale.setScalar(Math.min(1,(58-ahead)*.35,ahead*.25))
      for (const arm of gull.children) arm.rotation.z = arm.scale.x*(.07+Math.cos(7.3*clock+index)*.51)
    })
  }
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
  const fly = gulls(scene)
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
    fly(race.distance,clock)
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
