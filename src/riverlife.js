/** River islands and their residents. The scene loop drives makeRiverLife with course progress and time. */
import * as THREE from 'three'
import { bake, group, mesh, oval, paint, randomSource, rod, tau, tube } from './model.js'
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

function egrets(scene) {
  const white = 0xfffce8
  const body = new THREE.Group()
  oval(body,white,0,0,0,.44,.193,.187)
  tube(body,white,[[.18,0,0],[.43,.115,0],[.34,.297,0],[.565,.416,0]],.072,10)
  oval(body,white,.59,.415,0,.15,.103,.1)
  rod(body,0xff9911,[.667,.406,0],[1.053,.395,0],.064,.006,6)
  const wing = new THREE.Group()
  for (const side of sides) {
    oval(body,charcoal,.621,.439,side*.093,.024,.027,.019)
    rod(body,charcoal,[-.25,-.04,.063*side],[-.883,-.131,.094*side],.024,.014,5)
  }
  for(let index=0;index<6;index++) {
    oval(wing,index<4 ? white : 0xd6ecff,-.23+.076*index,.026,.4+index*.078,.139,.044,.41).rotation.y = -.15
  }
  function batch(part,count) {
    bake(part)
    const [model] = part.children
    const flock = new THREE.InstancedMesh(model.geometry,model.material,count)
    flock.frustumCulled = false
    scene.add(flock)
    return flock
  }
  const bodies = batch(body,7)
  const wings = batch(wing,14)
  const bird = new THREE.Object3D(), flap = new THREE.Object3D()
  const crossings = [56,108,181]
  return (travel,time)=>{
    const crossing = crossings.findIndex(depth=>depth-travel>2 && depth-travel<44)
    bodies.visible = wings.visible = crossing>=0
    if(crossing<0) return
    const distance = crossings[crossing]
    const side = crossing%2 ? -1 : 1
    const progress = (travel-distance+44)/42
    for(let index=0;index<bodies.count;index++) {
      const row = Math.ceil(index/2)
      const depth = distance+(index%2 ? row : -row)*1.35
      const horizontal = side*(-18+progress*40-row*1.85)
      const phase = time*5.8+index*3.81
      const vertical = height(depth)-12.5+progress*7.3+.24*Math.sin(phase)+.43*row
      bird.position.set(horizontal,vertical,-depth)
      bird.rotation.set(0,side===1 ? 0 : Math.PI,.17)
      bird.scale.setScalar(.93+.08*Math.cos(index))
      bird.updateMatrix()
      bodies.setMatrixAt(index,bird.matrix)
      for(const [part,sign] of sides.entries()) {
        flap.rotation.x = (sign<0 ? Math.PI : 0)-sign*(.31+.74*Math.sin(phase))
        flap.position.z = sign*.079
        flap.updateMatrix()
        wings.setMatrixAt(index*2+part,flap.matrix.premultiply(bird.matrix))
      }
    }
    bodies.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = true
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
  const neighbors = [egrets(scene),leapingPod(scene,foam),riverbank(scene,46,-1),riverbank(scene,95,1),riverbank(scene,126,-1),riverbank(scene,162,1),riverbank(scene,197,-1)]
  return (travel,time)=>neighbors.forEach(animate=>animate(travel,time))
}
