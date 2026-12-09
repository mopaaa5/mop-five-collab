import { WebGLRenderer, SRGBColorSpace } from 'three'

export function createRenderer(canvas, cameraRig, maxPixelRatio) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  })
  renderer.outputColorSpace = SRGBColorSpace
  function resize() {
    const width = Math.max(1, canvas.clientWidth)
    const height = Math.max(1, canvas.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio))
    renderer.setSize(width, height, false)
    cameraRig.resize(width / height)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  return {
    render(scene) {
      renderer.render(scene, cameraRig.camera)
    },
    dispose() {
      observer.disconnect()
      renderer.dispose()
    }
  }
}
