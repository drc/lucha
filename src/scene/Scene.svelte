<script lang="ts">
  import { onDestroy, onMount } from 'svelte'
  import * as THREE from 'three'
  import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
  import { createCamera, resizeCamera } from '@/scene/camera'
  import { createCharacter, loadCharacterModel, updateCharacter, type SkinTextures } from '@/scene/character'
  import { createDefaultConfig } from '@/state.svelte'
  import type { CharacterConfig } from '@/state.svelte'
  import { createBlobShadow } from '@/scene/blobShadow'
  import { createLighting } from '@/scene/lighting'
  import { createRing } from '@/scene/ring'
  import {
    SKIN_SLOTS,
    fetchSkinManifest,
    loadSkinTexture,
    resolveSkinId,
    type SkinManifest,
  } from '@/skin/load'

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

  let manifest: SkinManifest | undefined
  let skins: SkinTextures = {}
  let skinsToken = 0

  onMount(() => {
    scene = new THREE.Scene()
    scene.background = new THREE.Color(0x17131a)
    scene.fog = new THREE.Fog(0x17131a, 11, 26)
    camera = createCamera(canvas.clientWidth / Math.max(canvas.clientHeight, 1))
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })
    renderer.setPixelRatio(1)
    controls = new OrbitControls(camera, canvas)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = 4
    controls.maxDistance = 11
    controls.target.set(0, 1.7, 0)
    controls.autoRotateSpeed = 1.7
    scene.add(createLighting(), createRing(), createBlobShadow())
    character = createCharacter()
    scene.add(character)
    void loadCharacterModel().then((model) => {
      if (!character?.parent) return
      character.add(model)
      updateCharacter(character, config, skins)
    }).catch(() => {})

    fetchSkinManifest()
      .then((loaded) => (manifest = loaded))
      .catch(() => {})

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

  async function scheduleSkins() {
    if (!manifest || !config) return
    const token = ++skinsToken
    const selection = JSON.stringify(config.skins)
    const next: SkinTextures = {}
    for (const slot of SKIN_SLOTS) {
      next[slot] = await loadSkinTexture(slot, resolveSkinId(slot, config.skins[slot], manifest))
    }
    if (token !== skinsToken || JSON.stringify(config.skins) !== selection) return
    skins = next
    if (character) updateCharacter(character, config, skins)
  }

  $: if (config && manifest) void scheduleSkins()
  $: if (character && config) updateCharacter(character, config, skins)

  // N64 presentation: fixed 240px internal buffer, CSS-upscaled by the browser.
  function resizeCanvas() {
    if (!renderer || !camera) return
    const rect = canvas.getBoundingClientRect()
    const aspect = rect.width / Math.max(rect.height, 1)
    renderer.setSize(Math.max(2, Math.round(240 * aspect)), 240, false)
    resizeCamera(camera, aspect)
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
  canvas { display: block; width: 100%; height: 100%; min-height: 240px; touch-action: none; }
</style>
