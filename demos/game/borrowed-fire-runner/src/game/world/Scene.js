import * as THREE from 'three'
import { createRoad } from './Road.js'
import { createScenery } from './Scenery.js'

export function createScene(canvas) {
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.65))
  renderer.outputColorSpace=THREE.SRGBColorSpace
  const scene=new THREE.Scene()
  scene.background=new THREE.Color('#e8e1c6')
  scene.fog=new THREE.Fog('#c1cdb3',19,107)
  const camera=new THREE.PerspectiveCamera(49,1,.1,350)
  const skyLight=new THREE.HemisphereLight('#fff0cb','#8d9980',1.63)
  const sun=new THREE.DirectionalLight('#ffe4b8',2.15)
  sun.position.set(8,14,-3)
  const fill=new THREE.DirectionalLight('#b7e2dc',.54)
  fill.position.set(-8,4,5)
  const backdrop=createScenery(), road=createRoad()
  scene.add(skyLight,sun,fill,backdrop,road.group)
  let width=1,height=1,titleMix=1,dashMix=0,follow=0,lastTime
  let currentFov=-1,currentShift=-1,needsProjection=true
  const focus=new THREE.Vector3()
  function compose() {
    const ar=width/height, wide=ar>=1.08
    const shift=wide?titleMix*Math.min(.155,Math.max(0,(ar-1.03)*.52)):0
    const fov=(wide?49:56)-titleMix*2.0+dashMix*3.4
    if(needsProjection||Math.abs(fov-currentFov)>.015||Math.abs(shift-currentShift)>.00012) {
      camera.fov=fov
      camera.aspect=ar
      camera.setViewOffset(width,height,-width*shift,0,width,height)
      currentFov=fov;currentShift=shift;needsProjection=false
    }
    camera.position.set(follow*.085,4.42-titleMix*.18+(wide?0:.4),8.85-titleMix*.68+(wide?0:.43))
    focus.set(follow*.12,.92,-12.0)
    camera.lookAt(focus)
  }
  function resize(w,h) {
    width=Math.max(1,Math.round(w))
    height=Math.max(1,Math.round(h))
    renderer.setSize(width,height,false)
    needsProjection=true
    compose()
  }
  function update(distance,time,state={}) {
    road.update(distance)
    const dt=lastTime===undefined?1/60:Math.min(.1,Math.max(0,time-lastTime))
    lastTime=time
    const ease=1-Math.exp(-dt*6.8)
    const title=state.mode==='ready'?1:0
    titleMix+=(title-titleMix)*ease
    dashMix+=((state.dash?1:0)-dashMix)*ease
    follow+=((state.x||0)-follow)*ease
    compose()
  }
  function dispose() {
    for(const group of [road.group,backdrop]) {
      group.traverse(item=>{
        item.geometry?.dispose()
        if(Array.isArray(item.material)) item.material.forEach(m=>m.dispose())
        else item.material?.dispose()
      })
      scene.remove(group)
    }
    scene.remove(skyLight,sun,fill)
    skyLight.dispose();sun.dispose();fill.dispose()
    renderer.dispose()
  }
  resize(canvas.clientWidth||1,canvas.clientHeight||1)
  return {scene,camera,update,resize,render:()=>renderer.render(scene,camera),dispose}
}
