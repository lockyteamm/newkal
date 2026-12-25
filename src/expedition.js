/** People and field stations along the cable. makeExpedition animates their reactions as the rider approaches. */
import * as THREE from 'three'
import { bake, box, group, mesh, oval, randomSource, rod, tube } from './model.js'
import { finish, height } from './ride.js'

const ink = 0x201a28, rope = 0xd69139, wood = 0x7a4221, gold = 0xffbc13, cream = 0xfff4c9
const outfits = [0xff4221,0x0ec9ac,0x008ccc,0xffae0b,0xf72f81,0x4ab738]
const skinTones = [0x99411f,0xe18447,0xffab6e,0x70331e]
const sides = [-1,1]

function explorer(parent, lateral, up, depth, look, role) {
  const person = group(parent,lateral,up,depth)
  const shirt = outfits[look%outfits.length]
  const skin = skinTones[look%skinTones.length]
  const hair = [0x321c1d,0x46211d,0x1f1928][look%3]
  const head = group(person,0,1.56,.027)
  const arms = []
  const seated = role === 'paddle'
  const photographer = role === 'camera'
  const walking = role === 'hiker'
  const legs = []
  const hat = look%3 ? gold : 0x219575
  oval(head,skin,0,0,0,.397,.418,.365)
  oval(head,hair,0,.105,-.082,.43,.398,.36)
  oval(head,skin,0,-.078,.346,.054,.05,.046)
  tube(head,0x591f18,[[-.103,-.137,.328],[0,-.183,.325],[.103,-.137,.328]],.018,8)
  if (look%3 === 1) {
    oval(head,hair,0,.224,-.346,.25,.255,.241)
    oval(head,shirt,0,.283,-.31,.235,.072,.243)
  }
  oval(head,hat,0,.303,0,.512,.078,.515)
  oval(head,hat,0,.362,-.01,.409,.22,.393)
  rod(head,wood,[0,.318,0],[0,.411,0],.407,.403,24)
  oval(head,gold,0,.367,.408,.083,.075,.021)
  box(person,shirt,0,.895,0,.565,.67,.413,.136)
  box(person,ink,0,.608,0,.58,.124,.419,.042)
  box(person,gold,0,.614,.216,.157,.094,.033)
  box(person,wood,0,.935,-.22,.58,.596,.313,.073)
  oval(person,look%2 ? cream : 0xf9370b,0,1.208,0,.329,.101,.274)
  for (const side of sides) {
    oval(head,skin,side*.376,0,0,.091,.108,.08)
    oval(head,ink,side*.153,.009,.341,.049,.073,.038)
    oval(head,0xffffff,side*.14,.033,.375,.016,.017,.01)
    oval(head,hair,side*.15,.137,.318,.073,.018,.029).rotation.z = -.1*side
    box(person,wood,side*.216,.959,.193,.073,.426,.064,.027)
    const footDepth = seated ? .551 : .074
    const leg = walking ? group(person,0,.605,0) : person
    const hip = walking ? 0 : .605
    rod(leg,0x16374d,[side*.147,hip,0],[side*.171,hip-.437,footDepth],.137,.115)
    box(leg,0x4c241a,side*.171,hip-.473,footDepth,.247,.237,.355,.054)
    box(leg,cream,side*.171,hip-.56,footDepth,.257,.074,.367)
    if (walking) {
      bake(leg)
      legs.push(leg)
    }
    const arm = group(person,.279*side,1.116,.007)
    rod(arm,shirt,[0,0,0],[.139*side,-.248,0],.156,.133)
    rod(arm,skin,[.139*side,-.236,0],[.23*side,-.548,.088],.1,.095)
    oval(arm,skin,.238*side,-.586,.093,.123,.137,.126)
    arms.push(arm)
    if(photographer) {
      box(head,ink,0,0,.511,.682,.32,.213,.054)
      rod(head,ink,[side*.16,0,.55],[side*.16,0,.795],.113,.162,12)
      rod(head,0x36bbcf,[side*.16,0,.794],[side*.16,0,.808],.118)
      oval(head,cream,side*.159-.031,.05,.815,.032,.023,.011)
      arm.rotation.set(-2.04,0,-.42*side)
    }
    bake(arm)
  }
  bake(person)
  bake(head)
  if(seated) {
    const paddle = group(person,0,.936,.437)
    rod(paddle,wood,[-1.48,0,0],[1.48,0,0],.045)
    for (const side of sides) oval(paddle,gold,side*1.48,0,0,.453,.16,.075)
    bake(paddle)
    return time => {
      const stroke = Math.sin(time*2.84+look)
      paddle.rotation.z = .64*stroke
      paddle.rotation.y = .21*Math.cos(time*2.84+look)
      arms.forEach((arm,index)=>{arm.rotation.x = -1.08+(index ? -.46 : .46)*stroke})
      head.rotation.z = -.124*stroke
    }
  }
  return (time,near,gaze) => {
    const rhythm = time*5+look
    head.rotation.y = gaze*.6+Math.sin(rhythm*.31)*.114
    head.rotation.x = -.082-near*.14+.042*Math.sin(rhythm*.66)
    person.scale.y = 1+.021*Math.sin(rhythm)
    if (walking) {
      const direction = Math.cos(time*.46+look)
      const stride = Math.sin(time*6.4)*Math.abs(direction)
      person.position.x = lateral+Math.sin(time*.46+look)*1.26
      person.position.y = up+.014*(person.position.x**2-lateral**2)+.066*Math.abs(stride)
      person.rotation.y = Math.atan(6*direction)*(1-near*.63)
      for (const [index,leg] of legs.entries()) {
        leg.rotation.x = sides[index]*stride*.52
        arms[index].rotation.x = -leg.rotation.x
      }
    }
    if (photographer) return
    for(const [index,arm] of arms.entries()) {
      const raised = index === look%2 || role === 'cheer'
      arm.rotation.z = sides[index]*(raised ? near*(1.91+.38*Math.sin(rhythm+index)) : .17*Math.sin(rhythm*.8))
    }
    if(role==='cheer') person.position.y = up+near*.269*Math.max(0,Math.sin(rhythm))**2
  }
}

function pennants(parent, length, up, depth, count) {
  const line = fraction => [length*(fraction-.5),up-Math.sin(fraction*Math.PI)*.43,depth]
  tube(parent,wood,[0,.25,.5,.75,1].map(line),.027)
  for(let index=0;index<count;index++) {
    const [lateral,high] = line((index+.5)/count)
    const geometry = new THREE.ConeGeometry(length/count*.52,.59,3)
    const flag = mesh(parent,geometry,outfits[index%6],lateral,high-.283,depth)
    flag.scale.z = .092
    flag.rotation.z = Math.PI+Math.cos(index)*.099
  }
}

function lookout(parent,side,look) {
  const palette = look%2 ? [0xd35b17,0xf08f17] : [0x1b8b53,0x33b354]
  const hut = group(parent)
  hut.scale.x = side
  rod(hut,wood,[1.63,-14,-.86],[1.63,11,-.86],.96,.55,9)
  for(let index=-3;index<=3;index++) box(hut,index%2 ? 0xb96521 : 0xde8a33,0,-.134,index*.604,6.3,.265,.591)
  for(const sign of sides) {
    rod(hut,wood,[1.65,-4,-.83],[sign*2.7,-.15,1.73],.2,.127)
    for (const depth of [-1.81,1.81]) {
      rod(hut,wood,[2.78*sign,-.523,depth],[2.78*sign,3.5,depth],.111)
      for(const band of [.19,.37,2.91,3.09]) rod(hut,rope,[2.78*sign,band,depth],[2.78*sign,band+.118,depth],.125)
    }
    tube(hut,rope,[[sign*2.78,1.2,1.8],[sign*1.43,.64,1.89],[0,1.2,1.8]],.051)
  }
  rod(hut,wood,[0,0,1.8],[0,1.37,1.8],.103)
  for(let index=0;index<18;index++) {
    const lateral = (index-8.5)*.395
    for(const sign of sides) {
      const shingle = box(hut,palette[index%3 ? 0 : 1],lateral,3.982,sign*1.235,.394,.163,2.91)
      shingle.rotation.x = sign*.498
    }
  }
  rod(hut,wood,[-3.74,4.72,0],[3.74,4.72,0],.131)
  pennants(hut,6.45,3.37,2.589,11)
  bake(hut)
}

function canoe(parent, shade) {
  const hull = group(parent)
  oval(hull,shade,0,.08,0,.866,.537,2.52)
  oval(hull,cream,0,.365,0,.826,.304,2.288)
  oval(hull,0x6d3823,0,.457,0,.697,.254,2.076)
  for(const side of sides) {
    tube(hull,shade,[[0,.385,-2.48],[.679*side,.492,-1.24],[.849*side,.443,0],[.679*side,.492,1.24],[0,.385,2.48]],.126)
    oval(hull,shade,0,.386,side*1.849,.491,.186,.825).rotation.x = -side*.15
    for(let index=0;index<3;index++) {
      const offset = .816+index*.186
      const ring = mesh(hull, new THREE.TorusGeometry(offset,.016,3,19),0xb6fff3,0,.034,side*2.47)
      ring.rotation.x = -Math.PI/2
      ring.scale.y = .52
    }
  }
  bake(hull)
}

function celebration(scene) {
  const random = randomSource(913)
  const pieces = 114
  const party = new THREE.InstancedMesh(new THREE.PlaneGeometry(.076,.164),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),pieces)
  party.position.set(0,height(finish)-2.82,-finish)
  party.frustumCulled = false
  scene.add(party)
  const motion = Array.from({length:pieces},(_,index)=>{
    party.setColorAt(index,new THREE.Color(outfits[index%6]))
    return {side:sides[index%2],speed:random(1.42,3.51),lift:random(3.4,6.1),delay:random(0,.58),depth:random(-1.5,1.53)}
  })
  const transform = new THREE.Object3D()
  let landingTime
  return (landed,time) => {
    if (!landed) landingTime = undefined
    else landingTime ??= time
    party.visible = landed && time-landingTime < 3.3
    if(!party.visible) return
    motion.forEach(({side,speed,lift,delay,depth},index)=>{
      const age = Math.max(0,time-landingTime-delay)
      transform.position.set(side*(4.64-speed*age)+.32*Math.cos(age*6),lift*age*(2.52-age)+.139,depth*age)
      transform.rotation.set(age*8+index,age*6,age*4)
      transform.scale.setScalar(THREE.MathUtils.smoothstep(age,0,.06)*(1-THREE.MathUtils.smoothstep(age,1.98,2.52)))
      transform.updateMatrix()
      party.setMatrixAt(index,transform.matrix)
    })
    party.instanceMatrix.needsUpdate = true
  }
}

export function makeExpedition(scene) {
  const stations = []
  const celebrate = celebration(scene)
  function station(lateral,distance,vertical) {
    const base = group(scene,lateral,height(distance)+vertical,-distance)
    const actions = []
    stations.push({base,distance,lateral,actions})
    return {base,actions}
  }
  for(const [distance,side,look] of [[26,-1,0],[63,1,2],[157,-1,4],[201,1,1]]) {
    const {base,actions} = station(side*7.71,distance,-3.16)
    lookout(base,side,look)
    actions.push(explorer(base,-side*1.86,0,1.02,look,'wave'),explorer(base,-side*.621,0,.8,look+1,'camera'))
  }
  const bridge = station(0,112,-9.4)
  for(const [index,lateral] of [-7,-5.7,-2.1,1.95,5.35,6.65].entries()) {
    const role = index===2 || index===3 ? 'hiker' : index===0 ? 'camera' : 'cheer'
    bridge.actions.push(explorer(bridge.base,lateral,.014*lateral*lateral+.12,0,index,role))
  }
  const landing = station(0,finish,-2.94)
  for(const side of sides) {
    landing.actions.push(explorer(landing.base,side*2.55,0,.45,side===1 ? 4 : 1,'cheer'),explorer(landing.base,side*3.55,0,-.83,side===1 ? 5 : 0,'wave'))
  }
  for(const [index,distance] of [35,69,102,145,186,226].entries()) {
    const side = index%2 ? -1 : 1
    const {base,actions} = station(side*1.56,distance,-16)
    canoe(base,outfits[index])
    actions.push(explorer(base,0,.117,.07,index,'paddle'))
    actions.push(time=>{
      base.position.x = side*(1.76+Math.sin(time*.64+index)*1.45)
      base.position.y = height(distance)-15.93+.078*Math.sin(time*2.76+index)
      base.rotation.set(-.098,side*(.46+.26*Math.cos(time*.64+index)),.069*Math.sin(time*2.84+index))
    })
  }
  return (ride,time) => {
    const travel = ride.distance
    celebrate(ride.status==='landed',time)
    for(const {base,distance,lateral,actions} of stations) {
      const ahead = distance-travel
      base.visible = ahead > -4 && ahead < 55
      if (!base.visible) continue
      const near = 1-THREE.MathUtils.smoothstep(ahead,9,25)
      const gaze = Math.atan2(-lateral,ahead+4)
      for(const action of actions) action(time,near,gaze)
    }
  }
}
