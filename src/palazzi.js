/** Procedural Venetian street fronts, gardens and distant landmarks for the scenery builder. */
import { shade, sides, tau } from './geometry.js'
import { center, halfWidth } from './race.js'

const stucco = [0xffb17d, 0xf6ce79, 0xeb8161, 0xf9e6bb, 0xe99a87, 0xf5b54d, 0xffdda4, 0xd96e51, 0xffefd0]
const shutter = [0x236b65, 0x326b60, 0x355972, 0x296f68, 0x537651, 0x8c3931]
const stone = 0xffedd0, iron = 0x263943

export function flowers(model, rng, width) {
  model.box(0, 0, 0, width, .18, .25, 0xad5030)
  model.box(0, .075, 0, width + .045, .06, .3, 0xe8814d)
  const petal = rng() < .6 ? 0xff2843 : 0xff5a9e
  for (let index = 0; index < width * 9; index++) {
    const left = (rng() - .5) * width
    const top = rng() * .19 + .1
    model.oval(left, top - .065, .04, .19, .13, .17, rng() > .5 ? 0x378146 : 0x6da13b, 4, 2)
    model.oval(left, top + .046, .15, .087, .09, .097, index % 4 ? petal : 0xffb0ac, 4, 2)
  }
}

function balcony(model, rng, width) {
  model.loft(0,0,.36,[[-.33,width*.42,.323],[-.201,width*.5+.035,.477],[-.167,width*.5+.136,.56],
    [-.069,width*.5+.136,.56],[-.045,width*.5+.084,.50],[-.045,0,0]],stone,14,.57)
  for (const side of sides) {
    model.oval(side * width * .36, -.353, .181, .117, .22, .203, 0xffd1a2,8,4,.52)
    model.box(side * width / 2, .77, .4, .061, .062, .8, iron)
    model.box(side * width / 2, .36, .78, .07, .85, .07, iron)
  }
  for (let left = .14; left < width; left += .157) {
    const across = left - width * .5
    model.surface(iron,1,4,(edge,rise) => [across+edge*.035,rise*.78,.769+.143*Math.sin(Math.PI*rise)])
    model.oval(across, .4, .918, .042, .069, .032, 0xc1864e,4,2)
  }
  for (const height of [.07, .65, .77]) model.box(0, height, .78, width, .05, .06, iron)
  if (rng() > .18) model.at(0, .52, .982, 0, () => flowers(model, rng, width * .75))
}

function arcade(model, width, height, frame, interior) {
  const radius = width / 2, top = height - radius
  model.panel(0, top / 2, .035, width, top, interior)
  for (const side of sides) {
    model.box(radius * side, top / 2, .081, .14, top, .16, frame)
    model.box(radius * side, top, .1, .22, .13, .22, frame)
  }
  for (let segment = 0; segment < 12; segment++) {
    const point = (index, scale, depth) => [Math.cos(index * tau / 24) * scale, top + Math.sin(index * tau / 24) * scale, depth]
    model.face(interior, [0, top, .035], point(segment, radius, .035), point(segment + 1, radius, .035))
    model.face(frame, point(segment, radius - .06, .13), point(segment, radius + .09, .13),
      point(segment + 1, radius + .09, .13), point(segment + 1, radius - .06, .13))
  }
  model.box(0, height, .13, .2, .23, .15, stone)
}

function windowBay(model, rng, shutters, arch, hasBalcony) {
  const height = hasBalcony ? 2.33 : 1.91
  const glass = rng() > .6 ? 0x396174 : 0x273f46
  if (arch) arcade(model, 1.04, height, stone, glass)
  else {
    model.panel(0, height / 2, .018, 1.24, height + .15, stone)
    model.panel(0, height / 2, .032, 1.03, height, 0x2c3332)
    model.panel(0, height / 2 - .085, .047, .87, height - .25, glass)
    model.box(0, height + .075, .072, 1.36, .122, .24, stone)
  }
  model.panel(0, height / 2, .062, .046, height, 0xa69b7f)
  model.panel(0, height * .66, .065, .95, .046, 0xbcb196)
  model.box(0, 0, .11, 1.34, .12, .29, stone)
  if (!arch) {
    const closed = rng() < .16
    for (const side of sides) {
      const left = side * (closed ? .27 : .83)
      model.box(left, height / 2, .096, .5, height, .093, shutters)
      model.panel(left, height / 2, .147, .393, height - .17, shade(shutters, .67))
      for (let row = 0; row < 9; row++) {
        model.panel(left, .17 + row * (height - .34) / 8, .151, .38, .072, shade(shutters, 1.05))
      }
    }
  }
  if (hasBalcony) balcony(model, rng, 1.86)
  else if (rng() < .25) model.at(0, .16, .24, 0, () => flowers(model, rng, 1.05))
}

function awning(model, width, paint) {
  const count = Math.ceil(width / .33)
  const step = width / count
  for (let col = 0; col < count; col++) {
    const left = col * step - width / 2
    const tint = col % 2 ? 0xfff5d4 : paint
    model.surface(tint,1,5,(across,drop) => [left+across*step,-.52*drop*drop,1.26*Math.sin(drop*1.57)])
    model.surface(tint,5,1,(across,drop) => [left+across*step,-.52-(.13+.121*Math.sin(across*Math.PI))*drop,1.26])
  }
  for (const side of sides) {
    const left = side * width / 2
    model.surface(paint,5,1,(drop,rise) => [left,-.52*(1-rise+drop*drop*rise),1.26*Math.sin(drop*1.57)])
    model.tube([left,-1.35,.04],[left,-.55,1.25], .026, iron, 4)
  }
}

function facade(model, rng, width, index, side, distant) {
  const paint = stucco[(index * 7 + (side === 1 ? 1 : 2)) % stucco.length]
  const floors = side < 0 && index >= 3 && index <= 8 ? 2 : index <= 2 ? 3 : 2 + Math.floor(rng() * 3)
  const height = 3.8 + floors * 3.24
  const bays = Math.max(3, Math.floor(width / 2.56))
  const step = width / bays
  const shutters = shutter[Math.floor(rng() * shutter.length)]
  const palace = index % 4 === (side === 1 ? 3 : 2)
  model.box(0, height / 2, -4, width, height, 8, paint)
  model.box(0, .28, .04, width, .6, .14, 0xc59576)
  if (distant) {
    for (let bay = 0; bay < bays; bay++) {
      const left = (bay - (bays - 1) / 2) * step
      model.panel(left, 1.47, .06, step * .7, 2.94, 0x442e28)
      for (let floor = 0; floor < floors; floor++) {
        const top = 5.27 + floor * 3.24
        model.panel(left, top, .06, 1.19, 2, 0x233c42)
        if (!palace) for (const sign of sides) model.panel(left+sign*.84,top,.07,.47,2,shutters)
        model.panel(left, top-.99,.09,1.41,.13,stone)
      }
    }
    model.box(0, height + .4, -3, width+.3, .63, 7, 0xb25131)
    model.box(0, height, 0, width+.1, .28, .44, stone)
    model.box(0, 3.67, 0, width, .21, .35, stone)
    if (index % 3 !== 2) model.at(-step*.45,3.35,0,0,() => awning(model,step*(bays-1),side < 0 ? 0xeb3f31 : 0x109888))
    return
  }
  for (const sign of sides) {
    for (let row = 0; row < 10; row++) {
      const length = row % 2 ? .52 : .31
      model.box(sign * (width - length) / 2, .19 + row * .36, .02, length, .343, .13, 0xffddad)
    }
  }
  for (let brick = 0; brick < 55; brick++) {
    model.panel((rng()-.5)*(width-.5), .5+Math.floor(rng()*height*5)*.172, .009, .14+rng()*.26, .12, shade(paint,.83+rng()*.26))
  }
  for (let bay = 0; bay < bays; bay++) {
    const left = (bay - (bays - 1) / 2) * step
    model.at(left, 0, 0, 0, () => {
      const door = bay === 1 || palace
      arcade(model, step * .69, 3.08, stone, door ? 0x462f29 : 0x243e40)
      model.panel(0, 1.24, .048, step * .64, 2.27, door ? 0x764333 : 0x355767)
      for (let bar = -2; bar <= 2; bar++) {
        model.panel(bar * step * .118, 1.24, .068, .061, 2.29, door ? 0x4d2c23 : iron)
      }
      model.panel(0, 2.33, .077, step * .66, .115, 0x392a23)
      model.panel(0, .8, .079, step * .66, .08, 0x392a23)
      if (door) model.oval(.18, 1.14, .1, .062,.062,.04,0xf6b543, 5, 3)
    })
    for (let floor = 0; floor < floors; floor++) {
      const hasBalcony = (palace && !floor) || (bay + index + floor * 2) % 4 === 1
      model.at(left, (hasBalcony ? 3.99 : 4.35) + floor * 3.24, 0, 0,
        () => windowBay(model, rng, shutters, palace, hasBalcony))
    }
  }
  if (index % 3 !== 2) {
    const tint = side < 0 ? 0xeb3f31 : 0x109888
    model.at(-step * .45, 3.35, 0, 0, () => awning(model, step * (bays - 1), tint))
  }
  for (const top of [3.67, height - .26, height]) {
    model.box(0, top, .057, width + .09, .16, .34, stone)
  }
  for (let left = -width / 2; left < width / 2; left += .39) {
    model.box(left, height - .16, .17, .14, .21, .34, 0xcba17e)
  }
  model.box(0, height + .17, -3, width + .48, .22, 7.05, 0xa4482b)
  const roof = (left, depth) => [left, height + .27 + depth * .37, .55-depth]
  const bound = width/2 + .25
  model.face(0xd96139, roof(-bound,0), roof(bound,0), roof(bound,4), roof(-bound,4))
  for (let left = -bound; left < bound; left += .21) {
    model.tube(roof(left,0), roof(left,4), .069, rng() < .5 ? 0xf28a46 : 0xb95332, 5)
  }
  model.box(-width * .32, height + 1.18, -1.6, .69, 1.75, .7, paint)
  model.box(-width * .32, height + 2.11, -1.6, .94, .2, .94, 0xb75334)
}

function garden(model, rng) {
  model.loft(0,0,0,[[0,.25,.25],[.07,.283,.283],[.126,.266,.266],[.36,.374,.374],[.468,.392,.392],
    [.62,.324,.324],[.653,.392,.392],[.734,.383,.383],[.739,.305,.305]],0xdf6831,14)
  model.oval(0,.7,0,.35,.049,.35,0x562b18,12,4)
  model.loft(0,0,0,[[.72,.092,.078],[1.12,.069,.066,.029,-.032],[1.46,.062,.065,-.047,.049],
    [1.882,.041,.034,0,.069]],0x763a23,7)
  const crown = 2.19+rng()*.54
  for (let branch = 0; branch < 12; branch++) {
    const angle = branch*2.4, offset = Math.sqrt(rng())*.567
    const left = offset*Math.cos(angle), deep = offset*Math.sin(angle)
    const top = crown+(.5-offset)*1.22+rng()*.22
    const green = branch%3 ? 0x4a9627 : 0x71b52e
    if (branch%3===0) model.tube([0,1.31,0],[left,top,deep],.044,0x703527,5,.022)
    model.oval(left,top,deep,.449,.444,.462,shade(green,rng()*.36+.67),8,5)
    for (let sprig = 0; sprig < 14; sprig++) {
      const azimuth = sprig*2.4, tilt = (rng()-.5)*2.54
      const base = [left+Math.cos(azimuth)*.36*Math.cos(tilt),top+Math.sin(tilt)*.366,deep+Math.sin(azimuth)*.36*Math.cos(tilt)]
      const tip = [base[0]+.226*Math.cos(azimuth),base[1]+.24*Math.sin(tilt+.27),base[2]+.226*Math.sin(azimuth)]
      const tint = shade(green,.978+rng()*.47)
      for (const side of sides) {
        const mid = [(base[0]+tip[0])*.5+Math.sin(azimuth)*side*.088,(base[1]+tip[1])*.5-.063,
          (base[2]+tip[2])*.5-Math.cos(azimuth)*side*.088]
        model.face([shade(tint,.8),tint,shade(tint,1.09)],base,mid,tip)
      }
    }
    if (branch%2 === 0) model.oval(left*1.61,top-.24,deep+.298,.119,.123,.112,0xff9519,9,6)
  }
}

export function street(model, rng, start, end, side, index, distant) {
  const middle = (start+end)/2
  const stride = end - start, change = center(end)-center(start)
  const yaw = -side * Math.PI / 2 - Math.atan2(change, stride)
  const length = Math.hypot(change, stride)
  const edge = halfWidth * side + (center(start)+center(end))/2
  model.at(edge, 0, -middle, yaw, () => {
    model.box(0, .18, -2.47, length+.14, 1.28, 4.9, 0x8f6f59)
    const stones = Math.ceil(length/.94)
    for (let row = 0; row < 3; row++) {
      for (let block = 0; block < stones; block++) {
        const left = (block - (stones-1) / 2) * length/stones
        const stone = shade(0xc59474, .86+rng()*.24)
        if (!distant) model.box(left, row * .284 + .09, .013, length/stones-.018, .27, .16, stone)
      }
    }
    model.box(0, .86, -.94, length+.08, .18, 2.22, 0xffe8c6)
    model.at(0, .94, -1.3-rng()*.62, 0, () => facade(model, rng, length+.06, index, side, distant))
    if (!distant && (index+side)%3 !== 2) model.at(4.91,.96,-.65,0,() => garden(model,rng))
  })
}

export function campanile(model) {
  model.box(0, 12, 0, 5.8, 24, 5.8, 0xe17a47)
  for (let wall = 0; wall < 4; wall++) {
    model.at(0, 0, 0, wall * tau / 4, () => {
      for (let col = -2; col <= 2; col++) {
        model.panel(col, 12, 2.92, .69, 22.75, 0xc5623d)
        model.box(col, 26, 2.27, .23, 3.9, .24, stone)
      }
      for (const side of sides) model.box(side * 2.66, 26, 2.66, .47, 4, .47, stone)
      model.oval(0, 29.45, 2.52, .87, .87, .09, 0x8e6036)
      model.oval(0, 29.45, 2.56, .73, .73, .1, 0xffcf74)
    })
  }
  model.box(0, 26, 0, 4.12, 4.18, 4.12, 0x392f2f)
  model.box(0, 29.42, 0, 5.02, 3.02, 5.02, stone)
  for (const height of [23.48,24,27.9,28.29,30.92]) model.box(0, height, 0, 6.31, .33, 6.31, stone)
  model.at(0, 31.1, 0, tau/8, () => model.tube([0,0,0], [0,8.8,0], 4.1, 0x3a977e, 4, .09))
  model.tube([0,39.8,0],[0,41.6,0], .1, 0xe09c36)
  model.oval(0,40.55,0,.31,.31,.31,0xffb72e)
}

export function basilica(model) {
  model.tube([0,0,0],[0,13,0], 9, stone, 16)
  model.oval(0,13,0,8.7,9.9,8.7,0x87c3b4,32,20)
  for (let rib = 0; rib < 16; rib++) {
    model.at(0, 13, 0, rib*tau/16, () => {
      const point = step => [0, 10*Math.sin(step*tau/40), 8.8*Math.cos(step*tau/40)]
      for (let step = 0; step < 10; step++) model.tube(point(step), point(step+1), .092, stone, 4)
      model.at(0,-4,8.91, 0, () => arcade(model, 1.6, 3.46, stone, 0x415863))
    })
  }
  model.tube([0,12.93,0],[0,13.56,0],9.42,stone,32)
  model.tube([0,22.5,0],[0,25.6,0],1.24,stone,12)
  model.oval(0,25.4,0,1.38,1.88,1.38,0x61a596)
  model.tube([0,27,0],[0,29,0],.14,0xe59b31)
  model.box(0,28.2,0,1.15,.16,.16,0xe59b31)
}
