/** The player's varnished wooden runabout, built around a tapered set of hull sections. */
import * as THREE from 'three'
import { Model, sides, shade, random } from './geometry.js'

const cream = 0xfff3d6, aqua = 0x11b5ae, cherry = 0xb34922, steel = 0xc4e2ec

function hull(model) {
  const rng = random(21)
  const depth = row => 2.52 - 5.7 * row / 32
  function profile(row, side, height) {
    const bend = row / 32
    const nose = bend ** 4.4
    const radius = (1.037 + .177*Math.sin(bend * Math.PI)) * (1 - .98*nose)
    return [side*radius*(.86+.14*height), -.23 + height*(1.08+.13*nose+.086*bend), depth(row) - .12*(1-height)]
  }
  const bands = [[0,.24,0x0a3948],[.24,.33,aqua],[.33,.75,cream],[.75,.91,0x8e3018],[.91,.97,steel],[.97,1,cherry]]
  for (const [start,end,tint] of bands) {
    for (const side of sides) {
      for (let row = 0; row < 32; row++) {
        model.face(tint,profile(row,side,start),profile(row,side,end),profile(row+1,side,end),profile(row+1,side,start))
      }
    }
    const back = start === .33 ? 0x9d3c1c : tint
    model.face(back,profile(0,-1,start),profile(0,1,start),profile(0,1,end),profile(0,-1,end))
  }
  const plank = (row, pos) => {
    const point = profile(row, pos, 1)
    point[1] += .051*(1-pos*pos)
    return point
  }
  for (let col = 0; col < 20; col++) {
    const left = col*.1-1
    const tint = shade(0xc95c28, .79+rng()*.26)
    for (let row = 0; row < 32; row++) {
      if (row >= 8 && row < 20 && col > 1 && col < 18) continue
      model.face(tint,plank(row,left),plank(row,left+.1),plank(row+1,left+.1),plank(row+1,left))
      const right = left + (col === 1 || col === 19 ? .044 : .008)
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
    model.box(side*.63,.925,1.51,.28,.053,.45,0x3d2319)
    for (let index = 0; index <= 7; index++) model.box(side*.63,.958,1.32+index*.055,.27,.032,.032,steel)
    model.oval(side*.76,.32,2.49,.135,.118,.067,steel,16)
    model.oval(side*.76,.32,2.52,.09,.084,.08,0x241f20,16)
    model.box(side*.84,.6,2.52,.19,.074,.047,0xff3829)
  }
  model.box(0,.27,2.573,1.24,.064,.29,0xb84f24)
  model.box(0,.27,2.72,1.27,.082,.034,steel)
  model.box(0,.6,2.517,.44,.18,.035,cream)
  model.box(-.145,.6,2.539,.14,.18,.018,0x019955)
  model.box(.145,.6,2.539,.14,.18,.018,0xf13223)
}

function cockpit(model, glass) {
  model.box(0,.624,0,1.97,.29,2.51,0x44241e)
  model.box(0,.84,-1,1.87,.26,.35,cherry)
  for (const side of sides) {
    model.box(side*.94,.837,0,.077,.22,2.25,cream)
    const left = side * .46
    model.box(left,.89,.27,.8,.4,.19,aqua)
    model.oval(left,1.067,.28,.418,.209,.136,cream,20,10)
    model.oval(left,.994,.355,.405,.15,.095,aqua,20,8)
    model.box(left,.854,-.074,.765,.117,.68,cream)
    model.box(left,.93,.97,.91,.171,.38,cream)
  }
  model.box(0,.84,.65,1.87,.25,.18,cream)
  model.tube([-.93,1,.59],[.93,1,.59],.043,aqua,10)
  model.tube([-.93,.974,1.05],[.93,.974,1.05],.047,cream,10)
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
  model.oval(-.45,1.084,-.13,.29,.31,.211,0xf44721,16,9)
  model.oval(-.45,1.428,-.175,.185,.213,.183,0xbd6435,12,10)
  model.oval(-.45,1.515,-.151,.196,.164,.188,0x331e1b,12,9)
  model.oval(-.45,1.601,-.174,.215,.133,.212,cream,16,9)
  model.oval(-.45,1.58,-.324,.216,.034,.22,0x213546,14)
  model.oval(-.45,1.55,-.166,.214,.04,.207,0x223744,14)
  for (const side of sides) {
    const left = -.45+side*.241
    model.tube([left,1.195,-.129],[left,1.05,-.43],.091,cream,10)
    model.tube([left,1.05,-.43],[left,1.183,-.68],.068,0xe99568,9)
  }
}

export function speedboat(material) {
  const model = new Model(), glass = new Model()
  hull(model)
  cockpit(model,glass)
  const boat = model.mesh(material)
  boat.add(glass.mesh(new THREE.MeshBasicMaterial({color:0x8ceafa,opacity:.47,transparent:true,side:THREE.DoubleSide})))
  return boat
}
