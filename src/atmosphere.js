/** Animated valley details: sun shafts, drifting leaves, mist and flocks, updated by the scene loop. */
import * as THREE from 'three'
import { attach, bake, group, oval, paint, randomSource, rod } from './model.js'
import { height } from './ride.js'
import { waterfalls } from './valley.js'

const random = randomSource(4412)

function lightShafts(scene) {
  const beams = paint(512, ctx => {
    const soft = ctx.createLinearGradient(0,0,0,512)
    soft.addColorStop(0,'#fff7a800')
    soft.addColorStop(.21,'#fffac98c')
    soft.addColorStop(.53,'#fff9a953')
    soft.addColorStop(1,'#f8ffaf00')
    ctx.fillStyle = soft
    for (const [start,width] of [[24,5],[36,28],[78,4],[111,12],[133,7],[147,44],[205,63],[280,5],[380,17],[420,41]]) {
      ctx.beginPath()
      ctx.moveTo(153+start*.52,0)
      ctx.lineTo(153+(start+width)*.52,0)
      ctx.lineTo(start+width,512)
      ctx.lineTo(start,512)
      ctx.fill()
    }
    ctx.filter = 'blur(5px)'
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(ctx.canvas,0,0)
  })
  const geometry = new THREE.PlaneGeometry(16,37)
  const lights = []
  for(let distance=12;distance<275;distance+=19) {
    const material = new THREE.MeshBasicMaterial({map:beams, transparent:true, fog:false, depthWrite:false, blending:THREE.AdditiveBlending})
    const plane = new THREE.Mesh(geometry,material)
    attach(scene,plane,random(1,10),height(distance)+1,-distance).rotation.z = .68
    lights.push({plane,distance})
  }
  return (travel,time) => {
    for (const {plane,distance} of lights) {
      const ahead = distance-travel
      plane.visible = ahead > 2 && ahead < 45
      plane.material.opacity = (.31+Math.sin(time+distance)*.05)*Math.min(1,(ahead-2)/9,(45-ahead)/16)
    }
  }
}

function mist(scene) {
  const mistMap = paint(128,ctx => {
    const fade = ctx.createRadialGradient(64,64,0,64,64,64)
    fade.addColorStop(0,'#fafffdfa')
    fade.addColorStop(.46,'#ddfff988')
    fade.addColorStop(1,'#cefff000')
    ctx.fillStyle = fade
    ctx.fillRect(0,0,128,128)
  })
  const rainbow = paint(512,ctx=>{
    const spectrum = ctx.createRadialGradient(256,370,156,256,370,218)
    spectrum.addColorStop(0,'#8461ff00')
    spectrum.addColorStop(.17,'#a185ff94')
    spectrum.addColorStop(.3,'#39c9ffbd')
    spectrum.addColorStop(.44,'#7effa2c2')
    spectrum.addColorStop(.58,'#fff860c9')
    spectrum.addColorStop(.72,'#ffab52c7')
    spectrum.addColorStop(.85,'#ff627490')
    spectrum.addColorStop(1,'#ff8e6800')
    ctx.fillStyle=spectrum
    ctx.fillRect(0,0,512,512)
    ctx.globalCompositeOperation='destination-in'
    const fade = ctx.createLinearGradient(0,140,0,356)
    fade.addColorStop(0,'white')
    fade.addColorStop(1,'transparent')
    ctx.fillStyle=fade
    ctx.fillRect(0,0,512,512)
  })
  const plane = new THREE.PlaneGeometry(1,1)
  const haze = new THREE.MeshBasicMaterial({map:mistMap,transparent:true,depthWrite:false,opacity:.64})
  const transform = new THREE.Object3D()
  const clouds = waterfalls.map(([distance,side])=>{
    const particles = Array.from({length:11},()=>{
      const lateral = side*random(6.3,15)
      const vertical = height(distance)-random(14.2,16.2)
      return {lateral,vertical,depth:-distance+random(2.2,5),width:random(5,10),size:random(3,6)}
    })
    const spray = new THREE.InstancedMesh(plane,haze,particles.length)
    spray.frustumCulled = false
    scene.add(spray)
    const arc = new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:rainbow,transparent:true,depthWrite:false,fog:false}))
    attach(scene,arc,side*12.5,height(distance)-7.3,-distance+2.72).scale.set(21,21,1)
    return {spray,particles,arc,distance}
  })
  return (travel,time) => {
    for (const {spray,particles,arc,distance} of clouds) {
      const ahead = distance-travel
      arc.visible = spray.visible = ahead > 0 && ahead < 68
      if(!spray.visible) continue
      arc.material.opacity = .85*THREE.MathUtils.smoothstep(ahead,1,13)*(1-THREE.MathUtils.smoothstep(ahead,26,55))
      particles.forEach(({lateral,vertical,depth,width,size},index)=>{
        transform.position.set(lateral+Math.cos(time+index)*.74,vertical+Math.sin(time*1.7+index)*.59,depth)
        transform.scale.set(width,size,1)
        transform.updateMatrix()
        spray.setMatrixAt(index,transform.matrix)
      })
      spray.instanceMatrix.needsUpdate = true
    }
  }
}

function driftingLeaves(scene) {
  const shape = new THREE.Shape()
  shape.moveTo(-1,0)
  shape.quadraticCurveTo(.05,.9,1,0)
  shape.quadraticCurveTo(.18,-.9,-1,0)
  const count = 128
  const leaves = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape,4),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),count)
  const transform = new THREE.Object3D()
  leaves.frustumCulled = false
  scene.add(leaves)
  const seeds = Array.from({length:count},(_,index) => {
    leaves.setColorAt(index,new THREE.Color([0xace12d,0x62bd1f,0xebe838,0xf5a52c][index%4]))
    return {lateral:random(-12,12),vertical:random(0,19),distance:random(0,50),scale:random(.045,.176)}
  })
  return (travel,time) => {
    seeds.forEach(({lateral,vertical,distance,scale},index) => {
      const depth = travel+(distance-travel%50+50)%50-5
      transform.position.set(lateral+Math.cos(time+index)*1.32,height(depth)+8-(vertical+time*1.25)%19,-depth)
      transform.rotation.set(time*2+distance,vertical+time*.73,index+time)
      transform.scale.setScalar(scale)
      transform.updateMatrix()
      leaves.setMatrixAt(index,transform.matrix)
    })
    leaves.instanceMatrix.needsUpdate = true
  }
}

function macaw(parent, blue) {
  const bird = group(parent)
  const feathers = blue ? 0x0083cc : 0xff2e0a
  oval(bird,feathers,0,0,0,.17,.185,.438)
  oval(bird,blue ? 0xffae07 : 0xff3815,0,.12,-.287,.167,.19,.183)
  oval(bird,0x322225,0,.085,-.434,.099,.117,.119)
  const wings = []
  for (const side of [-1,1]) {
    oval(bird,0xfff5c8,side*.137,.15,-.34,.048,.08,.084)
    oval(bird,0x100e18,side*.174,.167,-.351,.025,.034,.035)
    rod(bird,feathers,[0,0,.27],[side*.094,-.124,.964],.091,.014)
    const wing = group(bird)
    wings.push(wing)
    for(let index=0;index<8;index++) {
      const row = index/8
      const color = index<=2 ? feathers : index < 5 ? 0xffc511 : 0x1255c8
      oval(wing,color,side*(.245+row*.619),.067,.017+row*.245,.23,.045,.326-row*.074).rotation.y = .32*side
    }
    bake(wing)
  }
  bake(bird)
  return {bird,wings}
}

function flock(scene) {
  const birds = [macaw(scene,false),macaw(scene,true),macaw(scene,false)]
  return (travel,time) => {
    birds.forEach(({bird,wings},index) => {
      const flight = time + index*1.21
      const lateral = -(5.4+index*.53)*Math.cos(flight*(.46+index*.047))-.77
      const depth = travel + 10.8 + index*4.8 + Math.sin(time*.81)*3.6
      const lift = 4*THREE.MathUtils.smoothstep(depth,204,224)
      bird.position.set(lateral, height(depth) + 2.04 + Math.sin(flight*1.02)*1.24 + .122*Math.sin(flight*7)+lift,-depth)
      bird.rotation.set(.15,-.53*Math.sin(flight*.49),-.28*Math.cos(flight*.49))
      bird.visible = depth<232
      wings[0].rotation.z = -.27-.65*Math.sin(flight*7)
      wings[1].rotation.z = -wings[0].rotation.z
    })
  }
}

function butterflies(scene) {
  const wingPattern = paint(128,ctx=>{
    const edge = new Path2D('M1 69 Q28 13 100 6 Q132 7 119 33 Q118 63 78 69 Q111 102 72 119 Q35 134 1 69Z')
    ctx.fillStyle = '#0a1230'
    ctx.fill(edge)
    ctx.clip(edge)
    const color = ctx.createLinearGradient(8,82,108,29)
    color.addColorStop(0,'#304088')
    color.addColorStop(.59,'#19caff')
    color.addColorStop(1,'#c0fdff')
    ctx.fillStyle=color
    ctx.fill(new Path2D('M5 71 Q41 24 96 19 Q108 36 87 51 L43 64 Q80 68 71 93 Q59 117 29 97Z'))
    for (let index=0;index<6;index++) {
      ctx.strokeStyle='#162967'
      ctx.lineWidth=2
      ctx.beginPath()
      ctx.moveTo(4,71)
      ctx.lineTo(111-index*7,14+index*21)
      ctx.stroke()
      ctx.fillStyle=index%2 ? '#fff9cf' : '#e8faff'
      ctx.beginPath()
      ctx.arc(110-index*8,22+index*17,3.4,0,Math.PI*2)
      ctx.fill()
    }
  })
  const geometry = new THREE.PlaneGeometry(1,1).translate(.5,0,0)
  const material = new THREE.MeshBasicMaterial({map:wingPattern,alphaTest:.3,side:THREE.DoubleSide})
  const count = 36
  const wings = new THREE.InstancedMesh(geometry,material,count*2)
  wings.frustumCulled=false
  scene.add(wings)
  const transform = new THREE.Object3D()
  const flight = new THREE.Object3D()
  const seeds = Array.from({length:count},(_,index)=>({
    side:index%2 ? 1 : -1,
    horizontal:random(3.66,6.83),
    level:random(-4.26,.62),
    source:random(0,39),
    size:random(.091,.264),
    speed:random(10,16),
  }))
  return (travel,time)=>{
    seeds.forEach(({side,horizontal,level,source,size,speed},index)=>{
      const depth = travel+(source-travel%39+39)%39-6
      const flutter = Math.sin(time*speed+source)
      const approach = 1-THREE.MathUtils.smoothstep(depth-travel,0,9)
      const scale = size*(1-THREE.MathUtils.smoothstep(depth-travel,22,33))
      flight.position.set(side*(horizontal+Math.sin(time*1.81+index)*.632+approach),height(depth)+level+.52*Math.cos(time*2.3+index)+approach*1.6,-depth)
      flight.rotation.set(.35*Math.cos(time+source),.28*Math.cos(time*2+index),.5*Math.sin(time*1.51+index))
      flight.updateMatrix()
      for (let wing=0;wing<2;wing++) {
        const direction = wing ? -1 : 1
        transform.rotation.y = (wing ? Math.PI : 0)+direction*(.25+flutter*.973)
        transform.scale.setScalar(scale)
        transform.updateMatrix()
        transform.matrix.premultiply(flight.matrix)
        wings.setMatrixAt(index*2+wing,transform.matrix)
      }
    })
    wings.instanceMatrix.needsUpdate = true
  }
}

export function makeAtmosphere(scene) {
  const layers = [lightShafts(scene),mist(scene),driftingLeaves(scene),flock(scene),butterflies(scene)]
  return (travel,time) => layers.forEach(layer=>layer(travel,time))
}
