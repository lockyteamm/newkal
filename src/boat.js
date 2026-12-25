/** speedboat builds the chase camera's runabout; its pennant flexes with the race clock. */
import * as THREE from 'three'
import { Model, sides, shade, random } from './geometry.js'

const cream = 0xfff1c9, aqua = 0x08a8ab, cherry = 0xb6471e, steel = 0xbadbe4

function hull(model) {
  const rng = random(21)
  function profile(row, side, height) {
    const bend = row / 32
    const nose = bend ** 4.2
    const radius = (1.025 + .197*Math.sin(bend * Math.PI)) * (1 - .987*nose)
    const flare = .76+.27*Math.sin(height*1.977)
    const stern = Math.max(0,1-row/9)**2
    const sweep = (.13*side**2 + .31*side**8) * stern
    return [side*radius*flare, -.22 + height*(1.074+.13*nose+.08*bend+.073*stern*(1-side**2)),
      2.6 - 5.8*bend - sweep - .31*(1-height)**2]
  }
  const bands = [[0,.21,0x0a3948],[.21,.29,aqua],[.29,.68,cream],[.68,.72,0xead09d],
    [.72,.87,0x8e3018],[.87,.92,cream],[.92,.977,steel],[.977,1,cherry]]
  for (const [start,end,tint] of bands) {
    for (const side of sides) {
      model.surface(tint,28,3,(along,rise) => profile(32*along,side,start+(end-start)*rise))
    }
    const back = start >= .29 && start < .87 ? 0x9c391b : tint
    model.surface(back,28,4,(across,rise) => profile(0,across*2-1,start+(end-start)*rise))
  }
  const plank = (row, pos) => {
    const point = profile(row, pos, 1)
    point[1] += .033*(1-pos*pos)
    return point
  }
  for (let col = 0; col < 20; col++) {
    const left = col*.1-1
    const tint = shade(0xc9541e, .79+rng()*.26)
    for (let row = 0; row < 32; row++) {
      if (row >= 8 && row < 20 && col > 1 && col < 18) continue
      model.face(tint,plank(row,left),plank(row,left+.1),plank(row+1,left+.1),plank(row+1,left))
      const right = left + (col === 1 || col === 19 ? .045 : .006)
      const strip = (step, position) => {
        const point = plank(step,position)
        point[1] += .003
        return point
      }
      model.face(0xffd39a, strip(row,left),strip(row,right),strip(row+1,right),strip(row+1,left))
    }
  }
  for (const side of sides) {
    for (let row = 0; row < 32; row++) {
      model.tube(profile(row,side,1),profile(row+1,side,1), .027, steel,6)
    }
    for (const along of [1.91,-2.17]) {
      const left = side*(along > 0 ? .82 : .57), height = along > 0 ? .92 : 1.03
      model.box(left,height,along,.089,.09,.17,steel)
      model.tube([left,height+.043,along-.165],[left,height+.043,along+.165],.032,steel)
    }
    model.oval(side*.654,.925,1.54,.159,.05,.258,steel,16,6,.57)
    model.oval(side*.654,.968,1.54,.131,.02,.232,0x402a27,16,4,.65)
    for (let index = 0; index < 6; index++) model.oval(side*.654,.989,1.37+index*.064,.128,.018,.018,steel,8,4)
    model.at(side*.73,.36,2.445,side*.34,() => {
      model.oval(0,0,0,.161,.143,.086,steel,20,10)
      model.oval(0,0,.051,.11,.095,.055,0x190f1b,16,9)
      model.oval(0,.285,.037,.133,.074,.058,steel,16,8)
      model.oval(0,.285,.071,.104,.055,.052,0xfc2420,16,8)
      model.oval(-.019,.303,.116,.05,.013,.012,0xffd69a)
    })
  }
  model.oval(0,.265,2.59,.645,.062,.215,steel,24,6,.56)
  model.oval(0,.304,2.59,.616,.052,.189,0xbc561f,24,6,.62)
  model.oval(0,.972,2.266,.126,.028,.109,steel,16,6)
  model.tube([0,.961,2.26],[0,1.061,2.26],.046,steel,12)
  model.oval(0,1.059,2.26,.194,.036,.044,steel,16,6,.63)
  model.tube([.782,.926,1.948],[.804,1.734,2.129],.017,steel,8)
  model.oval(.804,1.741,2.129,.044,.048,.044,0xffbc38,12,6)
}

function cockpit(model, glass) {
  model.box(0,.624,0,1.97,.29,2.51,0x44241e)
  model.box(0,.84,-1,1.87,.26,.35,cherry)
  for (const side of sides) {
    model.oval(side*.94,.837,0,.068,.134,1.16,cream,20,6,.52)
    const left = side * .46
    model.oval(left,1.014,.272,.424,.284,.147,cream,24,12,.72)
    model.oval(left,.997,.322,.419,.207,.146,aqua,20,8,.68)
    model.oval(left,1.04,.467,.117,.028,.012,steel,10,6)
    model.oval(left,.854,-.074,.392,.079,.373,cream,16,6,.56)
  }
  model.oval(0,.871,.877,.977,.146,.376,aqua,24,8,.43)
  for (let pad = -5; pad <= 5; pad++) model.oval(pad*.167,.959,.891,.096,.094,.314,cream,14,8,.54)
  model.oval(0,1.003,.59,.949,.066,.08,cream,18,6,.58)
  for (let col = 0; col < 20; col++) {
    const section = (index, top) => {
      const angle = (index-10)*.145
      return [Math.sin(angle)*(1-.062*top), .975+top*(.52-.26*angle*angle/2), -.36-.96*Math.cos(angle)+.19*top]
    }
    glass.face(0x79e5fa,section(col,0),section(col+1,0),section(col+1,1),section(col,1))
    for (const top of [0,1]) model.tube(section(col,top), section(col+1,top),.024,steel,6)
    if (!(col%10)) model.tube(section(col,0),section(col,1),.027,steel,6)
    if (col === 19) model.tube(section(20,0),section(20,1),.027,steel,6)
  }
  model.loft(-.45,1,-.11,[[0,.227,.19],[.2,.313,.212],[.3,.28,.164],[.364,.135,.125]],0xf54b25,16)
  model.oval(-.45,1.345,-.092,.19,.052,.158,cream,16,6)
  model.oval(-.45,1.517,-.161,.196,.223,.192,0xe09263,16,12)
  model.oval(-.45,1.552,-.111,.205,.18,.191,0x4b231c,18,10)
  for (let lock = -3; lock <= 3; lock++) {
    model.oval(-.45+lock*.054,1.476,.028-.009*lock*lock,.052,.078,.056,lock%2 ? 0x53291a : 0x422019)
  }
  model.oval(-.45,1.694,-.166,.241,.123,.24,cream,22,11,.78)
  model.oval(-.45,1.627,-.324,.233,.037,.214,0x213546,16)
  model.oval(-.45,1.608,-.166,.223,.046,.212,0x223744,18,8,.68)
  model.oval(-.45,1.616,.047,.119,.012,.013,0xffac28)
  for (const side of sides) {
    const left = -.45+side*.241
    model.oval(-.45+side*.185,1.474,-.13,.043,.073,.065,0xf2a16d)
    model.loft(left,1,-.128,[[.03,.063,.096,-.283],[.13,.105,.139,-.19],[.24,.108,.154],[.29,.042,.05]],cream,12)
    model.tube([left,1.06,-.4],[left,1.183,-.68],.071,0xe99568,9,.047)
  }
}

function pennant() {
  const cloth = new Model()
  for (const [band, paint] of [0x00a65d,0xffffff,0xf42232].entries()) {
    cloth.surface(paint,5,2,(along,rise) => [(band+along)/3,rise,0])
  }
  const flag = cloth.mesh(new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}))
  const points = flag.geometry.attributes.position
  const flat = points.array.slice()
  flag.frustumCulled = false
  function flutter(clock, turn) {
    for (let index = 0; index < points.count; index++) {
      const reach = flat[3*index], rise = flat[3*index+1]
      const wave = Math.sin(clock*10-reach*7+rise*.5)
      points.setXYZ(index,.795+reach*(.39+.063*wave+turn*.22),
        1.36+rise*.337-.082*reach+reach*.046*wave,2.046+.076*rise+reach*(.41+.097*wave))
    }
    points.needsUpdate = true
  }
  return { flag, flutter }
}

function lettering() {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 120
  const ink = canvas.getContext('2d')
  ink.fillStyle = '#ffe598'
  ink.textAlign = 'center'
  ink.font = 'italic bold 110px Georgia, serif'
  ink.fillText('Veloce',192,94)
  const label = new THREE.Mesh(new THREE.PlaneGeometry(.76,.232),new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false,
  }))
  label.position.set(0,.59,2.6)
  label.rotation.x = -.19
  return label
}

export function speedboat(material) {
  const model = new Model(), glass = new Model()
  hull(model)
  cockpit(model,glass)
  const boat = model.mesh(material)
  const { flag, flutter } = pennant()
  boat.add(flag,lettering())
  boat.add(glass.mesh(new THREE.MeshBasicMaterial({color:0x8ceafa,opacity:.47,transparent:true,side:THREE.DoubleSide})))
  return { boat, flutter }
}
