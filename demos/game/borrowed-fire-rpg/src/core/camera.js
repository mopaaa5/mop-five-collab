import { OrthographicCamera, PerspectiveCamera, Vector3 } from 'three'

const fieldOffset = new Vector3(6.0, 14.8, 23)
const coverOffset = new Vector3(5.0, 6.1, 24)
const bowlOffset = new Vector3(0.25, 9.5, 6.8)
const right = new Vector3(fieldOffset.z, 0, -fieldOffset.x).normalize()
const down = new Vector3(-right.z, 0, right.x)

export function screenToGround(x, z) {
  return { x: right.x * x + down.x * z, z: right.z * x + down.z * z }
}

export function createCameraRig() {
  const camera = new OrthographicCamera(-15, 15, 9, -9, 0.1, 180)
  const cover = new PerspectiveCamera(46, 1, 0.1, 180)
  let activeCamera = camera
  const center = new Vector3(),
    offset = new Vector3(),
    desired = new Vector3()
  let aspect = 1,
    height = 18,
    initialized = false
  function project() {
    camera.left = (-height * aspect) / 2
    camera.right = -camera.left
    camera.top = height / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
  }
  function update(dt, player, view, bowl) {
    const title = view === 'menu'
    if (title) {
      activeCamera = cover
      desired.set(aspect > 1.15 ? -4.0 : -2.2, 2.35, -0.7)
      cover.position.copy(desired).add(coverOffset)
      cover.lookAt(desired)
      cover.updateMatrixWorld()
      return
    }
    activeCamera = camera
    const closeup = view === 'bowl' && bowl
    const desiredHeight = closeup ? Math.max(3.1, 3.0 / aspect) : Math.max(11.2, 11.0 / aspect)
    if (closeup) desired.set(bowl.x, bowl.y ?? 1.0, bowl.z)
    else desired.set(player.x, player.y + 0.75, player.z - 0.3)
    const ease = initialized && dt !== Infinity ? 1 - Math.exp(-dt * (closeup ? 5 : 7)) : 1
    center.lerp(desired, ease)
    offset.lerp(closeup ? bowlOffset : fieldOffset, ease)
    height += (desiredHeight - height) * ease
    camera.position.copy(center).add(offset)
    camera.lookAt(center)
    camera.updateMatrixWorld()
    project()
    initialized = true
  }
  return {
    get camera() {
      return activeCamera
    },
    update,
    resize(value) {
      aspect = value
      cover.aspect = value
      cover.updateProjectionMatrix()
      project()
    }
  }
}
