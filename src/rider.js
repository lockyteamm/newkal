/** Animated explorer for the follow camera. The trolley anchors the swinging rig. */
import * as THREE from 'three'
import { bake, box, group, mesh, oval, rod, tube } from './model.js'
import { height } from './ride.js'

const iron = 0x24303b, steel = 0x77899a, gold = 0xffac16, cream = 0xfff2cb
const belt = 0x52281d, leather = 0x94431b, red = 0xf32315, teal = 0x118888

function makeHead(parent) {
  const head = group(parent, 0, -1.28, .02)
  oval(head, 0xd87a39, 0, 0, -.035, .36, .37, .34)
  oval(head, 0x441c14, 0, .03, .065, .385, .36, .37)
  for (let index = -4; index <= 4; index++) {
    const angle = index * .35
    oval(head, index % 2 ? 0x632712 : 0x4c1f13, Math.sin(angle) * .315, -.135, .07 + Math.cos(angle) * .27, .125, .182 - .014 * Math.abs(index), .103).rotation.z = angle * .35
  }
  for (const side of [-1, 1]) {
    oval(head, 0xffa159, side * .35, -.12, -.01, .094, .13, .085)
    box(head, belt, side * .395, -.035, .054, .04, .27, .09).rotation.x = .27
  }
  oval(head, 0xb75809, 0, .022, .012, .501, .108, .5, true)
  oval(head, 0xff9410, 0, .056, .012, .508, .104, .511, true)
  oval(head, 0xffba0b, 0, .15, .012, .458, .38, .464, true)
  for (const side of [-1, 1]) {
    const stripe = []
    for (let index = 0; index <= 20; index++) {
      const angle = index * Math.PI / 20
      stripe.push([side * .09, .151 + .372 * Math.sin(angle), .012 + .458 * Math.cos(angle)])
    }
    tube(head, cream, stripe, .025, 24)
    for (const position of [.77, 1.08, 1.39]) {
      oval(head, 0x77320c, side * Math.sin(position) * .434, .282, .012 + Math.cos(position) * .441, .026, .042, .059).rotation.y = side * (position - Math.PI / 2)
    }
  }
  box(head, iron, 0, .012, .502, .28, .098, .04, .02)
  box(head, steel, 0, .012, .524, .143, .057, .01)
  bake(head)
  return head
}

function makeLeg(body, side) {
  const leg = group(body, side * .15, -2.07, 0)
  rod(leg, 0x175063, [0,0,0], [side*.13,-.39,-.15], .17, .134)
  oval(leg, 0x13374c, side*.13,-.38,-.15, .14,.14,.14)
  rod(leg, 0x25465c, [side*.13,-.37,-.15], [side*.2,-.63,.045], .133, .1)
  const shoe = group(leg, side*.21, -.65, .047)
  shoe.rotation.x = -.82
  box(shoe, belt, 0, -.02, -.044, .27, .23, .39, .075)
  box(shoe, 0xe98732, 0, .067, .034, .268, .13, .255, .045)
  box(shoe, 0xffcb67, 0, -.113, -.054, .276, .054, .398)
  box(shoe, 0x2d2025, 0, -.163, -.054, .289, .078, .412, .036)
  for (let tread = -2; tread <= 2; tread++) box(shoe, 0x573327, 0, -.201, tread * .07 - .05, .223, .021, .032)
  bake(shoe)
  bake(leg)
  return leg
}

function backpack(body) {
  box(body, belt, 0, -1.92, .24, .59, .61, .32, .12)
  box(body, 0xbc5c23, 0, -1.91, .31, .542, .55, .286, .094)
  box(body, leather, 0, -2.015, .45, .399, .244, .098, .04)
  box(body, 0xf19732, 0, -1.838, .44, .538, .205, .103, .05)
  box(body, belt, 0, -1.936, .5, .094, .195, .042)
  box(body, gold, 0, -1.932, .529, .106, .093, .021)
  box(body, leather, 0, -1.932, .544, .058, .039, .01)
  rod(body, teal, [-.37,-1.63,.34], [.37,-1.63,.34], .108, .108, 24)
  for (const side of [-1, 1]) {
    rod(body, belt, [side*.199,-1.63,.34], [side*.269,-1.63,.34], .113, .113, 20)
    rod(body, 0x75dfba, [side*.37,-1.63,.34], [side*.38,-1.63,.34], .082)
    box(body, 0xd07224, side*.286, -2.01, .301, .108, .24, .195, .045)
    box(body, leather, side*.286, -1.938, .301, .12, .077, .207)
  }
}

export function makeRider(scene) {
  const trolley = group(scene)
  for (const depth of [-.08,.08]) rod(trolley, iron, [-.12, .044, depth], [.12,.044,depth], .081)
  for (const side of [-1,1]) box(trolley, gold, side*.116, -.034, 0, .042,.274,.372,.04)
  box(trolley, iron, 0,-.11,.114, .22,.132,.157,.028)
  oval(trolley, steel, 0,-.105,.203,.043,.043,.017)
  bake(trolley)
  const swing = group(trolley,0,-.112,0)
  rod(swing, iron, [-.83,-.53,0], [.83,-.53,0], .053)
  for (const side of [-1,1]) {
    rod(swing, iron,[0,0,0],[side*.387,-.53,0],.034)
    rod(swing, gold,[side*.422,-.53,0],[side*.766,-.53,0],.063)
    rod(swing, steel,[side*.77,-.53,0],[side*.82,-.53,0],.067)
    rod(swing, 0xe88641, [side*.58,-.59,0],[side*.52,-1.154,.04], .088,.094)
    rod(swing, belt, [side*.583,-.621,0],[side*.57,-.763,.02], .111)
    box(swing, 0x663221, side*.59,-.553,0, .217,.224,.228,.074)
    for (let finger = -1; finger <= 1; finger++) oval(swing, 0x874629,side*.59+.063*finger,-.463,0,.036,.054,.085)
    oval(swing, cream, side*.432,-1.31,.021, .145,.289,.158).rotation.z = side * -.508
    rod(swing, 0xebab63, [side*.518,-1.11,.029],[side*.49,-1.163,.027], .133)
    rod(swing, cream, [side*.518,-1.154,.029],[side*.295,-1.581,.012], .126,.151)
  }
  oval(swing, 0xffdda0, 0,-1.782,0, .372,.396,.257)
  oval(swing, 0x17384a, 0,-2.074,0,.331,.211,.266)
  oval(swing, red, 0,-1.477,.046,.398,.127,.325)
  backpack(swing)
  bake(swing)
  const head = makeHead(swing)
  const legs = [-1,1].map(side => makeLeg(swing, side))
  const scarf = mesh(swing, new THREE.PlaneGeometry(1, 1, 18, 1), red)
  scarf.material = new THREE.MeshPhongMaterial({color: 0xff2411, emissive: 0x820602, side: THREE.DoubleSide})
  scarf.frustumCulled = false
  const cloth = scarf.geometry.attributes.position
  return (ride, time) => {
    swing.rotation.z = ride.lean * .83 + .018 * Math.sin(time * 3)
    head.rotation.y = -.2 * ride.lean - .092 * Math.sin(time * 2)
    head.rotation.z = -.15 * ride.lean
    legs.forEach((leg, index) => {
      leg.rotation.x = Math.sin(time * 4 + index * Math.PI) * .23 - .09
      leg.rotation.z = -.08 * ride.velocity + .07 * Math.sin(time * 3 + index)
    })
    for (let index = 0; index < cloth.count; index++) {
      const progress = index % 19 / 18
      const wave = Math.sin(progress * 8 - time * 9)
      const hem = index < 19 ? .087 : -.087
      cloth.setXYZ(index, -.24 - .91 * progress + hem*progress, -1.5 + wave * .135 * progress - .12 * progress + hem, .18 + progress * (.62 + wave * .12))
    }
    cloth.needsUpdate = true
    scarf.geometry.computeVertexNormals()
    trolley.position.set(0, height(ride.distance), -ride.distance)
  }
}
