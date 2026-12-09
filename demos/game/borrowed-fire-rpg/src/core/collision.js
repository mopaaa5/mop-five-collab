export function touchesBox(x, z, radius, box) {
  const dx = x - Math.max(box.minX, Math.min(x, box.maxX))
  const dz = z - Math.max(box.minZ, Math.min(z, box.maxZ))
  return dx * dx + dz * dz < radius * radius
}

export function isWalkable(world, x, z, radius) {
  if (!world.walkable(x, z, radius)) return false
  return !world.obstacles.some((box) => touchesBox(x, z, radius, box))
}

export function movePlayer(world, position, dx, dz, radius) {
  // Resolve short steps on each axis, including at low frame rates and acute corners.
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / radius))
  for (let index = 0; index < steps; index++) {
    if (isWalkable(world, position.x + dx / steps, position.z, radius)) position.x += dx / steps
    if (isWalkable(world, position.x, position.z + dz / steps, radius)) position.z += dz / steps
  }
  position.y = world.heightAt(position.x, position.z)
}
