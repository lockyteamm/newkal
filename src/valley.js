/** Layered sky, river and cliff scenery. The game loop supplies a shared flow clock. */
import * as THREE from 'three'
import { attach, bake, group, paint, randomSource, rod, tau } from './model.js'
import { height } from './ride.js'

const random = randomSource(340)
export const waterfalls = [[30,1],[77,-1],[130,1],[174,-1],[216,1],[264,-1]]
function skyTexture() {
  return paint(2048, (ctx, size) => {
    const sky = ctx.createLinearGradient(0,825,0,1120)
    sky.addColorStop(0,'#23bcff')
    sky.addColorStop(.48,'#6de3ff')
    sky.addColorStop(1,'#fffcc9')
    ctx.fillStyle = sky
    ctx.fillRect(0,0,size,size)
    for(let index=0;index<14;index++) {
      const center = random(0,size), level = random(790,1014)
      ctx.fillStyle = '#fffff4b5'
      for(let puff=0;puff<9;puff++) {
        const radius = random(12,53)
        ctx.beginPath()
        ctx.ellipse(center+random(-100,100),level-radius*.48,radius*1.4,radius*.75,0,0,tau)
        ctx.fill()
      }
    }
    for(const [layer, shade] of ['#82d9dd','#5ec7c7','#3da7a4'].entries()) {
      const tint = ctx.createLinearGradient(0,823,0,1240)
      tint.addColorStop(0,shade)
      tint.addColorStop(1,'#baf6db')
      ctx.fillStyle = tint
      for(let index=0;index<22;index++) {
        const center = index*102 + random(-50,50)
        const summit = random(941,1060)+layer*61
        const radius = random(68,155)
        ctx.beginPath()
        for(let point=-radius;point<=radius;point+=2) {
          const vertical = summit + 311 * (point/radius)**4 + Math.sin(point/14)*6 + random(-6,6)
          ctx.lineTo(center+point,vertical)
        }
        ctx.lineTo(center+radius,size)
        ctx.lineTo(center-radius,size)
        ctx.fill()
      }
    }
  })
}

function water(clock, falls) {
  const material = new THREE.MeshBasicMaterial({color:0xffffff, side:THREE.DoubleSide})
  material.onBeforeCompile = shader => {
    shader.uniforms.flowTime = clock
    shader.vertexShader = `varying vec2 flowUV;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nflowUV = uv;')
    shader.fragmentShader = `uniform float flowTime; varying vec2 flowUV;
      float hash(vec2 index) {
        return fract(sin(dot(index,vec2(18.942,72.117)))*43758.5453);
      }
      float noise(vec2 point) {
        vec2 index = floor(point);
        vec2 blend = smoothstep(0.,1.,fract(point));
        return mix(mix(hash(index),hash(index+vec2(1.,0.)),blend.x),
          mix(hash(index+vec2(0.,1.)),hash(index+1.),blend.x),blend.y);
      }
      ${shader.fragmentShader}`.replace('#include <color_fragment>', falls ? `
        vec2 flow = flowUV * vec2(38., 4.);
        flow.y += flowTime * 1.7;
        float stream = .65*noise(flow) + .35*noise(flow*3.);
        float foam = smoothstep(.48,.94,stream) + pow(flowUV.y,7.) + pow(1.-flowUV.y,5.);
        diffuseColor.rgb = mix(vec3(.072,.57,.79),vec3(.95,1.,1.),clamp(foam + .32*noise(vec2(flow.x,0.)),.0,1.));
      ` : `
        vec2 flow = flowUV * vec2(24., 820.);
        flow.y += 2. * sin(flow.x*.52 + flowTime) - flowTime * 2.;
        float ripples = noise(flow) + .51*noise(flow*2.);
        float sun = smoothstep(1.07,1.31,ripples);
        float shade = noise(vec2(flow.x*.64,flow.y*.035));
        float bank = smoothstep(.042,.138,abs(flowUV.x-.5) + (shade-.5)*.082 + .021*ripples);
        vec3 channel = mix(vec3(.001,.336,.405),vec3(.012,.764,.621),shade*.81 + ripples*.23);
        vec3 reflection = mix(vec3(.002,.163,.162),vec3(.034,.399,.206),shade);
        diffuseColor.rgb = mix(channel,reflection,bank) + vec3(.85,.94,.85)*sun*(1.-.7*bank);
      `)
  }
  material.customProgramCacheKey = () => falls ? 'waterfall' : 'river'
  return material
}

export function makeValley(scene, clock) {
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(395,395),new THREE.MeshBasicMaterial({map:skyTexture(),fog:false}))
  sky.renderOrder = 3
  scene.add(sky)
  const river = new THREE.Mesh(new THREE.PlaneGeometry(69,365),water(clock,false))
  river.renderOrder = 2
  attach(scene,river,0,height(138)-16,-138).rotation.x = -Math.PI/2 - Math.atan(.1)
  const curtain = water(clock,true)
  const cliffs = []
  for(const [distance,side] of waterfalls) {
    const cliff = group(scene)
    cliffs.push({cliff,distance})
    const stone = group(cliff)
    const level = height(distance)
    const center = side*11.2
    for(let step=0;step<16;step++) {
      const lateral = side*(8.7+step*1.36)
      const depth = -distance-random(3.7,4.5)
      const rise = step < 6 ? random(3.6,4) : random(5,9)
      rod(stone, step%2 ? 0x254943 : 0x38564c,[lateral,level-19,depth],[lateral,level+rise,depth],3.56,3.3,7)
      rod(stone,0x235635,[lateral,level+rise-.3,depth],[lateral,level+rise+.6,depth],3.45,2.94,8)
    }
    for(const [offset,width] of [[0,4.6],[-2.89,.85],[3.6,1.96],[5.3,.68]]) {
      const geometry = new THREE.PlaneGeometry(width,21,16,24)
      const position = geometry.attributes.position
      for(let index=0;index<position.count;index++) {
        const progress = geometry.attributes.uv.getY(index)
        const lip = Math.pow(progress,28)
        position.setZ(index,1.02-lip*2.5+random(-.05,.05))
        position.setX(index,position.getX(index)*(1.06-progress*.06))
      }
      attach(cliff,new THREE.Mesh(geometry,curtain),center+offset*side,level-5.9,-distance).renderOrder = 1
    }
    for(let step=0;step<42;step++) {
      const ledge = random(6.2,18)
      const vertical = random(-14,3)
      const depth = -distance + (ledge<7.5 || ledge>16 ? 1.1 : -.85)
      const size = random(.6,1.9)
      rod(stone,step%2 ? 0x324745 : 0x253e33,[side*ledge,vertical+level-3,depth],[side*ledge,vertical+level,depth],size,size*.87,6)
      rod(stone,0x41822d,[side*ledge,vertical+level,depth],[side*ledge,vertical+level+.24,depth],size*.93,size*.75,6)
    }
    bake(stone)
  }
  return (camera,travel) => {
    sky.position.set(camera.position.x, camera.position.y, camera.position.z-155)
    for (const {cliff,distance} of cliffs) cliff.visible = distance > travel-8 && distance < travel+98
  }
}
