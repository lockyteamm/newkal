/** Tree-dwelling wildlife and their perches. makeWildlife supplies the main loop with a proximity animator. */
import * as THREE from 'three'
import { bake, group, oval, rod, tube } from './model.js'
import { height } from './ride.js'

const ink = 0x151325, ivory = 0xfff7cf, peach = 0xffbc76
const sides = [-1, 1]

function eye(parent, lateral, up, depth, size) {
  oval(parent, ink, lateral, up, depth, size, size*1.15, size*.8)
  oval(parent, 0xffffff, lateral-size*.25, up+size*.4, depth+size*.69, size*.31, size*.31, size*.26)
}

function smile(parent, level, depth) {
  tube(parent, 0x3a1a19, [[-.095,level,depth],[0,level-.05,depth+.02],[.095,level,depth]], .014, 6)
}

function perch(parent, side) {
  const limb = group(parent)
  limb.scale.x = side
  tube(limb, 0x512c1a, [[9,-1.64,-1],[3.7,-.65,-.65],[1,-.26,-.1],[-.86,-.23,0]], .24, 16, 9)
  tube(limb, 0x689c25, [[5,-.68,-1],[3,-.35,-.47],[1,-.106,-.1],[-.84,-.076,0]], .102, 14)
  rod(limb, 0x643c1f, [-.82,-.24,0],[-1.46,.06,.12],.23,.052)
  for (let index=0;index<8;index++) {
    const tip = index < 3
    const center = tip ? -1.28 : 1.64+(index-3)*.45
    const reach = tip ? .31 : .53
    const angle = (index%3-1)*.78
    oval(limb, [0x79cb1d,0x3e9b29,0x168450][index%3], center-Math.sin(angle)*reach*.56,
      (tip ? -.015 : -.36)+Math.cos(angle)*reach*.61, tip ? .12 : -.4, reach*.32, reach, .086).rotation.z = angle
  }
  for (const start of [1.3,1.68,2.4]) {
    const length = 1.6 + Math.cos(start*4)*.88
    tube(limb, 0x244f22, [[start,-.15,0],[start+.15,-length*.45,.22],[start,-length,.32]],.022,7)
    for(let index=0;index<6;index++) {
      const sign = index%2 ? 1 : -1
      const progress = index/6
      oval(limb,index%3 ? 0x4cb634 : 0x98d52a,start+Math.sin(progress*Math.PI)*.15+sign*.11,-.29-length*progress,.23,.09,.18,.032).rotation.z = sign*.72
    }
  }
  bake(limb)
}

function monkey(parent, side) {
  const coat = 0x843819
  const body = group(parent)
  body.rotation.y = -side*.26
  const tail = group(body,0,.29,-.25)
  tube(tail,coat,[[0,0,0],[side*.69,-.11,0],[side*1.09,.39,0],[side*1.02,1.16,0],[side*1.48,1.43,0],[side*1.77,1.08,0],[side*1.5,.89,0],[side*1.38,1.09,0]],.072,28)
  bake(tail)
  oval(body,coat,0,.49,0,.39,.529,.34)
  oval(body,0xf2a357,0,.46,.165,.314,.412,.21)
  const head = group(body,0,1.202,0)
  oval(head,coat,0,.02,0,.58,.54,.474,true)
  for(const sign of sides) {
    oval(body,coat,.324*sign,.195,.12,.186,.23,.26)
    oval(body,peach,.307*sign,.084,.316,.166,.094,.207)
    oval(head,coat,sign*.52,.017,0,.216,.223,.148)
    oval(head,0xf58e56,sign*.562,.017,.084,.129,.133,.088)
    oval(head,peach,sign*.165,-.015,.345,.29,.313,.164,true)
    eye(head,sign*.192,.011,.497,.072)
    oval(head,0xff8755,sign*.317,-.104,.463,.072,.036,.02)
    oval(head,coat,sign*.078,.507,-.045,.092,.185,.094).rotation.z = sign*.47
  }
  oval(head,peach,0,-.192,.348,.32,.226,.179)
  oval(head,0x441c16,0,-.105,.533,.074,.042,.032)
  smile(head,-.181,.522)
  tube(body,coat,[[side*.26,.78,0],[side*.51,.467,.05],[side*.57,.14,.205]],.11,8)
  oval(body,peach,side*.57,.093,.206,.118,.117,.137)
  const arm = group(body,-side*.27,.72,0)
  tube(arm,coat,[[0,0,0],[-side*.36,.152,.056],[-side*.56,.51,.116]],.097,8)
  oval(arm,peach,-side*.57,.54,.128,.143,.15,.101)
  for(let finger=-1;finger<=1;finger++) oval(arm,peach,-side*.57+finger*.092,.657,.12,.041,.096,.04).rotation.z = -finger*.23
  bake(head)
  bake(body)
  bake(arm)
  return (time, proximity, gaze) => {
    arm.rotation.z = side*(1.56*(1-proximity)+Math.sin(time*10)*.45*proximity)
    head.rotation.y = gaze*.64
    head.rotation.z = .095*Math.sin(time*2.3)
    tail.rotation.z = .16*Math.sin(time*2.8)
    body.scale.y = 1+.034*Math.sin(time*4)
  }
}

function toucan(parent, side) {
  const body = group(parent)
  body.rotation.y = -side*.82
  oval(body,0x102139,0,.64,0,.41,.566,.393).rotation.x = .29
  oval(body,0xffd321,0,.79,.178,.362,.417,.299)
  oval(body,0xf93c0a,0,.339,.253,.247,.122,.118)
  const head = group(body,0,1.217,.123)
  oval(head,0x112137,0,0,0,.403,.381,.382)
  oval(head,ivory,0,-.123,.236,.35,.273,.266)
  for(const sign of sides) {
    oval(body,0x0d3350,.33*sign,.604,-.079,.152,.403,.294).rotation.x = .565
    oval(body,0x16638d,.391*sign,.537,-.112,.096,.266,.207).rotation.x = .71
    oval(body,0xff9715,.146*sign,.061,.08,.12,.059,.21)
    rod(body,0xff9822,[.146*sign,.036,0],[.143*sign,.283,0],.043)
    oval(body,ink,sign*.11,.185,-.46,.135,.098,.625).rotation.x = -.31
    oval(head,0x30dcec,sign*.308,.051,.18,.09,.146,.133)
    eye(head,sign*.367,.053,.219,.079)
  }
  oval(head,0xff9e00,0,.016,.732,.284,.234,.61,true)
  oval(head,0xffdd1a,0,.118,.685,.275,.17,.524)
  oval(head,0xed4b11,0,-.061,1.071,.194,.18,.319)
  oval(head,ink,0,-.086,1.271,.138,.144,.159)
  for (const sign of sides) tube(head,0x8a370b,[[sign*.241,-.068,.486],[sign*.275,-.047,.76],[sign*.197,-.05,1.056],[sign*.118,-.086,1.26]],.013,10)
  bake(body)
  bake(head)
  return (time, proximity, gaze) => {
    head.rotation.y = gaze*.36+Math.sin(time*2.3)*.164
    head.rotation.z = Math.cos(time*3.4)*.125
    head.rotation.x = -.07+.184*Math.sin(time*4)*proximity
    body.position.y = Math.max(0,Math.sin(time*3.6))**8*.25*proximity
  }
}

function sloth(parent,side) {
  const fur = 0x996138
  const body = group(parent,0,-.257,0)
  body.rotation.y = -side*.32
  oval(body,fur,side*.12,-.71,-.01,.72,.421,.36)
  const head = group(body,-side*.518,-.883,.18)
  oval(head,fur,0,0,0,.54,.503,.432)
  oval(head,0xf4d393,0,0,.134,.48,.406,.357)
  for (const sign of sides) {
    const lateral = sign*.47+.13*side
    tube(body,fur,[[lateral,-.693,0],[lateral+sign*.19,-.45,.2],[lateral,.142,.16]],.14,12)
    for (let claw=-1;claw<=1;claw++) {
      const center = lateral+claw*.071
      tube(body,ivory,[[center,.136,.2],[center,.27,.122],[center,.26,-.071]],.025,6)
    }
    oval(head,0x542c20,sign*.24,-.027,.393,.211,.114,.075).rotation.z = -sign*.39
    eye(head,.17*sign,.004,.472,.058)
  }
  oval(head,0x3e1d18,0,-.045,.487,.102,.061,.051)
  smile(head,-.154,.451)
  bake(head)
  bake(body)
  return (time,proximity,gaze) => {
    body.rotation.z = .095*Math.cos(time*1.12)
    head.rotation.y = gaze*.44
    head.rotation.z = side*(.47-proximity*.4)
  }
}

const encounters = [
  [3.65,-4.55,-1.96,monkey], [5.4,6.84,-2.71,toucan], [19,-5.4,1.71,sloth],
  [30,-5.1,-1.47,toucan], [43,5.61,-1.74,monkey], [58,-4.76,1.17,sloth],
  [71,5.32,-2.9,toucan], [83,-5,-2.35,monkey], [99,5.7,1.39,sloth],
  [124,-4.6,-1.83,monkey], [137,5.1,-2,toucan], [152,-5.3,1.52,sloth],
  [169,5.5,-1.96,monkey], [188,-5.8,-1.83,toucan], [204,5.2,1.56,sloth], [217,-5.17,-1.84,monkey],
]

export function makeWildlife(scene) {
  const residents = encounters.map(([distance,lateral,vertical,animal],index) => {
    const home = group(scene,lateral,height(distance)+vertical,-distance)
    const side = Math.sign(lateral)
    perch(home,side)
    const portrait = index === 0 ? [-3.5,-1.42,8.6] : index === 1 ? [3.33,-4.13,8.7] : null
    return {home,distance,lateral,vertical,portrait,animate:animal(home,side)}
  })
  return (travel,time,aspect) => {
    const narrow = 1-THREE.MathUtils.smoothstep(aspect,.48,1.45)
    for(const {home,distance,lateral,vertical,portrait,animate} of residents) {
      if (portrait) {
        const depth = THREE.MathUtils.lerp(distance,portrait[2],narrow)
        home.position.set(THREE.MathUtils.lerp(lateral,portrait[0],narrow),height(depth)+THREE.MathUtils.lerp(vertical,portrait[1],narrow),-depth)
      }
      const ahead = -home.position.z-travel
      home.visible = ahead > -5 && ahead < 42
      if (!home.visible) continue
      const proximity = 1-THREE.MathUtils.smoothstep(ahead,4,14)
      animate(time+distance,proximity,Math.atan2(-lateral,ahead+1))
    }
  }
}
