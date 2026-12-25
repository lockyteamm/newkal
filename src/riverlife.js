/** River islands and their residents. The scene loop drives makeRiverLife with course progress and time. */
import * as THREE from 'three'
import { bake, group, mesh, oval, paint, randomSource, rod, tau } from './model.js'
import { height } from './ride.js'

const random = randomSource(7556)
const sides = [-1,1]
const charcoal = 0x261c23

function capybara(island, lateral, depth, side, size) {
  const animal = group(island,lateral,.52,depth)
  animal.scale.setScalar(size)
  animal.rotation.y = -side*.96
  const fur = size < 1 ? 0xd97e34 : 0xaf571e
  oval(animal,fur,0,.48,-.12,.46,.482,.862)
  const head = group(animal,0,.913,.547)
  oval(head,fur,0,0,0,.372,.365,.502)
  oval(head,0x6d3518,0,-.062,.316,.323,.25,.259)
  oval(head,charcoal,0,.031,.538,.126,.062,.045)
  for(const sign of sides) {
    oval(head,0x884222,sign*.267,.297,-.144,.096,.114,.086)
    oval(head,charcoal,sign*.308,.076,.165,.038,.053,.068)
    for (const position of sides) {
      rod(animal,0x824321,[sign*.212,0,position*.417],[sign*.254,.432,position*.423],.088,.132,7)
    }
  }
  bake(animal)
  bake(head)
  return time=>{
    head.rotation.y = .39*Math.sin(time*.84+lateral)
    head.rotation.x = .26*Math.cos(time*1.83+depth)
  }
}

function lily(island,lateral,depth,size,flower) {
  const radius = size*.79
  const pad = mesh(island,new THREE.CylinderGeometry(radius,radius,.075,12,1,false,.2,tau-.35),0x49b736,lateral,.092,depth)
  pad.rotation.y = lateral*1.7
  if(!flower)return
  for(let index=0;index<7;index++) {
    const angle = index*tau/7
    oval(island,index%2 ? 0xff4e94 : 0xffc2e8,lateral+Math.sin(angle)*.133,.21,depth+Math.cos(angle)*.133,.098,.151,.168).rotation.y = angle
  }
  oval(island,0xffbe11,lateral,.334,depth,.132,.111,.145)
}

function riverbank(scene,distance,side) {
  const island = group(scene,side*4.68,height(distance)-16,-distance)
  island.rotation.x = -.1
  oval(island,0x89634e,0,-.038,0,2.66,.53,3.82)
  oval(island,0xffc864,0,.12,0,2.59,.424,3.73)
  for(let index=0;index<10;index++) {
    const lateral = random(.58,2.23)*side
    const depth = random(-1.87,1.73)
    const size = random(.43,.92)
    oval(island, index%2 ? 0x3aae34 : 0x128653,lateral,.52,depth,size,size*.87,size)
  }
  for(let index=0;index<7;index++) {
    const angle = index*.81
    const horizontal = -side*(2.76+Math.sin(angle)*.66)
    lily(island,horizontal,-3.6+index*1.296,random(.35,.99),index%3===0)
  }
  const family = [capybara(island,-side*.51,-.425,side,1.36),capybara(island,-side*1.275,1.255,side,.82)]
  bake(island)
  return (travel,time)=>{
    const ahead = distance-travel
    island.visible = ahead>9 && ahead<74
    if(island.visible) for(const animate of family) animate(time)
  }
}

function boto(parent, pigment) {
  const dolphin = group(parent)
  oval(dolphin,pigment,0,0,0,.48,.467,1.41)
  oval(dolphin,0xffcbc2,0,-.167,.06,.425,.334,1.188)
  oval(dolphin,pigment,0,.01,1.008,.371,.383,.506)
  oval(dolphin,pigment,0,-.133,1.573,.216,.143,.484)
  oval(dolphin,pigment,0,.269,-.281,.108,.416,.269).rotation.x = -.667
  rod(dolphin,pigment,[0,0,-.85],[0,-.237,-1.851],.324,.122)
  for(const side of sides) {
    oval(dolphin,charcoal,.316*side,.056,1.174,.064,.067,.073)
    oval(dolphin,pigment,.51*side,-.17,-.056,.457,.074,.221).rotation.y = side*.76
    oval(dolphin,pigment,.359*side,-.226,-1.94,.479,.067,.201).rotation.y = side*.46
  }
  bake(dolphin)
  return dolphin
}

function leapingPod(scene, sprayMap) {
  const pod = group(scene)
  const events = [28,59,89,133,176,209,240]
  const water = new THREE.PlaneGeometry(4,4)
  const swimmers = [0xff7299,0xf597b7].map((color,index)=>{
    const dolphin = boto(pod,color)
    dolphin.scale.setScalar(index ? .74 : 1)
    const splash = new THREE.Mesh(water, new THREE.MeshBasicMaterial({map:sprayMap,transparent:true,depthWrite:false}))
    splash.rotation.x = -Math.PI/2
    pod.add(splash)
    const droplets = group(pod)
    for(let step=0;step<17;step++) {
      const angle = step*2.38
      const radius = random(.37,1.26)
      oval(droplets,0xdcffff,Math.cos(angle)*radius,random(.27,1.17),Math.sin(angle)*radius,.077,.204,.077)
    }
    bake(droplets)
    return {dolphin,splash,droplets}
  })
  return travel=>{
    const event = events.findIndex(distance=>distance-travel>=13 && distance-travel<42)
    pod.visible = event>=0
    if (!pod.visible) return
    const depth = events[event]
    const side = event%2 ? -1 : 1
    pod.position.set(0,height(depth)-16,-depth)
    pod.rotation.x = -.1
    swimmers.forEach(({dolphin,splash,droplets},index)=>{
      const progress = (depth-travel-26)*-.128-index*.34+.31
      const arc = 1-Math.pow(2*progress-1,2)
      const reach = index ? 1.75 : 2.46
      dolphin.visible = progress >= -.14 && progress <= 1.14
      dolphin.position.set(side*(progress-.5)*5.72,arc*reach,index*2)
      dolphin.rotation.set(Math.atan((progress-.5)*reach*1.6),side*1.36,0,'YXZ')
      const wave = progress < .831 ? progress+.051 : progress-.93
      const center = (progress < .831 ? -2.71 : 2.71)*side
      splash.visible = droplets.visible = wave>=0 && wave<.62
      if (!splash.visible) return
      splash.position.set(center,.071,index*2)
      splash.scale.setScalar(.44+2.68*wave)
      splash.material.opacity = 1-wave/.62
      droplets.position.copy(splash.position)
      droplets.scale.set(wave*2+.6,Math.max(0,Math.sin(wave/.62*Math.PI)),wave*2+.6)
    })
  }
}

export function makeRiverLife(scene) {
  const foam = paint(128,ctx=>{
    ctx.strokeStyle = '#eaffff'
    for(let index=0;index<16;index++) {
      const angle = random(0,tau)
      ctx.beginPath()
      ctx.lineWidth = random(1.8,4.2)
      ctx.arc(64,64,random(33,58),angle,angle+random(.56,2.52))
      ctx.stroke()
    }
  })
  const neighbors = [leapingPod(scene,foam),riverbank(scene,46,-1),riverbank(scene,95,1),riverbank(scene,126,-1),riverbank(scene,162,1),riverbank(scene,197,-1)]
  return (travel,time)=>neighbors.forEach(animate=>animate(travel,time))
}
