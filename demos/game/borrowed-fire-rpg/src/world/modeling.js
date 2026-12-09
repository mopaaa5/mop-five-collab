import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const paint = new Map()
const shapes = new Map()
const vertexPaint = new THREE.MeshLambertMaterial({
  vertexColors: true,
  flatShading: true,
  side: THREE.DoubleSide
})
const up = new THREE.Vector3(0, 1, 0)

function shape(key, make) {
  if (!shapes.has(key)) shapes.set(key, make())
  return shapes.get(key)
}

export function material(color) {
  if (!paint.has(color))
    paint.set(
      color,
      new THREE.MeshLambertMaterial({ color, flatShading: true, side: THREE.DoubleSide })
    )
  return paint.get(color)
}

export function group(parent, x = 0, y = 0, z = 0) {
  const object = new THREE.Group()
  object.position.set(x, y, z)
  if (parent) parent.add(object)
  return object
}

export function mesh(parent, geometry, color, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, color?.isMaterial ? color : material(color))
  object.position.set(x, y, z)
  parent.add(object)
  return object
}

export function box(parent, color, x, y, z, width, height, depth) {
  const item = mesh(
    parent,
    shape('box', () => new THREE.BoxGeometry()),
    color,
    x,
    y,
    z
  )
  item.scale.set(width, height, depth)
  return item
}

export function cylinder(parent, color, x, y, z, top, bottom, height, sides = 8) {
  const item = mesh(
    parent,
    shape(
      'cy/' + [top, bottom, height, sides].join('/'),
      () => new THREE.CylinderGeometry(top, bottom, height, sides, 1, false)
    ),
    color,
    x,
    y,
    z
  )
  return item
}

export function beam(parent, color, a, b, r1, r2 = r1, sides = 6) {
  const start = new THREE.Vector3(...a),
    end = new THREE.Vector3(...b)
  const delta = end.clone().sub(start)
  const mid = start.clone().lerp(end, 0.5)
  const item = cylinder(parent, color, mid.x, mid.y, mid.z, r2, r1, 1, sides)
  item.scale.y = delta.length()
  item.quaternion.setFromUnitVectors(up, delta.normalize())
  return item
}

export function stone(parent, color, x, y, z, sx, sy, sz, seed = 0) {
  const item = mesh(
    parent,
    shape('stone', () => new THREE.IcosahedronGeometry(1, 0)),
    color,
    x,
    y,
    z
  )
  item.scale.set(sx, sy, sz)
  item.rotation.set(seed * 0.07, seed * 1.32, seed * 0.09)
  return item
}

export function triangles(parent, vertices, color) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices.flat(), 3))
  geometry.computeVertexNormals()
  return mesh(parent, geometry, color)
}

export function seeded(seed = 1) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function oval(parent, color, x, y, z, rx, rz) {
  const item = cylinder(parent, color, x, y, z, 1, 1, 0.014, 14)
  item.scale.set(rx, 1, rz)
  return item
}

// Combine opaque scenery at construction time. The live handles (characters, bowl,
// pickups) each have their own group and never become part of this static batch.
export function batch(root) {
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert()
  const parts = [],
    originals = []
  root.traverse((node) => {
    if (
      !node.isMesh ||
      !node.material?.isMeshLambertMaterial ||
      node.material.map ||
      node.material.transparent ||
      node.material.vertexColors ||
      node.userData.keepSeparate
    )
      return
    const source = node.geometry
    const work = source.index ? source.toNonIndexed() : source.clone()
    for (const name of Object.keys(work.attributes)) {
      if (name !== 'position' && name !== 'normal') work.deleteAttribute(name)
    }
    if (!work.attributes.normal) work.computeVertexNormals()
    const transform = new THREE.Matrix4().multiplyMatrices(inverse, node.matrixWorld)
    work.applyMatrix4(transform)
    const colors = new Float32Array(work.attributes.position.count * 3)
    const c = node.material.color
    for (let i = 0; i < colors.length; i += 3) {
      colors[i] = c.r
      colors[i + 1] = c.g
      colors[i + 2] = c.b
    }
    work.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    parts.push(work)
    originals.push(node)
  })
  if (!parts.length) return
  const result = new THREE.Mesh(mergeGeometries(parts), vertexPaint)
  result.receiveShadow = true
  root.add(result)
  for (const node of originals) node.removeFromParent()
  for (const part of parts) part.dispose()
}

export function labelTexture(draw, width = 256, height = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export function plaque(parent, text, x, y, z, w, h, bg = '#34423b', ink = '#edd390') {
  const tex = labelTexture(
    (ctx, width, height) => {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)
      ctx.strokeStyle = ink
      ctx.lineWidth = 3
      ctx.strokeRect(6, 6, width - 12, height - 12)
      ctx.fillStyle = ink
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const vertical = h > w
      const chars = Array.from(text)
      ctx.font =
        'bold ' +
        Math.floor(
          vertical
            ? Math.min(width * 0.67, (height - 15) / chars.length)
            : Math.min(height * 0.68, (width * 0.82) / chars.length)
        ) +
        'px "Noto Serif CJK SC", "Songti SC", SimSun, serif'
      if (vertical)
        chars.forEach((ch, i) =>
          ctx.fillText(ch, width / 2, 9 + ((i + 0.5) * (height - 18)) / chars.length)
        )
      else ctx.fillText(text, width / 2, height * 0.52)
    },
    h > w ? 96 : 384,
    h > w ? 256 : 128
  )
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  return mesh(parent, new THREE.PlaneGeometry(w, h), mat, x, y, z)
}

export function lantern(parent, x, y, z, size = 1) {
  const g = group(parent, x, y, z)
  g.scale.setScalar(size)
  beam(g, '#564638', [0, 0.48, 0], [0, 0.32, 0], 0.018)
  cylinder(g, '#56372b', 0, 0.29, 0, 0.18, 0.19, 0.075)
  cylinder(g, '#c64c30', 0, 0.12, 0, 0.17, 0.3, 0.27)
  cylinder(g, '#df6840', 0, -0.09, 0, 0.3, 0.17, 0.23)
  cylinder(g, '#603d2c', 0, -0.235, 0, 0.16, 0.16, 0.055)
  beam(g, '#c99855', [0, -0.25, 0], [0, -0.5, 0], 0.035, 0.015)
  return g
}
