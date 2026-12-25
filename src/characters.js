/** citizen builds the articulated meshes for locals; head also models the speedboat captain. */
import * as THREE from 'three'
import { Model, shade, sides, tau } from './geometry.js'

const cream = 0xfff3d8, navy = 0x192443, red = 0xd82533, straw = 0xf3b549

export function head(model, { skin, hair, dress, sailor, boater, captain }) {
  const chin = dress ? .048 : .061
  model.loft(0,0,0,[[0,.028,.034,.052],[.016,chin,.065,.035],[.05,.085,.09,.016],
    [.098,.103,.104,.008],[.13,.105,.108],[.153,.103,.107],[.18,.108,.115,-.004],
    [.222,.101,.104,-.009],[.263,.069,.076,-.012],[.281,.008,.01]],
  (col,row) => shade(skin,[.68,.87,.98,1,.93,.88,1,.94,.84,.8][row]),16,.84)
  for (const side of sides) {
    model.loft(.104*side,.078,-.002,[[0,.006,.009],[.016,.016,.017],[.056,.019,.019],[.067,.006,.008]],skin,7)
    if (dress) model.oval(.113*side,.073,.011,.008,.015,.008,0xffd450,6,4)
    const outer = .073*side, pupil = side*.043
    model.face(cream,[.018*side,.126,.11],[pupil,.139,.107],[outer,.133,.087],[pupil,.119,.107])
    model.oval(pupil,.129,.106,.012,.012,.006,0x2a1b23,8,4)
    model.face(hair,[.016*side,.157,.111],[.049*side,.162,.105],[.081*side,.15,.081],
      [.051*side,.152,.104],[.018*side,.149,.11])
    model.face(skin,[0,.14,.11],[side*.019,.084,.114],[0,.091,.143])
    model.face(shade(skin,.68),[side*.019,.084,.114],[0,.091,.143],[0,.076,.114])
    const corner = [.036*side,.065,.104]
    model.face(dress ? 0xb33638 : 0x8b4035,[0,.061,.118],corner,[0,.046,.116])
    if (sailor) model.face(hair,[0,.078,.118],[side*.023,.077,.115],[side*.052,.068,.1],[0,.065,.122])
  }

  const longHair = dress && !boater
  model.surface((col,row) => shade(hair,(row === 0 ? .73 : 1) + .11*Math.cos(col*3)),18,6,(along,rise) => {
    const angle = along*tau, front = Math.sin(angle)
    const fringe = .172+.025*Math.cos(angle+.21)
    const nape = longHair ? -.136 : .069+.012*Math.cos(8*angle)
    const base = THREE.MathUtils.lerp(nape,fringe,THREE.MathUtils.smoothstep(front,.06,.77))
    const height = base+(.303-base)*Math.sin(rise*Math.PI/2)
    const taper = longHair ? 1 : .8+.2*THREE.MathUtils.smoothstep(height,.054,.135)
    const radius = taper*Math.sqrt(Math.max(0,1-(Math.max(0,height-.176)/.127)**2))
    return [.122*Math.cos(angle)*radius-.006*rise,height,
      -.011+.142*front*radius-(longHair ? .058*(1-rise)*Math.max(0,-front) : 0)]
  },true)
  if (!boater && !captain) {
    model.loft(-.024,.167,.086,[[0,.02,.016,.008,-.054],[.035,.086,.033],[.088,.097,.049,-.028,.022],
      [.128,.062,.045,-.044,.008],[.141,.008,.009,-.059,-.008]],shade(hair,1.15),10)
    return
  }
  const crown = captain ? cream : straw, ribbon = captain ? navy : red
  if (captain) {
    model.loft(0,.189,.102,[[0,.116,.108],[.014,.135,.124],[.022,.123,.1]],navy,16)
  } else {
    const width = dress ? .267 : .208
    model.surface(straw,20,3,(around,rise) => {
      const angle = tau*around, radius = .106+(width-.106)*rise
      return [radius*Math.cos(angle),.203+.014*rise*Math.cos(2*angle)-.017*rise,radius*Math.sin(angle)]
    },true)
  }
  model.loft(0,.195,0,[[0,.13,.143],[.049,.135,.146],[.105,captain ? .169 : .129,.143,.014],
    [.13,.113,.123,.016],[.133,0,0,.016]],crown,16)
  model.loft(0,.198,0,[[0,.135,.148],[.044,.138,.15]],ribbon,16)
  if (captain) model.loft(0,.23,0,[[0,.138,.151],[.008,.139,.152]],0xf5b233,16)
}

function limb(model, start, end, profile, paint) {
  const origin = new THREE.Vector3(...start)
  const axis = new THREE.Vector3(...end).sub(origin)
  const across = new THREE.Vector3(axis.y,-axis.x,0).normalize()
  const depth = new THREE.Vector3().crossVectors(axis,across).normalize()
  const point = new THREE.Vector3()
  model.surface(paint,8,profile.length-1,(around,rise,row) => {
    const [fraction, radius, width = radius] = profile[row]
    return point.copy(origin).addScaledVector(axis,fraction)
      .addScaledVector(across,Math.cos(tau*around)*radius)
      .addScaledVector(depth,Math.sin(tau*around)*width).toArray()
  },true)
}

function legs(model, side, { bottom, dress, sailor, skin, walk }) {
  const stance = sailor ? .17 : walk ? .084 : .115
  const ankle = side*stance, step = walk ? 0 : side*(sailor ? -.117 : .044)
  model.at(ankle,0,step,side*(sailor ? .4 : .145),() => {
    model.loft(0,0,.037,[[0,.067,.133],[.022,.071,.142],[.025,.069,.14]],0x241c24,10,.75)
    model.loft(0,.022,.037,[[0,.068,.138],[.036,.067,.132],[.054,.059,.096,-.023],
      [.088,.048,.057,-.045],[.092,.015,.03,-.04]],dress ? 0x963736 : 0x432d32,10,.81)
  })
  const knee = side*(sailor ? .144 : .092)
  model.loft(0,0,0,[[.071,.046,.048,step,ankle],[.121,.042,.045,step,ankle],
    [.313,.062,.078,step*.7-.02,knee],[.448,.05,.057,step*.5+.021,knee],
    [.501,.062,.069,step*.5+.034,knee],[.605,.074,.089,.015,knee],
    [.812,.097,.117,-.021,side*.093],[.958,.094,.103,0,side*.086]],dress ? skin : bottom,9)
  if (!dress) model.loft(ankle,.089,step,[[0,.066,.073],[.035,.069,.077],[.197,.065,.071,-.012]],bottom,9)
}

function outfit(model,{ dress, top, bottom, sailor, skin }) {
  if (dress) {
    model.surface((col,row) => shade(bottom,.92+.084*Math.cos(tau*col/3)),30,5,(around,rise,row) => {
      const angle = around*tau
      const radius = [.309,.306,.269,.232,.204,.13][row]+.021*Math.cos(angle*10)*(1-rise)
      return [radius*Math.cos(angle),.514+.56*rise+.014*Math.cos(3*angle)*(1-rise),radius*.82*Math.sin(angle)]
    },true)
  } else {
    model.loft(0,0,0,[[.827,.177,.119],[.906,.191,.134],[1.017,.159,.105]],bottom,12)
  }
  const waist = dress ? .137 : .166, chest = dress ? .17 : .201
  const shirt = [[.989,waist,.11],[1.052,waist+.012,.118],[1.11,waist,.108],[1.172,waist+.011,.116],
    [1.234,chest-.012,.132],[1.296,chest,.14,.009],[1.358,chest+.012,.126],
    [1.42,chest+.018,.108],[1.463,.125,.089],[1.486,.065,.065]]
  if (sailor) {
    for (let row=0;row<shirt.length-1;row++) model.loft(0,0,0,shirt.slice(row,row+2),row%2 ? navy : cream,14)
  } else model.loft(0,0,0,shirt,top,14)
  model.loft(0,.976,0,[[0,waist+.018,.127],[.052,waist+.014,.126]],sailor ? red : dress ? cream : 0x482931,14)
  model.panel(0,1,.13,.065,.041,0xe7ae4b)
  model.loft(0,1.44,0,[[0,.089,.074],[.07,.061,.064],[.137,.066,.068,.006]],shade(skin,.83),10)
  const collar = sailor ? red : cream
  model.loft(0,1.439,0,[[0,.115,.112],[.05,.091,.088],[.062,.087,.078]],collar,12)
  for (const side of sides) {
    model.face(collar,[side*.092,1.47,.052],[side*.073,1.374,.135],[0,1.425,.127],[0,1.452,.109])
  }
  if (sailor) model.face(red,[0,1.442,.124],[.067,1.263,.154],[.003,1.295,.16],[-.023,1.381,.148])
}

const grip = [-.113,1.288,.278], reach = [.23,.907,.328]

function arm(model,side,{ top, skin, dress, sailor, wave, walk }) {
  const raised = wave && side > 0, hip = !walk && !sailor && side < 0
  const shoulder = [side*(dress ? .165 : .191),1.382,0]
  let elbow = [side*.273,1.087,-.042], hand = [side*.247,.794,.089]
  if (sailor) {
    elbow = side < 0 ? [-.329,1.16,.018] : [.322,1.111,.11]
    hand = side < 0 ? grip : reach
  } else if (raised) {
    elbow = [.435,1.502,.063]
    hand = [.48,1.839,.123]
  } else if (hip) {
    elbow = [-.386,1.15,-.077]
    hand = [-.172,1.016,.105]
  }
  limb(model,shoulder,elbow,[[-.19,.011],[-.115,.061],[.08,.079],[.43,.067],[.63,.062],[.644,.038]],top)
  limb(model,shoulder,elbow,[[.59,.067],[.69,.066]],sailor ? navy : cream)
  limb(model,shoulder,elbow,[[.63,.055],[.96,.049],[1.09,.035],[1.14,.005]],skin)
  limb(model,elbow,hand,[[-.074,.024],[.04,.051],[.31,.049],[.76,.033],[.9,.029],[1,.037,.043],
    [1.12,.032,.039],[1.186,.012,.029],[1.19,.001]],skin)
  model.oval(hand[0]-side*.029,hand[1],hand[2]+.013,.019,.039,.024,skin,6,4)
}

export function citizen(costume,material) {
  const model = new Model(), joints = []
  function bind(joint) {
    while (joints.length < model.positions.length/3) joints.push(joint)
  }
  for (const side of sides) {
    legs(model,side,costume)
    bind(costume.walk ? side : 0)
  }
  outfit(model,costume)
  model.at(0,1.53,.022,costume.wave ? -.19 : .106,() => head(model,costume))
  if (costume.sailor) {
    const along = ratio => grip.map((value,index) => value+ratio*(reach[index]-value))
    limb(model,along(-.49),along(4.03),[[0,.001],[.002,.031],[.99,.026],[1,.028]],0xb16932)
    limb(model,along(3.89),along(5.52),[[0,.027],[.33,.104,.031],[.91,.124,.023],[1,.02,.008]],0xe7a14c)
  }
  bind(0)
  for (const side of sides) {
    arm(model,side,costume)
    bind(costume.wave && side > 0 ? 3 : costume.walk ? side*2 : 0)
  }
  const mesh = model.mesh(material)
  mesh.geometry.setAttribute('joint',new THREE.Int8BufferAttribute(joints,1))
  return mesh
}
