/** Builds and streams the canal scenery around the chase camera, including each crossing. */
import { Model, sides, random, shade, tau } from './geometry.js'
import { basilica, campanile, flowers, street } from './palazzi.js'
import { center, gates, finish, moorings } from './race.js'

const metal = 0x26373e, stone = 0xffebc8, terra = 0xd9744c

function lamp(model, height) {
  model.tube([0,0,0],[0,height,0], .073, metal, 6, .05)
  for (const base of [0, height-.13, height+.52]) {
    model.tube([0,base,0],[0,base+.15,0],.16, metal, 6, .11)
  }
  model.tube([0,height,0],[0,height+.52,0], .17, 0xffdb8b, 6, .26)
  model.tube([0,height+.52,0],[0,height+.78,0], .31, metal, 6, .04)
  for (let col = 0; col < 6; col++) {
    const angle = tau * col / 6
    const rail = scale => [Math.sin(angle)*scale, height + (scale-.17)*5.8, Math.cos(angle)*scale]
    model.tube(rail(.17),rail(.26),.02,metal,4)
  }
}

function pole(model, paint) {
  const radius = .195
  model.tube([0,-.35,0],[0,3.82,0], radius, 0xfff8d8, 16)
  for (let row = -1; row < 5; row++) {
    const stripe = (index, top) => {
      const ratio = index / 16
      const height = Math.min(3.8, (row+ratio)*.91+top)
      return [.202*Math.cos(tau*ratio),height,.202*Math.sin(tau*ratio)]
    }
    for (let col = 0; col < 16; col++) {
      model.face(paint,stripe(col,0),stripe(col,.43),stripe(col+1,.43),stripe(col+1,0))
    }
  }
  model.tube([0,3.77,0],[0,3.94,0], .236, 0xf8ae38,12)
  model.tube([0,3.94,0],[0,4.31,0], .232, paint,12,.018)
  model.oval(0,4.32,0,.076,.076,.076,0xffc54c)
  model.tube([0,0,0],[0,.26,0], .22, metal,12)
}

function gondola(model) {
  const rim = (step, side, level) => {
    const along = step / 10 - 1
    const arch = Math.pow(Math.abs(along), 4)
    return [(.82-side*.05)*side*(1-along*along)*(.7+level*.3), -.13+level*.63+arch*.72, along*4.53]
  }
  for (let step = 0; step < 20; step++) {
    for (const side of sides) {
      model.face(0x131c29, rim(step,side,0), rim(step+1,side,0), rim(step+1,side,1), rim(step,side,1))
      model.tube(rim(step,side,1),rim(step+1,side,1),.035,0xe1a64c,4)
    }
    const deck = step < 6 || step > 13 ? .98 : .51
    model.face(0x293139,rim(step,-1,deck),rim(step,1,deck),rim(step+1,1,deck),rim(step+1,-1,deck))
  }
  for (const side of sides) {
    model.box(0,.38,side*1.14,1.12,.21,.67,0xa21f31)
    model.box(0,.67,side*1.48,1.29,.59,.13,0x421e23)
    model.box(0,.74,side*1.42,1.06,.42,.18,0xe6333c)
    model.oval(0,.96,side*1.46,.59,.22,.11,0xa6232a)
    model.box(0,.99,side*1.51,1.24,.08,.17,0xe8ac44)
  }
  model.tube([-.1,.97,-3.6],[-1,.35,2],.04,0xbb6c39,6)
  model.tube([0,.83,4.19],[0,1.77,4.66], .083, 0xebded7)
  model.tube([0,1.77,4.66],[0,1.98,4.56], .15, 0xffedd2)
  for (let tooth = 0; tooth < 5; tooth++) {
    model.box(0,1.21 + tooth*.094,4.49 + tooth*.047,.096,.054,.34,0xfdf4ec)
  }
}

function laundry(model, rng, distance) {
  const point = (left, drop = 0) => [center(distance) + left, 8.32+.018*left*left-.14*left-drop, -distance-.31*left+drop*.18]
  const colors = [0xfffef2,0x167db0,0xf03535,0xfffaf2,0xffb51e,0x41b999,0xfff8d7]
  for (let left = -11; left < 11; left++) model.tube(point(left), point(left+1), .02, metal,4)
  for (let left = -9; left < 9; left += 1.27) {
    if (Math.abs(left) < 2.08 || rng() < .09) continue
    const color = colors[Math.floor(rng()*colors.length)]
    const height = .76 + .56*rng()
    for (let fold = 0; fold < 4; fold++) {
      const start = left + fold*.23
      model.face(shade(color, fold%2 ? 1 : .92), point(start), point(start,height), point(start+.23,height), point(start+.23))
    }
    for (const side of sides) {
      const start = left+.46+side*.46
      if (height < 1.1) {
        model.face(color, point(start), point(start+.28*side,.16), point(start+.19*side,.46), point(start,.37))
      }
      model.box(...point(start-side*.078),.058,.16,.04,0xa9582f)
    }
  }
}

export function archPoint(segment, radius = 0, depth = 1.62) {
  const angle = segment * Math.PI / 32
  return [(6.08 + radius) * Math.cos(angle), 1.1 + (4.23 + radius) * Math.sin(angle), depth]
}

function crossing(model, rng, index) {
  const paint = [terra,0xffe3b5,0xd68442,0xeeb181,0xe2c798,0xc05c37,0xffd58e,0xd87952][index]
  const rail = index % 2 === 1 ? metal : stone
  const elevation = left => 6.26 - Math.abs(left)*.142
  for (let segment = 0; segment < 32; segment++) {
    const inner = archPoint(segment,0,1.6), next = archPoint(segment+1,0,1.6)
    model.face(0x95654d, inner, next, archPoint(segment+1,0,-1.6), archPoint(segment,0,-1.6))
    const top = right => [right,elevation(right),1.6]
    model.face(paint, inner,top(inner[0]), top(next[0]), next)
    const block = segment === 15 || segment === 16 ? .67 : .44
    model.face(shade(stone, .83+rng()*.17), archPoint(segment), archPoint(segment,block),
      archPoint(segment+.97,block), archPoint(segment+.97))
  }
  for (const side of sides) {
    model.box(7.73*side,.29,0,3.31,1.62,3.19,stone)
    model.box(7.77*side,3.03,0,3.38,3.91,3.19,paint)
    model.box(7.77*side,1.14,0,3.58,.21,3.45,stone)
    model.box(7.77*side,.31,0,3.51,.64,3.42,0xc19270)
    model.face(paint,[side*6.08,4.95,1.6],[side*9.52,4.85,1.6],[side*6.08,elevation(6.08),1.6])
    for (const height of [0,.15,1.02]) {
      const end = elevation(9.52) + height
      model.tube([0,elevation(0)+height,1.57],[side*9.52,end,1.57],height ? .12 : .18, height ? rail : stone, 8)
    }
    for (let left = .24; left < 9.52; left += .39) {
      const top = elevation(left)
      model.tube([side*left,top+.12,1.57],[side*left,top+.92,1.57],rail === metal ? .04 : .073,rail,5)
      if (rail === metal) model.oval(side*left,top+.65,1.57,.087,.12,.087,0xb68537,5,3)
      else model.oval(side*left,top+.47,1.57,.119,.26,.119,stone,5,3)
    }
    for (const left of [3.39,7.71]) {
      model.box(side*left,elevation(left)+.55,1.55,.46,1.2,.48,stone)
      model.box(side*left,elevation(left)+1.16,1.55,.63,.13,.62,stone)
    }
    model.at(side*3.39, elevation(3.39)+1.21,1.55,0, () => lamp(model,1.31))
    model.at(side*5.91,elevation(5.91)+.69,1.84,0, () => flowers(model,rng,2.45))
    model.at(side*6.86,0,2.36,0, () => pole(model,rail === stone ? 0xf0322c : 0x157aba))
  }
}

function dock(model) {
  for (let plank = 0; plank < 20; plank++) model.box(0,.53,-3.1-plank*.34,18,.32,.33,plank%2 ? 0xb46c40 : 0xd28853)
  for (const side of sides) {
    model.at(5.9*side,0,0,0, () => pole(model, 0x22668c))
    model.tube([side*5.9,3,0],[side*5.9,5.42,0],.074,stone)
    for (let row = 0; row < 3; row++) {
      model.at(side*(5.52-row*.73),.69,-4.16,0,() => {
        model.tube([0,0,0],[0,5.1,0],.048,stone)
        const height = 4.12-row*.44
        for (let strip = 0; strip < 3; strip++) {
          model.panel(side*(strip+.5)*.56,height+.4,0,.56,.81,[0x009865,0xfff7ea,0xed3039][strip])
        }
      })
    }
    model.at(side*3.47,.89,-3.53,0, () => flowers(model,random(100),2.8))
  }
  for (let post = -7; post <= 7; post+=2) model.tube([post,-.3,-3],[post,1.15,-3],.129,0x794832,8)
  for (let col = 0; col < 34; col++) {
    for (let row = 0; row < 3; row++) model.panel((col-16.5)*.35,4.5+row*.35,0,.35,.35,(col+row)%2 ? 0xffffff : 0x202536)
  }
}

export function canal(scene, material) {
  const sections = new Map()
  const length = 12
  function build(index, distant) {
    const rng = random(index*7593 + 519)
    const model = new Model()
    const start = index*length-5, end = start+length
    const inside = at => at >= start && at < end
    for (const side of sides) {
      street(model,random(702+index*319+side),start,end,side,index+1,distant)
      const at = start + (side === 1 ? 7.6 : 6)
      if (!distant && gates.every(gate => Math.abs(gate-at)>4)) {
        model.at(center(at)+side*7.92,0,-at,0, () => pole(model, index%3 === 1 ? 0x177cb2 : 0xf4322d))
        model.at(center(at)+side*8.98,.96,-at,0, () => lamp(model,2.62))
      }
    }
    for (const [at, side] of moorings) {
      if (distant || !inside(at)) continue
      const yaw = -Math.atan((center(at+4)-center(at-4))/8)
      model.at(center(at)+side*6.6, 0, -at, yaw, () => gondola(model))
    }
    if (index%4 === 1) laundry(model, random(index*45), start+4)
    gates.forEach((at, gate) => {
      if (inside(at)) model.at(center(at),0,-at,0, () => crossing(model,rng,gate))
    })
    if (inside(finish)) model.at(center(finish),0,-finish,0, () => dock(model))
    if (index === 6) model.at(.65,-13.5,-74,-.17, () => campanile(model))
    if (index > 6 && index%7 === 4) model.at(center(start)-15,-10,-start,.25, () => campanile(model))
    if (index%8 === 5) model.at(center(start)+20,0,-start,0, () => basilica(model))
    const mesh = model.mesh(material)
    mesh.layers.enable(1)
    scene.add(mesh)
    sections.set(index, { mesh, distant })
  }

  return distance => {
    const current = Math.floor(distance/length)
    for (const [index, { mesh, distant }] of sections) {
      if (index < current-1 || index > current+11 || (distant && index <= current+4)) {
        scene.remove(mesh)
        mesh.geometry.dispose()
        sections.delete(index)
      }
    }
    for (let index = Math.max(0,current-1); index <= current+11; index++) {
      if (!sections.has(index)) build(index,index > current+4)
    }
  }
}
