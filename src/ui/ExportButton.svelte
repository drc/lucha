<script lang="ts">
  import type Scene from '../scene/Scene.svelte'
  export let scene: Scene | undefined = undefined
  function download() {
    const data = scene?.exportPng()
    if (!data) return
    const link = document.createElement('a')
    link.href = data
    link.download = 'lucha-character.png'
    link.click()
  }
</script>

<button class="primary-button" onclick={download}>EXPORT PNG <span>↗</span></button>
