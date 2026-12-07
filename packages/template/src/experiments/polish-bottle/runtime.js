import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

/** One exported mesh, one named color slot; no salon-specific behavior. */
export async function mountBottle(element, { modelUrl, color, onFailure }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.setAttribute('aria-hidden', 'true')
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, .01, 100)
  camera.position.set(1.8, 1, 5.4); camera.lookAt(0, 0, 0)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, .04)
  scene.environment = environment.texture
  room.dispose(); pmrem.dispose()
  let gltf
  try { gltf = await new GLTFLoader().loadAsync(modelUrl) }
  catch (error) { environment.dispose(); renderer.dispose(); throw error }
  const model = gltf.scene
  const remove = []
  model.traverse(object => { if (object.isLight || object.isCamera) remove.push(object) })
  remove.forEach(object => object.removeFromParent())
  const bounds = new THREE.Box3().setFromObject(model)
  const center = bounds.getCenter(new THREE.Vector3())
  const scale = 1.85 / bounds.getSize(new THREE.Vector3()).y
  model.position.copy(center).multiplyScalar(-scale); model.scale.setScalar(scale)
  const pivot = new THREE.Group(); pivot.add(model); scene.add(pivot)
  pivot.rotation.set(0, -.35, -.07)
  const lacquer = []
  model.traverse(object => {
    if (!object.isMesh) return
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      if (material.name === 'Lacquer' && !lacquer.includes(material)) lacquer.push(material)
      material.envMapIntensity = 1.15
    }
  })
  if (!lacquer.length) {
    environment.dispose(); renderer.dispose()
    throw new Error('The exported model has no Lacquer material.')
  }
  lacquer.forEach(material => material.color.set(color))
  element.append(renderer.domElement)
  let disposed = false, visible = true, frame = 0, tween = null, yaw = -.35
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function draw() { if (!disposed && visible && !document.hidden) renderer.render(scene, camera) }
  function animate(time) {
    frame = 0
    if (disposed || !visible || document.hidden) return
    if (tween) {
      const t = reduced.matches ? 1 : Math.min((time - tween.start) / 500, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      lacquer.forEach((material, i) => material.color.copy(tween.from[i]).lerp(tween.to, eased))
      pivot.rotation.y = yaw + (reduced.matches ? 0 : Math.sin(t * Math.PI) * .13)
      if (t === 1) tween = null
    }
    draw(); if (tween) frame = requestAnimationFrame(animate)
  }
  function schedule() { if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(animate) }
  const resize = new ResizeObserver(() => {
    const {width, height} = element.getBoundingClientRect()
    if (!width || !height) return
    renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); schedule()
  })
  resize.observe(element)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) { cancelAnimationFrame(frame); frame = 0 } else schedule()
  }); observer.observe(element)
  const visibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0 } else schedule() }
  document.addEventListener('visibilitychange', visibility)
  reduced.addEventListener('change', schedule)
  let drag = null
  function down(event) { drag = {x:event.clientX,y:event.clientY,yaw}; }
  function move(event) {
    if (!drag) return
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y
    if (Math.abs(dy)>Math.abs(dx) && event.pointerType==='touch') {drag=null;return}
    yaw = drag.yaw + dx * .008; pivot.rotation.y=yaw;schedule()
  }
  function up() { drag=null }
  const lost = event => { event.preventDefault(); onFailure?.(); }
  renderer.domElement.addEventListener('webglcontextlost',lost)
  element.addEventListener('pointerdown',down);element.addEventListener('pointermove',move)
  window.addEventListener('pointerup',up);element.addEventListener('pointercancel',up);element.addEventListener('pointerleave',up)
  schedule()
  return {
    setColor(value) { tween={start:performance.now(),from:lacquer.map(m=>m.color.clone()),to:new THREE.Color(value)};schedule() },
    rotate(delta) { yaw+=delta;pivot.rotation.y=yaw;schedule() },
    reset() { yaw=-.35;pivot.rotation.y=yaw;schedule() },
    dispose() {
      disposed=true;cancelAnimationFrame(frame);resize.disconnect();observer.disconnect()
      document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',schedule)
      element.removeEventListener('pointerdown',down);element.removeEventListener('pointermove',move)
      window.removeEventListener('pointerup',up);element.removeEventListener('pointercancel',up);element.removeEventListener('pointerleave',up)
      renderer.domElement.removeEventListener('webglcontextlost',lost)
      const materials=new Set()
      model.traverse(o=>{if(o.isMesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m))}})
      materials.forEach(m=>m.dispose());environment.dispose();renderer.dispose();renderer.domElement.remove()
    }
  }
}
