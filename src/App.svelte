<script lang="ts">
  import Scene from '@/scene/Scene.svelte'
  import Controls from '@/ui/Controls.svelte'
  import ExportButton from '@/ui/ExportButton.svelte'
  import { createDefaultConfig, decodeConfig, encodeConfig } from '@/state.svelte'
  import type { CharacterConfig } from '@/state.svelte'

  let config = $state<CharacterConfig>(createDefaultConfig())
  let scene = $state<Scene | undefined>()
  let copied = $state(false)

  const shared = new URLSearchParams(location.search).get('s')
  if (shared) {
    const decoded = decodeConfig(shared)
    if (decoded) config = decoded
  }

  function copyConfig() {
    const url = new URL(location.href)
    url.search = `s=${encodeConfig(config)}`
    history.replaceState(null, '', url)
    void navigator.clipboard?.writeText(url.toString())
    copied = true
    setTimeout(() => (copied = false), 1600)
  }
</script>

<svelte:head>
  <title>Lucha Character Creator</title>
  <meta name="description" content="Build your own low-poly luchador." />
</svelte:head>

<main class="app-shell">
  <header class="masthead">
    <div>
      <p class="eyebrow">LUCHA / CHARACTER LAB</p>
      <h1>Suit up.</h1>
    </div>
    <div class="header-actions">
      <button class="quiet-button" onclick={copyConfig}>{copied ? 'LINK COPIED' : 'SHARE CONFIG'}</button>
      <ExportButton {scene} />
    </div>
  </header>

  <section class="workbench">
    <div class="stage"><Scene bind:this={scene} {config} /></div>
    <aside class="control-column"><Controls bind:config /></aside>
  </section>

  <footer><span>NO ACCOUNT. NO RULES.</span><span>TURN THE DIALS / FIND YOUR FIGHT.</span></footer>
</main>
