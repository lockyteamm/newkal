/** Procedural foliage atlas for the forest. Plant cards share one texture and sway in the vertex shader. */
import * as THREE from 'three'
import { paint, randomSource, tau } from './model.js'

const random = randomSource(5371)

function gradient(ctx, start, end, top, middle, bottom) {
  const tint = ctx.createLinearGradient(...start, ...end)
  tint.addColorStop(0, top)
  tint.addColorStop(.52, middle)
  tint.addColorStop(1, bottom)
  return tint
}

function ellipse(ctx, color, horizontal, vertical, width, height, angle = 0) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(horizontal, vertical, width, height, angle, 0, tau)
  ctx.fill()
}

function crown(ctx, colors) {
  const tufts = []
  for (let row = -2; row <= 2; row++) {
    const count = 6 - Math.abs(row)
    for (let index = 0; index < count; index++) {
      const horizontal = (index - (count - 1) / 2) * 66 + random(-15,15)
      const vertical = row * 59 + random(-18, 18) + Math.abs(horizontal) * .1
      tufts.push({horizontal, vertical, radius: random(52, 82)})
    }
  }
  for (const tuft of tufts.reverse()) {
    const {horizontal, vertical, radius} = tuft
    const level = Math.floor(2.1 - vertical / 76 + random(-.5,.5))
    const tint = offset => colors[Math.min(colors.length - 1, Math.max(0, level + offset))]
    const plant = gradient(ctx,[horizontal, vertical-radius],[horizontal,vertical+radius],tint(2),tint(0),tint(-2))
    ellipse(ctx,plant,horizontal,vertical,radius,radius*.93)
    for (let index = 0; index < 75; index++) {
      const angle = random(0,tau)
      const scale = Math.sqrt(random()) * radius
      const center = horizontal + Math.cos(angle) * scale
      const base = vertical + Math.sin(angle) * scale
      const offset = Math.floor(-(base - vertical) / 54 + random(-.75, 1.2))
      const size = random(5,18)
      ellipse(ctx, tint(offset), center, base, size, size*.54, angle)
      if (index % 2 === 0) ellipse(ctx, tint(offset+1), center-5, base-5, size*.81, size*.35, angle-.33)
    }
  }
}

function blade(ctx, horizontal, vertical, angle, length, width, colors, split) {
  ctx.save()
  ctx.translate(horizontal, vertical)
  ctx.rotate(angle)
  ctx.scale(width / 60, length / 300)
  const curve = random(-26,26)
  for (const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    const offset = curve * side
    ctx.fillStyle = gradient(ctx,[0,-300],[0,0],colors[side === -1 ? 0 : 1],colors[side === -1 ? 1 : 2],colors[3])
    ctx.beginPath()
    ctx.moveTo(0,0)
    for (let index = 1; index <= 32; index++) {
      const progress = index / 32
      const edge = 60 * Math.pow(Math.sin(progress * Math.PI),.72) + offset * progress * progress
      if (split && index > 5 && index < 29 && random() < .25) {
        ctx.lineTo(edge * random(.22,.74), -300*progress + 32)
      }
      ctx.lineTo(edge, -300*progress)
    }
    ctx.quadraticCurveTo(-2,-165,-2,0)
    ctx.fill()
    ctx.clip()
    for (let index = 1; index < 14; index++) {
      ctx.beginPath()
      ctx.moveTo(0,-index*19)
      ctx.quadraticCurveTo(30,-index*19-7,72,-index*19-55)
      ctx.strokeStyle = '#e0ff9540'
      ctx.lineWidth = 2
      ctx.stroke()
    }
    ctx.restore()
  }
  ctx.lineWidth = 3.4
  ctx.strokeStyle = '#d9f578aa'
  ctx.beginPath()
  ctx.moveTo(0,0)
  ctx.quadraticCurveTo(0,-160,curve,-296)
  ctx.stroke()
  ctx.restore()
}

function fan(ctx, colors, split) {
  for (let index = -5; index <= 5; index++) {
    const angle = index * .292 + random(-.12,.12)
    blade(ctx, 0, 178, angle, (410 - Math.abs(index)*40)*random(.82,1.03), random(31,59), colors, split)
  }
  for (let index = -3; index <= 3; index++) blade(ctx,0,184,index*.5,random(120,212),random(22,46),colors,split)
}

function palm(ctx) {
  for (let index = 0; index < 11; index++) {
    const side = index % 2 ? 1 : -1
    const spread = random(100,224) * side
    const rise = 182 - index * 18
    const drop = random(20,97)
    const mid = progress => [spread * progress, 31 - Math.sin(progress * Math.PI * .8) * rise + progress * progress * drop]
    ctx.beginPath()
    ctx.moveTo(0,31)
    for (let step = 1; step <= 32; step++) ctx.lineTo(...mid(step/32))
    ctx.lineWidth = 5
    ctx.strokeStyle = '#72912d'
    ctx.stroke()
    for (let step = 3; step <= 32; step++) {
      const [horizontal, vertical] = mid(step/32)
      const size = Math.sin(step/34*Math.PI) * random(46,94)
      for (const direction of [-1,1]) {
        ctx.beginPath()
        ctx.moveTo(horizontal, vertical)
        ctx.quadraticCurveTo(horizontal + side*size*.18, vertical + size*direction*.27,horizontal+side*size*.57,vertical + size*direction*.48 + size*.44)
        ctx.lineTo(horizontal+side*10,vertical+1)
        ctx.fillStyle = direction === 1 ? (step % 3 ? '#157043' : '#26843a') : (step % 3 ? '#82bf30' : '#a8d72d')
        ctx.fill()
      }
    }
  }
}

function blossom(ctx, horizontal, vertical, size, colors) {
  ctx.save()
  ctx.translate(horizontal,vertical)
  ctx.scale(size,size)
  ctx.rotate(random(0,tau))
  for (let index = 0; index < 5; index++) {
    ctx.rotate(tau/5)
    const petal = gradient(ctx,[0,-83],[0,0],...colors)
    ellipse(ctx,petal,0,-46,32,44,.15)
    ellipse(ctx,'#ffefd754',-12,-62,7,19,.44)
  }
  ellipse(ctx,'#ffb30c',0,0,16,16)
  ctx.strokeStyle = '#fff292'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(0,0)
  ctx.quadraticCurveTo(9,26,35,29)
  ctx.stroke()
  for(let index=0;index<8;index++) ellipse(ctx,'#ffe552',random(25,45),random(22,40),4,4)
  ctx.restore()
}

function vine(ctx) {
  for (let index = 0; index < 6; index++) {
    const offset = random(-200,200)
    const count = random(8,25)
    for(let step=0;step<count;step++) {
      const center = offset + Math.sin(index + step*.27)*15
      const base = step*19-254
      ctx.fillStyle = '#21572b'
      ctx.fillRect(center-2,base,4,22)
      const side = step%2 ? 1 : -1
      ellipse(ctx, step%3 ? '#69ab2c' : '#207e37',center+side*9,base+12,16,8,side*.72)
    }
  }
}

export function foliageAtlas() {
  const jade = ['#c6f247','#64c229','#239644','#034031']
  const emerald = ['#82cd48','#149853','#067956','#002f30']
  const golden = ['#ffe343','#ade923','#4aa421','#104932']
  const plants = [
    ctx => crown(ctx, ['#033631','#064837','#08603f','#0c7945','#249746','#62bc37','#9dd52d']),
    ctx => crown(ctx, ['#064339','#116235','#228539','#429f2d','#65be20','#a4db34','#dbf552']),
    ctx => crown(ctx, ['#002f2c','#054636','#07593a','#086840','#078346','#20a341','#5ac031']),
    ctx => crown(ctx, ['#073435','#084b3d','#135f3d','#237935','#5c9e28','#95c425','#b2d124']),
    ctx => fan(ctx, jade,true), ctx => fan(ctx,emerald,true), ctx => fan(ctx,golden,false), palm,
    ...[['#ff9475','#ff3720','#a50820'],['#ffaae7','#ff2493','#a4063b'],['#ffff72','#ff9412','#d82c01']].map(colors => ctx => {
      fan(ctx,emerald,false)
      blossom(ctx,-100,-8,1.1,colors)
      blossom(ctx,87,-71,.8,colors)
      blossom(ctx,48,78,1,colors)
    }),
    vine,
    ctx => blade(ctx,0,237,0,460,101,jade,true),
    ctx => blade(ctx,0,237,0,460,83,emerald,true),
    ctx => blade(ctx,0,237,0,460,65,golden,false),
    ctx => {
      fan(ctx, jade, false)
      for(let index=0;index<9;index++) {
        const side = index%2 ? -1 : 1
        const size = 72-index*5
        ellipse(ctx, '#ffb410',side*size*.8,40-index*29,size*1.2,19,-side*.77)
        ellipse(ctx, index%3 ? '#ff4510' : '#ff7412',side*size*.68,44-index*29,size,19,-side*.71)
      }
    },
  ]
  return paint(2048, ctx => {
    plants.forEach((draw, index) => {
      ctx.save()
      ctx.translate(index%4*512+256,Math.floor(index/4)*512+256)
      ctx.beginPath()
      ctx.rect(-254,-254,508,508)
      ctx.clip()
      draw(ctx)
      ctx.restore()
    })
  })
}

export function plantMaterial(clock) {
  const material = new THREE.MeshBasicMaterial({map:foliageAtlas(), vertexColors:true, side: THREE.DoubleSide, alphaTest:.4})
  material.onBeforeCompile = shader => {
    shader.uniforms.windTime = clock
    shader.vertexShader = `uniform float windTime; attribute float bend;\n${shader.vertexShader}`.replace('#include <begin_vertex>', `
      vec3 transformed = position;
      float gust = windTime * 1.7 + position.z * .46 + position.x * .28;
      transformed.x += (sin(gust) + .31 * sin(2.4 * gust + position.y)) * bend;
      transformed.y += cos(gust + position.x) * bend * .32;
      vColor.rgb *= 1. + .075 * sin(gust * .62 + position.y);
    `)
  }
  return material
}
