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
  const clouds = []
  for (const [distance,side] of waterfalls) {
    for(let index=0;index<11;index++) {
      const mist = new THREE.Sprite(new THREE.SpriteMaterial({map:mistMap,depthWrite:false,opacity:.64}))
      const lateral = side*random(6.3,15)
      const vertical = height(distance)-random(14.2,16.2)
      attach(scene,mist,lateral,vertical,-distance+random(2.2,5))
      mist.scale.set(random(5,10),random(3,6),1)
      clouds.push({mist,lateral,vertical,distance})
    }
  }
  return (travel,time) => {
    clouds.forEach(({mist,vertical,lateral,distance},index) => {
      mist.visible = distance-travel < 72 && distance > travel
      if(!mist.visible) return
      mist.position.y = vertical+Math.sin(time*1.7+index)*.59
      mist.position.x = lateral+Math.cos(time+index)*.74
    })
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
      const lateral = -5.6*Math.cos(flight*.49)-1.42
      const depth = travel + 10.8 + index*4.8 + Math.sin(time*.81)*3.6
      bird.position.set(lateral, height(depth) + 1.78 + Math.sin(flight*1.02)*1.37 + .122*Math.sin(flight*7),-depth)
      bird.rotation.set(.15,-.53*Math.sin(flight*.49),-.28*Math.cos(flight*.49))
      bird.visible = depth<232
      wings[0].rotation.z = -.27-.65*Math.sin(flight*7)
      wings[1].rotation.z = -wings[0].rotation.z
    })
  }
}

export function makeAtmosphere(scene) {
  const layers = [lightShafts(scene),mist(scene),driftingLeaves(scene),flock(scene)]
  return (travel,time) => layers.forEach(layer=>layer(travel,time))
}
