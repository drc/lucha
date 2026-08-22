<script lang="ts">
    import { PALETTE } from "@/state.svelte";
    import type { CharacterConfig, MaskPattern } from "@/state.svelte";

    export let config: CharacterConfig =
        undefined as unknown as CharacterConfig;
    const patterns: MaskPattern[] = [
        "solid",
        "stripes",
        "lightning",
        "diamond",
        "cross",
    ];
    const sliders = [
        ["height", "Height"],
        ["torso", "Torso"],
        ["shoulders", "Shoulders"],
        ["armThickness", "Arms"],
        ["legThickness", "Legs"],
        ["headSize", "Head"],
    ] as const;

    function setMaskColor(
        key: "primary" | "secondary" | "outlineColor",
        color: string,
    ) {
        config.mask[key] = color;
    }
</script>

<div class="controls">
    <div class="panel-heading">
        <span class="eyebrow">01 / BODY</span><span class="micro"
            >MASS + SILHOUETTE</span
        >
    </div>
    {#each sliders as [key, label]}
        <label class="slider-row"
            ><span>{label}</span><input
                type="range"
                min="0"
                max="1"
                step="0.01"
                bind:value={config.body[key]}
            /><output>{Math.round(config.body[key] * 100)}</output></label
        >
    {/each}

    <div class="panel-heading mask-heading">
        <span class="eyebrow">02 / MASK</span><span class="micro"
            >MAKE AN ENTRANCE</span
        >
    </div>
    <div class="pattern-grid">
        {#each patterns as pattern}<button
                class:active={config.mask.pattern === pattern}
                class="pattern-button"
                onclick={() => (config.mask.pattern = pattern)}
                >{pattern}</button
            >{/each}
    </div>
    <div class="swatches">
        <div>
            <span class="micro">PRIMARY</span>
            <div class="swatch-list">
                {#each PALETTE as color}<button
                        aria-label={`Primary ${color}`}
                        class="swatch"
                        class:selected={config.mask.primary === color}
                        style={`--swatch:${color}`}
                        onclick={() => setMaskColor("primary", color)}
                    ></button>{/each}
            </div>
        </div>
        <div>
            <span class="micro">ACCENT</span>
            <div class="swatch-list">
                {#each PALETTE as color}<button
                        aria-label={`Accent ${color}`}
                        class="swatch"
                        class:selected={config.mask.secondary === color}
                        style={`--swatch:${color}`}
                        onclick={() => setMaskColor("secondary", color)}
                    ></button>{/each}
            </div>
        </div>
    </div>
    <label class="check-row"
        ><input type="checkbox" bind:checked={config.mask.outline} /> Ink
        outline
        <input
            class="outline-range"
            type="range"
            min="0"
            max="0.2"
            step="0.005"
            bind:value={config.mask.outlineWidth}
        /></label
    >
</div>
