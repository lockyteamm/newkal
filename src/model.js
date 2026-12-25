/** Shared modeling primitives for the rider, equipment and landing deck. */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const vector = (x, y, z) => new THREE.Vector3(x, y, z)
export const tau = Math.PI * 2

export function randomSource(seed) {
  return (min = 0, max = 1) => {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0
    return min + (max - min) * seed / 4294967296
  }
}

export function attach(parent, object, x, y, z) {
  object.position.set(x, y, z)
  parent.add(object)
  return object
}

export function group(parent, x = 0, y = 0, z = 0) {
  return attach(parent, new THREE.Group(), x, y, z)
}

const materials = new Map()
export function mesh(parent, geometry, color, x = 0, y = 0, z = 0) {
  if (!materials.has(color)) materials.set(color, new THREE.MeshPhongMaterial({ color, shininess: 18, specular: 0x121212 }))
  return attach(parent, new THREE.Mesh(geometry, materials.get(color)), x, y, z)
}

const sphere = new THREE.SphereGeometry(1, 24, 16)
const detail = new THREE.SphereGeometry(1, 10, 7)
export function oval(parent, color, x, y, z, width, height, depth) {
  const object = mesh(parent, width < .32 ? detail : sphere, color, x, y, z)
  object.scale.set(width, height, depth)
  return object
}

export function box(parent, color, x, y, z, width, height, depth, bevel = .02) {
  return mesh(parent, new RoundedBoxGeometry(width, height, depth, 1, bevel), color, x, y, z)
}

export function rod(parent, color, start, end, radius, tip = radius, segments = 12) {
  const from = vector(...start)
  const direction = vector(...end).sub(from)
  const model = mesh(parent, new THREE.CylinderGeometry(tip, radius, direction.length(), segments), color)
  model.position.copy(from).addScaledVector(direction, .5)
  model.quaternion.setFromUnitVectors(vector(0, 1, 0), direction.normalize())
  return model
}

export function tube(parent, color, points, radius, segments = 16, sides = 6) {
  const path = new THREE.CatmullRomCurve3(points.map(point => vector(...point)))
  return mesh(parent, new THREE.TubeGeometry(path, segments, radius, sides), color)
}

export function bake(parent) {
  const parts = []
  for (const child of [...parent.children]) {
    if (!child.isMesh) continue
    child.updateMatrix()
    const part = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone()
    part.applyMatrix4(child.matrix)
    part.deleteAttribute('uv')
    const colors = new Float32Array(part.attributes.position.count * 3)
    for (let index = 0; index < colors.length; index += 3) child.material.color.toArray(colors, index)
    part.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    parent.remove(child)
    parts.push(part)
  }
  parent.add(new THREE.Mesh(mergeGeometries(parts), new THREE.MeshPhongMaterial({vertexColors: true, shininess: 19, specular: 0x151210})))
}

export function paint(size, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d'), size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
