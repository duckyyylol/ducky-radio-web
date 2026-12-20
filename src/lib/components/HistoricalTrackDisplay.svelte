<script lang="ts">
    import type { HistoricalTrack, Track } from "#lib/DuckyRadio.ts";
    import { MediaQuery } from "svelte/reactivity";
    import Row from "./Row.svelte";
    import { DEFAULT_IMAGE_URL } from "$app/env/public";
    import Column from "./Column.svelte";
    import { browser } from "$app/env";
    import { FastAverageColor } from "fast-average-color";
    import { onMount } from "svelte";

    const color = new FastAverageColor();

    interface Props {
      track: HistoricalTrack;
      nowPlaying: Track | null;
    }

    let { track, nowPlaying }: Props = $props();

    let mobileQuery = new MediaQuery("max-width: 800px");
    const formatter = new Intl.DateTimeFormat("en-US", {timeStyle: "short", dateStyle: "short", timeZone: "America/New_York"});

    let shadowColor = $state("var(--accent-op10)");

    onMount(async () => {
      shadowColor = `alpha(from ${(await color.getColorAsync(track?.imageUrl || DEFAULT_IMAGE_URL)).hex} / 20%)`
    })
</script>

<!-- svelte-ignore  a11y_click_events_have_key_events -->
<!-- svelte-ignore  a11y_no_static_element_interactions -->
<div class="item" style="--shadow: {shadowColor};" title={track.trackUrl ? `Click to open ${new URL(track.trackUrl).hostname}` : `${track.title} - ${track.artist}`} onclick={() => {
  if(browser && track.trackUrl) window.open(track.trackUrl, "_blank");
}} style:border-radius="var(--border-lg)" style:width={mobileQuery.current ? "90%" : "80%"} style:background-image="url('{track.imageUrl || DEFAULT_IMAGE_URL}')">
    <Row
        textWrap
        paddingLeftPx={20}
        justifyContent="flex-start"
        backgroundColor="alpha(from var(--background) / 60%)"
        additionalStyles="backdrop-filter: blur(10px); margin: 0;" widthPercent={100}>
        <img src={track?.imageUrl || DEFAULT_IMAGE_URL} alt="album art" class="art" onerror={() => track.imageUrl = DEFAULT_IMAGE_URL}>
        <Column
            textAlign="left"
            textWrap
            justifyContent="flex-start" alignItems="flex-start" heightPx="fit" gapEm={0.33} widthPercent={mobileQuery.current ? 80 : 100}>
            {#if !mobileQuery.current}
                <Row textAlign="left" heightPx="fit" widthPx="fill" alignItems="space-between">
                    <p style:width="100%" class="font-bold">{track.title}</p>
                    <h5 style:width="100%" style:padding-right="20px" style:text-align="right" class="font-bold">Last played {formatter.format(track.lastPlayedTimestamp)}</h5>
                </Row>
                {:else}
                <p style:width="70%" class="font-bold">{track.title}</p>
            {/if}
            <h5 class="font-bold sub">{track.artist}</h5>
            {#if track?.album && ((!nowPlaying || nowPlaying.id !== track.id))}
                <p class="font-bold sub">{track.album}</p>
            {/if}

            {#if nowPlaying?.id === track.id}
                <h5 class="font-bold">Now Playing</h5>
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
