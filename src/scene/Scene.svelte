<script lang="ts">
  import { onDestroy, onMount } from 'svelte'
  import * as THREE from 'three'
  import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
  import { createCamera, resizeCamera } from '@/scene/camera'
  import { createCharacter, updateCharacter } from '@/scene/character'
  import { createDefaultConfig } from '@/state.svelte'
  import type { CharacterConfig } from '@/state.svelte'
  import { createLighting } from '@/scene/lighting'
  import { createRing } from '@/scene/ring'

  export let config: CharacterConfig = createDefaultConfig()
  export let autoRotate = true

  let canvas: HTMLCanvasElement = undefined as unknown as HTMLCanvasElement
  let renderer: THREE.WebGLRenderer
  let scene: THREE.Scene
  let camera: THREE.PerspectiveCamera
  let controls: OrbitControls
  let character: THREE.Group
  let frame = 0
  let resizeObserver: ResizeObserver

  onMount(() => {
    scene = new THREE.Scene()
    scene.background = new THREE.Color(0x17131a)
    camera = createCamera(canvas.clientWidth / Math.max(canvas.clientHeight, 1))
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    controls = new OrbitControls(camera, canvas)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = 4
    controls.maxDistance = 11
    controls.target.set(0, 1.7, 0)
    controls.autoRotateSpeed = 1.7
    scene.add(createLighting(), createRing())
    character = createCharacter(config)
    scene.add(character)

    resizeObserver = new ResizeObserver(resizeCanvas)
    resizeObserver.observe(canvas)
    resizeCanvas()

    const render = () => {
      controls.autoRotate = autoRotate
      controls.update()
      renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    render()
  })

  $: if (character && config) updateCharacter(character, config)

  function resizeCanvas() {
    if (!renderer || !camera) return
    const { width, height } = canvas.getBoundingClientRect()
    renderer.setSize(width, height, false)
    resizeCamera(camera, width / Math.max(height, 1))
  }

  export function exportPng() {
    return renderer?.domElement.toDataURL('image/png')
  }

  onDestroy(() => {
    cancelAnimationFrame(frame)
    resizeObserver?.disconnect()
    controls?.dispose()
    scene?.traverse((object: THREE.Object3D) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        if (Array.isArray(object.material)) object.material.forEach((item: THREE.Material) => item.dispose())
        else object.material.dispose()
      }
    })
    renderer?.dispose()
  })
</script>

<canvas bind:this={canvas} aria-label="Interactive luchador turntable"></canvas>

<style>
  canvas { display: block; width: 100%; height: 100%; min-height: 360px; touch-action: none; }
</style>
