/** Builds the tree corridor in depth chunks, with shared wind, bark and canopy batches. */
import * as THREE from 'three'
import { plantMaterial } from './foliage.js'
import { bake, group, randomSource, rod, tau, tube } from './model.js'
import { height } from './ride.js'
import { waterfalls } from './valley.js'

const random = randomSource(48)
const choose = list => list[Math.floor(random(0,list.length))]
const gorge = distance => THREE.MathUtils.smoothstep(distance,74,104) * (1-THREE.MathUtils.smoothstep(distance,122,148))

function plantBatch(parent, material) {
  const positions = [], colors = [], uvs = [], indices = [], bend = []
  const geometry = new THREE.BufferGeometry()
  parent.add(new THREE.Mesh(geometry, material))
  return {
    plant(kind, horizontal, vertical, distance, width, size, angle = 0, light = 1, tilt = 0) {
      const side = Math.sign(horizontal)
      if (vertical < height(distance) && kind !== 11) {
        const valley = gorge(distance)
        horizontal += side*valley*6
        vertical -= valley*3
      }
      const clearing = waterfalls.find(([depth,bank]) => bank === side && distance <= depth+3 && distance > depth-18)
      if(clearing && Math.abs(horizontal) < 16 && kind !== 11) {
        const gap = clearing[0] - distance
        if (gap < 2 && Math.abs(horizontal) > 6.5) return
        vertical -= Math.max(0,1-Math.abs(gap-7)/11) * 6
        horizontal += side*2
      }
      const offset = positions.length / 3
      const cos = Math.cos(angle), sin = Math.sin(angle)
      const flip = random() < .5
      const sun = .64 + .34 * Math.cos(distance*.36 + horizontal*.45)
      for (const [across, up] of [[0,0],[1,0],[1,1],[0,1]]) {
        const lateral = width * (across - .5)
        const rise = size * (up - .5)
        positions.push(horizontal + lateral*cos + rise*sin, vertical + rise*cos - lateral*sin, -distance + rise * tilt)
        const shade = light * (.52 + up*.65) * (.65+sun*.55)
        colors.push(shade*(.72+.35*sun),shade,shade*(1.3-sun*.3))
        bend.push(kind === 11 ? (1-up)*.22 : up*Math.min(.19,size*.037))
        uvs.push((kind%4 + (flip ? 1-across : across))*.25,(3-Math.floor(kind/4)+up)*.25)
      }
      indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
    },
    build() {
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
      geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
      geometry.setAttribute('bend',new THREE.Float32BufferAttribute(bend,1))
      geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2))
      geometry.setIndex(indices)
    },
  }
}

function giantTree(batch, plant, side, distance, lateral, top, radius) {
  const axis = side*lateral
  const level = height(distance)
  const trunk = [axis,level,-distance]
  const crown = [axis + random(-1.7,1.7), level+top, -distance+random(-.9,.9)]
  rod(batch,0x503422,[axis+side*2,level-19,-distance-1],trunk,radius*1.68,radius,10)
  rod(batch,0x654026,trunk,crown,radius,radius*.64,10)
  for (let index=0; index<8; index++) {
    const angle = tau * index / 8
    const offset = Math.cos(angle)*radius
    const depth = Math.sin(angle)*radius
    tube(batch,choose([0x472e23,0x614125,0x32251b,0x4e5f1e]),[
      [axis+side*1.34+offset*1.52,level-13,-distance-.68+depth*1.52],
      [axis+offset,level,-distance+depth],
      [crown[0]+offset*.62,crown[1],crown[2]+depth*.62],
    ],random(.04,.22)*radius,8,5)
  }
  for (let index=0; index<5; index++) {
    const branchHeight = level + top - 1.7*index
    const length = (index%2 ? -side : side) * random(3,6)
    const end = axis + length
    const depth = distance + random(-2.6,2.6)
    const joint = [axis+length*.48,branchHeight-.95,-depth]
    rod(batch,0x53311c,[axis,branchHeight-2,-distance],joint,radius*.57,radius*.34,7)
    rod(batch,0x593b1f,joint,[end,branchHeight,-depth],radius*.35,.11,7)
    plant(choose([0,1,2]),end,branchHeight+1,depth,random(5,9),random(3,5))
    plant(choose([4,5,7]),joint[0],joint[1]+.73,depth-.4,3.2,2.6)
    if (index%2) {
      const drop = random(3,7)
      const point = side*Math.max(3.8,side*end)
      plant(11, point,branchHeight-drop*.46,depth-.15,4,drop)
      tube(batch,0x344820,[[point,branchHeight+.4,-depth],[point-side*.15,branchHeight-drop*.56,-depth+.12],[point+side*1.1,branchHeight-drop,-depth+1],[axis,branchHeight-1.7,-distance+1]],.052,15)
    }
  }
  plant(1,crown[0],crown[1]+.3,distance,14,7)
  for (let index=0; index<13; index++) {
    const vertical = level + random(-8,top)
    const size = random(1.2,3)
    const center = axis - side*radius*.74
    plant(choose([4,5,6,7,8,15]),center,vertical,distance-radius-index*.004,size,size,-side*random(.25,1.1))
    plant(11,center,vertical-1.64,distance-radius+.09,1.9,3.5)
  }
}

function bank(batch, plant, side, distance) {
  const level = height(distance)
  const opening = Math.sin(distance*.078+side)*.5+.5
  const inner = 6 + opening*3
  for (let index=0;index<28;index++) {
    const offset = random(0,27)
    const depth = distance+random(-5,5)
    const axis = side*(inner+offset)
    const vertical = level-10 + offset*.54 + random(-4,3)
    const size = random(6,14)
    plant(choose([0,0,1,2,3]),axis,vertical,depth,size,size*random(.55,.95),0,random(.8,1.2))
    if (index%3 === 0) plant(7,axis,vertical+size*.35,depth-.8,7,5)
  }
  for(let index=0; index<7; index++) {
    const axis = side*random(5.2,12)
    const depth = distance+random(-4.2,4.2)
    const size = random(4,8)
    const vertical = level + random(-13,-8)
    plant(choose([0,1,2]),axis,vertical,depth,size,size*.88)
    plant(7,axis,vertical+3,depth-.5,size,size*.8)
  }
  for(let index=0;index<4;index++) {
    const axis = side * random(12,25)
    const base = level + random(-5,8)
    const depth = distance + random(-3,3)
    rod(batch,0x444027,[axis,level-15,-depth],[axis+side,base,-depth],.66,.29,7)
    plant(choose([0,1,2]),axis+side,base,depth,random(8,13),random(4,9))
  }
}

function foreground(plant, side, distance) {
  const axis = side*random(6.2,8.1)
  const vertical = height(distance) - random(4.5,7.6)
  plant(2,axis,vertical-1.82,distance+.86,8,5.8)
  for(let index=0;index<9;index++) {
    const angle = random(-1.55,1.55)
    const size = random(2.7,5.4)
    plant(choose([12,13,13,14]),axis+Math.sin(angle)*size*.45,vertical+Math.cos(angle)*size*.45,distance+random(-.7,.7),size,size,angle,random(.71,1.17),random(-.4,.4))
  }
  plant(choose([8,8,9,15]),axis-side*.94,vertical+.73,distance-1,3.9,4,-side*.52)
}

function bridge(parent, plant) {
  const distance = 112
  const base = height(distance)-9.4
  const sag = lateral => base+.014*lateral*lateral
  for(let lateral=-13; lateral<=13; lateral+=.58) {
    const plank = rod(parent,lateral%2>1 ? 0x814021 : 0xa96427,[lateral,sag(lateral),-distance-1.15],[lateral,sag(lateral),-distance+1.15],.34,.34,4)
    plank.scale.z = .39
  }
  for(const side of [-1,1]) {
    const depth = -distance+side
    for (const rise of [0,1.43]) {
      const points = []
      for(let lateral=-15; lateral<=15; lateral+=3) points.push([lateral,sag(lateral)+rise,depth])
      tube(parent,0x542b13,points,.073,29)
    }
    for(let lateral=-14; lateral<=14; lateral+=1.4) {
      rod(parent,0xb38244,[lateral,sag(lateral),depth],[lateral,sag(lateral)+1.45,depth],.044)
    }
    for(let step=0;step<6;step++) {
      plant(step%3,side*(13+step*.92),base+2.1,distance+step*.54,8,8)
      plant(11,side*(12+step*.92),base-1.6,distance-1+step*.54,5,5)
    }
  }
}

function canopyArch(parent,plant,distance) {
  const level = height(distance)
  for(const side of [-1,1]) {
    const depth = -distance+side*2
    tube(parent,0x422f22,[[side*12,level-16,depth],[side*9,level+1,depth],[side*5,level+5,depth+1],[side*2,level+8,depth-1]],1,14,9)
    for(let index=0;index<7;index++) {
      const axis = (index+1)*1.43*side
      const vertical = level+7.9-index*.46
      plant(index%3,axis,vertical,distance+index*.24,8.4,6.2)
      plant(index%2 ? 4 : 15,axis,vertical-.45,distance-3.6+index*.36,3.2,3.7)
      plant(11,axis,vertical-2.6,distance-3.1+index*.36,2.9,3+index*.79)
    }
    tube(parent,0x273719,[[side*6,level+5,depth],[side*4,level+1.8,depth+1],[side*5,level-.8,depth+1.92],[side*7,level+5,depth+2]],.071,23)
  }
}

export function makeForest(scene, clock) {
  const material = plantMaterial(clock)
  const chunks = []
  for (let index=-1; index<16; index++) {
    const start = index*20
    const chunk = group(scene)
    const bark = group(chunk)
    const {plant, build} = plantBatch(chunk,material)
    for(const side of [-1,1]) {
      for(let step=0;step<2;step++) {
        const distance = start+step*10
        bank(bark,plant,side,distance)
        foreground(plant,side,distance+random(-2,2))
      }
      const depth = start + (side === -1 ? 4 : 10) + random(-1.5,1.5)
      const gap = side === 1 ? [1,2,6,9,10] : [3,4,7,8,10]
      if (!gap.includes(index)) giantTree(bark,plant,side,depth,random(8,12),random(7,12),random(1.1,2.1))
      if(index%2 === 0) giantTree(bark,plant,side,depth+9,random(16,23),random(11,19),random(1.1,1.8))
    }
    for(const [distance,side] of waterfalls) {
      if(distance < start || distance >= start+20) continue
      for(let step=0;step<12;step++) {
        const axis = side*(7+step*1.9)
        const high = height(distance) + (step<5 ? 4.1 : 8.2)
        plant(step%3,axis,high+1.7,distance+4,6,4.9)
        plant(7,axis,high+2.4,distance+3.6,5,4)
        if(step < 5) continue
        plant(11,axis,high-2.3,distance-1,4,9)
      }
      for(let step=0;step<10;step++) {
        const axis = side*(6.9+Math.sin(step*8)*.42)
        const high = height(distance) + 4.48 - step*2.12
        plant(step%3,axis,high,distance-2-step*.08,3.7,3.9)
        plant(11,axis,high-1.8,distance-2.3-step*.08,2.7,5.2)
        plant(7,axis,high+1.4,distance-2.4-step*.08,2.6,2.4)
      }
    }
    if (start === 100) bridge(bark,plant)
    if (start === 40 || start === 140 || start === 180) canopyArch(bark,plant,start+9)
    bake(bark)
    build()
    chunks.push({chunk,start})
  }
  return distance => {
    for (const {chunk,start} of chunks) chunk.visible = start > distance-39 && start < distance+94
  }
}
