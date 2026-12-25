/** locals animates pedestrians, gondoliers and cats in the canal's detailed blocks. */
import * as THREE from 'three'
import { Model, random, sides, tau } from './geometry.js'
import { blockLength, blockStart } from './canal.js'
import { center, finish, gates, halfWidth, moorings } from './race.js'

const linen = 0xfff1d4, ink = 0x22203b, scarlet = 0xe82a32, straw = 0xffc158
const costumes = [
  { top:linen, bottom:0x203659, skin:0xe8925c, hair:0x45212a, boater:true, sailor:true },
  { top:0xfd363c, bottom:0xc42235, skin:0xffba80, hair:0x4c2016, dress:true, boater:true },
  { top:0x028baf, bottom:0xefe1b8, skin:0xaf593b, hair:0x241826, wave:true },
  { top:0xffb521, bottom:0x0f7679, skin:0xef996c, hair:0x7b2a1b, dress:true, walk:true },
  { top:linen, bottom:0x2257a2, skin:0xf5ac79, hair:0x542c1d, walk:true, boater:true },
  { top:0x117c79, bottom:0x068588, skin:0xbd6540, hair:0x291523, dress:true, wave:true },
  { top:0xf3753c, bottom:0x20345b, skin:0xffbe92, hair:0x824025, walk:true },
  { top:0xffcf34, bottom:0x354677, skin:0xf6955c, hair:0x412439, boater:true },
]

function citizen(outfit, material) {
  const model = new Model(), joints = []
  const { top, bottom, skin, hair, boater, sailor, dress, walk, wave } = outfit
  function bind(joint) {
    while (joints.length < model.positions.length/3) joints.push(joint)
  }
  for (const side of sides) {
    const left = side*.128
    model.oval(left,.075,.058,.103,.076,.178,ink,8,4,.77)
    model.loft(left,0,0,[[.12,.063,.078],[.42,.082,.092,.025],[.74,.112,.119],[.89,.1,.125]],dress ? skin : bottom,7)
    bind(walk ? side : 0)
  }
  if (dress) model.loft(0,0,0,[[.44,.325,.297],[.51,.337,.302],[.77,.25,.214],[.98,.17,.14]],bottom,12)
  model.loft(0,0,0,[[.8,.231,.172],[.92,.23,.17],[1.12,.235,.188],[1.267,.268,.158],[1.34,.19,.145],[1.37,.08,.08]],top,10)
  if (sailor) {
    for (let row=0;row<4;row++) {
      const rise = .91+row*.101
      model.loft(0,rise,0,[[0,.249,.198],[.049,.25,.198]],ink,10)
    }
  }
  model.oval(0,.882,0,.247,.054,.187,sailor || boater ? scarlet : ink,10,4,.62)
  model.oval(0,1.36,0,.107,.145,.108,skin)
  model.loft(0,1.32,.009,[[.03,.082,.096,.032],[.09,.168,.166,.032],[.21,.202,.206],[.33,.187,.19],[.4,.112,.141]],skin,12)
  model.oval(0,1.662,-.045,.219,.169,.207,hair,10,6)
  model.oval(0,1.543,-.124,.196,.168,.116,hair,10,5)
  model.oval(-.079,1.646,.132,.137,.069,.064,hair)
  if (dress) {
    for (const side of sides) model.oval(.168*side,1.488,-.074,.083,.187,.114,hair)
    if (!boater) model.oval(.015,1.797,-.137,.133,.126,.112,hair)
  }
  for (const side of sides) {
    model.oval(.19*side,1.49,.018,.043,.057,.042,skin,6,4)
    model.oval(.078*side,1.534,.2,.023,.033,.019,ink,6,4)
  }
  model.oval(0,1.466,.212,.033,.033,.032,skin,6,4)
  model.oval(0,1.416,.188,.046,.011,.013,0x843422,6,4)
  if (boater) {
    const brim = dress ? .414 : .327
    model.oval(0,1.699,0,brim,.037,brim*.946,straw,14,4)
    model.loft(0,1.69,0,[[0,.221,.227],[.157,.203,.21],[.181,.164,.181],[.182,0,0]],straw,12)
    model.loft(0,1.718,0,[[0,.226,.233],[.06,.219,.225]],scarlet,12)
  }
  bind(0)
  for (const side of sides) {
    const raised = wave && side > 0
    const hand = raised ? [.518,1.707,.138] : [side*.32,.816,sailor ? .236 : .079]
    const elbow = raised ? [.43,1.428,.083] : [side*.32,.977,.029]
    const shoulder = [side*.231,1.229,0]
    model.oval(...shoulder,.103,.107,.108,top,8,4)
    model.tube(shoulder,elbow,.093,top,8,.07)
    model.oval(...elbow,.071,.072,.07,skin,6,4)
    model.tube(elbow,hand,.067,skin,7,.048)
    model.oval(...hand,.062,.082,.068,skin,7,4)
    bind(raised ? 3 : walk ? side*2 : 0)
  }
  const mesh = model.mesh(material)
  mesh.geometry.setAttribute('joint',new THREE.Float32BufferAttribute(joints,1))
  return mesh
}

function groundShadow() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 48
  const brush = canvas.getContext('2d')
  const falloff = brush.createRadialGradient(24,24,0,24,24,24)
  falloff.addColorStop(0,'#301428a3')
  falloff.addColorStop(1,'#15073300')
  brush.fillStyle = falloff
  brush.fillRect(0,0,48,48)
  const mat = new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false})
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.22,.84),mat)
  shadow.rotation.x = -Math.PI/2
  shadow.position.y = .013
  return shadow
}

function cat(material) {
  const model = new Model(), ginger = 0xf08227
  model.oval(0,.233,-.071,.184,.205,.202,ginger,10,6)
  model.loft(0,0,0,[[.08,.166,.14],[.261,.154,.169],[.401,.125,.128],[.49,.104,.104]],ginger,10)
  model.oval(0,.36,.101,.107,.131,.066,linen)
  model.oval(0,.537,.053,.175,.15,.162,ginger,10,6)
  for (const side of sides) {
    model.oval(side*.076,.134,.096,.049,.117,.066,ginger)
    model.oval(side*.078,.052,.134,.056,.049,.084,linen)
    model.loft(side*.098,.594,.045,[[0,.086,.062],[.168,.003,.001,0,.04*side]],ginger,5)
    model.oval(side*.07,.544,.196,.022,.028,.014,ink,5,3)
    model.oval(side*.036,.486,.206,.052,.039,.038,linen,6,4)
  }
  model.oval(0,.505,.249,.021,.016,.014,ink,6,4)
  const tail = new Model()
  tail.surface(ginger,7,10,(around,rise) => [rise*.474,.022+.19*rise**3+Math.cos(around*tau)*.044,
    -.138*Math.sin(rise*Math.PI)+Math.sin(around*tau)*.044],true)
  tail.oval(.474,.212,0,.045,.055,.047,linen)
  const pet = model.mesh(material)
  const tip = tail.mesh(material)
  tip.position.set(0,.069,-.146)
  pet.add(tip)
  return pet
}

function paddle(material) {
  const model = new Model()
  model.tube([0,0,0],[0,1.57,0],.048,0xbf6e2e,8,.039)
  model.loft(0,1.56,0,[[0,.04,.027],[.149,.118,.037],[.611,.122,.035],[.79,.076,.021],[.86,.01,.008]],0xefab52,8)
  return model.mesh(material)
}

export function locals(scene, material, paint) {
  const people = costumes.map(costume => citizen(costume,material))
  const pet = cat(paint), oar = paddle(paint)
  const shadow = groundShadow()
  const rng = random(1281)
  const cast = []
  function place(style, at, height, scale, update) {
    const person = people[style].clone()
    person.scale.setScalar(scale)
    person.position.y = height
    if (!costumes[style].sailor) person.add(shadow.clone())
    cast.push({ person, at, update })
    return person
  }

  function pedestrian(index, side, offset, style, heading, scale) {
    const start = blockStart(index)
    const slope = (center(start+blockLength)-center(start))/blockLength
    const phase = rng()*tau
    const walk = costumes[style].walk
    const shift = walk ? 1.43 : 0
    place(style,start+offset,.954,scale,(person,time) => {
      const swing = .84*time+phase
      const along = offset+shift*Math.sin(swing)
      const turn = walk ? Math.tanh(4*Math.cos(swing))*1.56 : heading+.087*Math.sin(time*1.1+phase)
      const bank = center(start)+slope*along+side*(halfWidth+(walk ? .68 : .42))
      person.position.x = bank
      person.position.z = -start-along
      person.rotation.y = -side*(Math.PI/2+turn)-Math.atan(slope)
    })
  }

  for (let index=0;index*blockLength<finish;index++) {
    const start = blockStart(index)
    const at = start+blockLength/2
    if (gates.some(gate=>Math.abs(gate-at)<5)) continue
    for (const side of sides) {
      const offset = side < 0 ? 3.65 : 4.15
      if ((index+(side+1)/2)%3 === 0) {
        pedestrian(index,side,offset,1,.44*side,.982)
        pedestrian(index,side,offset+1.06,2,-.52*side,1.03)
      } else pedestrian(index,side,offset,[3,4,6][Math.floor(rng()*3)],0,.94+rng()*.12)
      if (side > 0 || index%2) pedestrian(index,side,side < 0 ? 8.6 : 10.28,index%2 ? 5 : 7,-.28,.88+rng()*.13)
    }
    const side = index%2 ? 1 : -1
    const kitty = pet.clone()
    const edge = at + (side === -1 ? 1.76 : 2.82)
    const bank = center(start)+(center(start+blockLength)-center(start))*(edge-start)/blockLength
    kitty.position.set(bank+side*(halfWidth+.12),.955,-edge)
    kitty.rotation.y = -side*.92
    kitty.scale.setScalar(1.1)
    kitty.add(shadow.clone())
    cast.push({person:kitty,at:edge,update(animal,time) {
      animal.children[0].rotation.y = side < 0 ? .81+.55*Math.sin(time*2.3) : 2.56+.45*Math.sin(time*2.2)
    }})
  }
  for (const [index, at] of gates.entries()) {
    for (const [offset,style] of [[-5.2,1],[-4.32,2],[-1.46,5],[1.53,7],[4.42,1]]) {
      const phase = rng()*tau
      place(style,at,0,.96+rng()*.115,(person,time) => {
        const left = offset + Math.sin(time*.83+phase)*.18
        person.position.set(center(at)+left,6.29-Math.abs(left)*.142,-at+1.128)
        person.rotation.y = Math.sin(phase+time)*.29+index*.041
      })
    }
  }
  for (const [at,side] of moorings) {
    const yaw = -Math.atan((center(at+4)-center(at-4))/8)
    const pole = oar.clone()
    pole.position.set(-side*.32,.82,.236)
    const sailor = place(0,at,.596,1.026,(person,time) => {
      person.position.x = center(at)+side*6.6-2.666*Math.sin(yaw)
      person.position.z = -at-2.666*Math.cos(yaw)
      person.rotation.y = yaw-side*.64+.13*Math.sin(time+at)
      person.rotation.z = .042*Math.sin(time*1.7+at)
      pole.rotation.set(2.22+.14*Math.sin(time*1.74+at),-side*.34,side*.13)
    })
    sailor.add(pole)
  }
  for (const side of sides) {
    for (const index of [0,1,2]) {
      place([2,1,5][index],finish,.69,1,(person,time) => {
        person.position.set(center(finish)+side*(2+index*.97),.69,-finish-4.15)
        person.rotation.y = .18*Math.sin(time)
      })
    }
  }
  return (distance,time,detailEnd) => {
    for (const { person, at, update } of cast) {
      if (at < distance-9 || at >= detailEnd) {
        if (person.parent) scene.remove(person)
        continue
      }
      if (!person.parent) scene.add(person)
      update(person,time)
    }
  }
}
