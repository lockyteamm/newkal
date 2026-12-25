/** Model batches the canal's flat masonry, curved surfaces and sculpted profiles into indexed meshes. */
import * as THREE from 'three'

export const tau = Math.PI * 2
export const sides = [-1, 1]
export function random(seed) {
  return () => {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0
    return seed / 4294967296
  }
}

export function shade(color, light) {
  const channel = value => Math.min(255, Math.round((value & 255) * light))
  return channel(color >> 16) << 16 | channel(color >> 8) << 8 | channel(color)
}

const up = new THREE.Vector3(0, 1, 0)
const across = new THREE.Vector3(1, 0, 0)
const bend = (value, power) => Math.sign(value) * Math.abs(value) ** power
const vertex = new THREE.Vector3()

export class Model {
  positions = []
  colors = []
  indices = []
  transform = new THREE.Matrix4()

  at(x, y, z, yaw, build) {
    const previous = this.transform
    this.transform = previous.clone().multiply(new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    build()
    this.transform = previous
  }

  vertex(point, tint) {
    vertex.fromArray(point).applyMatrix4(this.transform)
    this.positions.push(vertex.x, vertex.y, vertex.z)
    this.colors.push(tint >> 16, tint >> 8 & 255, tint & 255)
  }

  face(color, ...points) {
    const start = this.positions.length / 3
    for (let index = 0; index < points.length; index++) {
      this.vertex(points[index], Array.isArray(color) ? color[index] : color)
      if (index > 1) this.indices.push(start, start + index - 1, start + index)
    }
  }

  surface(color, columns, rows, point, closed = false, poles = false) {
    const stride = closed ? columns : columns + 1
    for (let row = 0; row <= rows; row++) {
      const start = this.positions.length / 3
      for (let col = 0; col < stride; col++) {
        this.vertex(point(col/columns, row/rows, row), typeof color === 'function' ? color(col,row) : color)
        if (!row || col >= columns) continue
        const left = start + col, right = start + (col+1)%stride
        if (!poles || row < rows) this.indices.push(left-stride, left, right)
        if (!poles || row > 1) this.indices.push(left-stride, right, right-stride)
      }
    }
  }

  loft(x, y, z, profile, color, segments = 12, power = 1) {
    this.surface(color,segments,profile.length-1,(around, height, row) => {
      const [rise, width, depth, along = 0, across = 0] = profile[row]
      return [x+across+width*bend(Math.cos(around*tau),power),y+rise,z+along+depth*bend(Math.sin(around*tau),power)]
    },true)
  }

  panel(x, y, z, width, height, color) {
    const left = x - width / 2, right = x + width / 2, top = y + height / 2, bottom = y - height / 2
    this.face(color, [left, bottom, z], [right, bottom, z], [right, top, z], [left, top, z])
  }

  box(x, y, z, width, height, depth, color) {
    const left = x - width / 2, right = x + width / 2, top = y + height / 2, bottom = y - height / 2
    const back = z - depth / 2, front = z + depth / 2
    const near = [left, bottom, front], far = [right, top, back]
    this.face(color, near, [right, bottom, front], [right, top, front], [left, top, front])
    this.face(color, far, [right, bottom, back], [left, bottom, back], [left, top, back])
    this.face(color, near, [left, top, front], [left, top, back], [left, bottom, back])
    this.face(color, far, [right, top, front], [right, bottom, front], [right, bottom, back])
    this.face(color, far, [left, top, back], [left, top, front], [right, top, front])
    this.face(color, near, [left, bottom, back], [right, bottom, back], [right, bottom, front])
  }

  tube(from, to, radius, color, segments = 7, endRadius = radius) {
    const start = new THREE.Vector3(...from), end = new THREE.Vector3(...to)
    const axis = end.clone().sub(start).normalize()
    const radial = new THREE.Vector3().crossVectors(axis, Math.abs(axis.y) > 0.9 ? across : up).normalize()
    const base = [], tip = []
    for (let index = 0; index < segments; index++) {
      const offset = radial.clone().applyAxisAngle(axis, tau * index / segments)
      base.push(start.clone().addScaledVector(offset, radius).toArray())
      tip.push(end.clone().addScaledVector(offset, endRadius).toArray())
    }
    for (let index = 0; index < segments; index++) {
      const next = (index + 1) % segments
      this.face(color, base[index], base[next], tip[next], tip[index])
    }
    this.face(color, ...base.reverse())
    this.face(color, ...tip)
  }

  oval(x, y, z, width, height, depth, color, segments = 8, rows = 5, power = 1) {
    this.surface(color,segments,rows,(around, rise) => {
      const lat = (rise - .5)*Math.PI
      const radius = Math.cos(lat)**power
      return [x + width * bend(Math.cos(around*tau),power)*radius,
        y + height * bend(Math.sin(lat),power),z + depth * bend(Math.sin(around*tau),power)*radius]
    },true,true)
  }

  mesh(material) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('color', new THREE.Uint8BufferAttribute(this.colors, 3, true))
    geometry.setIndex(this.indices)
    geometry.computeVertexNormals()
    return new THREE.Mesh(geometry, material)
  }
}
