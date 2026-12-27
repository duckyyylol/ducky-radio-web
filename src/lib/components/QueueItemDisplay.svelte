<script lang="ts">
    import type { HistoricalTrack, Track } from "#lib/DuckyRadio.ts";
    import { MediaQuery } from "svelte/reactivity";
    import Row from "./Row.svelte";
    import { DEFAULT_IMAGE_URL } from "$app/env/public";
    import Column from "./Column.svelte";
    import { browser } from "$app/env";
    import { FastAverageColor } from "fast-average-color";
    import { onMount } from "svelte";
    import type { CiderQueueTrackAttributes } from "#lib";

    const color = new FastAverageColor();

    interface Props {
      track: CiderQueueTrackAttributes;
      nowPlaying: Track | null;
      index: number;
    }

    let { track, nowPlaying, index }: Props = $props();

    let mobileQuery = new MediaQuery("max-width: 800px");

    let shadowColor = $state("var(--accent-op10)");

    onMount(async () => {
      shadowColor = `alpha(from ${(await color.getColorAsync(track?.artwork?.url || DEFAULT_IMAGE_URL)).hex} / 20%)`
    })
</script>

<!-- svelte-ignore  a11y_click_events_have_key_events -->
<!-- svelte-ignore  a11y_no_static_element_interactions -->
<div class="item" style="--shadow: {shadowColor};" title={track.url ? `Click to open ${new URL(track.url).hostname}` : `${track.name} - ${track.artistName}`} onclick={() => {
  if(browser && track.url) window.open(track.url, "_blank");
}} style:border-radius="var(--border-lg)" style:width={mobileQuery.current ? "90%" : "80%"} style:background-image="url('{track?.artwork?.url || DEFAULT_IMAGE_URL}')">
    <Row
        textWrap
        paddingLeftPx={20}
        justifyContent="flex-start"
        backgroundColor="alpha(from var(--background) / 60%)"
        additionalStyles="backdrop-filter: blur(10px); margin: 0;" widthPercent={100}>
        <img src={track?.artwork?.url || DEFAULT_IMAGE_URL} alt="album art" class="art" onerror={() => track.artwork.url = DEFAULT_IMAGE_URL}>
        <Column
            textAlign="left"
            textWrap
            justifyContent="flex-start" alignItems="flex-start" heightPx="fit" gapEm={0.33} widthPercent={mobileQuery.current ? 80 : 100}>
            {#if !mobileQuery.current}
                <Row textAlign="left" heightPx="fit" widthPx="fill" alignItems="space-between">
                    <p style:width="100%" class="font-bold">{index+1}. {track.name}</p>
                </Row>
                {:else}
                <p style:width="70%" class="font-bold">{track.name}</p>
            {/if}
            <h5 class="font-bold sub">{track.artistName}</h5>
            {#if track?.albumName}
                <p class="font-bold sub">{track.albumName}</p>
            {/if}
        </Column>
    </Row>
</div>


<style>
    :root {
        --padding: 1em;
    }

    .item {
        background-position: center;
        background-size: 110%;
        width: 80%;
        max-width: 80%;
        height: 100px;
        max-height: 100px;
        overflow: hidden;

        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        gap: var(--padding);

        border: none;
        outline: none;

        transition: all 0.5s;
        cursor: pointer;

        &:hover {
            transform: scale(1.05);
            box-shadow: 0 0 10px 10px var(--shadow);
        }

        &:not(:hover) {
            transform: scale(1);
            box-shadow: none;
        }
    }

    @media only screen and (max-width: 800px) {
        .item:hover {
            transform: scale(1);
        }
    }

    .art {
        height: calc(100% - var(--padding));
        aspect-ratio: 1/1;
        border-radius: var(--border-lg);
        border: 2px solid alpha(from var(--background-layer0) / 30%);
    }

    p,h5 {
        width: 80%;
        min-width: 0;
        overflow: hidden !important;
        white-space: nowrap !important;
        text-overflow: ellipsis !important;
    }
</style>
