import { Raycaster, Vector2 } from 'three'

export const distanceTo = (position, object) =>
  Math.hypot(position.x - object.position.x, position.z - object.position.z)

export function nearest(items, position, range) {
  let found = null
  for (const item of items) {
    const distance = distanceTo(position, item.object)
    if (item.object.visible && distance <= range) {
      found = item
      range = distance
    }
  }
  return found
}

export function createPicker() {
  const ray = new Raycaster(),
    pointer = new Vector2()
  return (event, canvas, camera, targets) => {
    const rect = canvas.getBoundingClientRect()
    pointer.set(
      (2 * (event.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (event.clientY - rect.top)) / rect.height
    )
    ray.setFromCamera(pointer, camera)
    const roots = new Map(targets.filter((t) => t.object.visible).map((t) => [t.object, t]))
    const first = ray.intersectObjects([...roots.keys()], true)[0]
    for (let node = first?.object; node; node = node.parent) {
      if (roots.has(node)) return roots.get(node)
    }
    return null
  }
}
