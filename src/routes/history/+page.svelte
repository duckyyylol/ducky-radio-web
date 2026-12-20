<script lang="ts">
    import Column from "#lib/components/Column.svelte";
    import HistoricalTrackDisplay from "#lib/components/HistoricalTrackDisplay.svelte";
    import Row from "#lib/components/Row.svelte";
    import type { HistoricalTrack, Track } from "#lib/DuckyRadio.ts";
    import { page } from "$app/state";
    import { onMount } from "svelte";
    import { MediaQuery } from "svelte/reactivity";

    async function fetchTrackHistory(): Promise<HistoricalTrack[]> {
        let res: HistoricalTrack[] = await (
            await fetch(`/api/history?limit=${limit}`)
        ).json();

        if (res) {
            for (const r of res) {
                if (r?.title) r.title = decodeURIComponent(r.title);
                if (r?.artist) r.artist = decodeURIComponent(r.artist);
                if (r?.album) r.album = decodeURIComponent(r.album);
            }
        }

        return res || [];
    }

    async function fetchTrack(): Promise<Track | null> {
      let res = await (await fetch("/api/nowplaying")).json();

      if(res) res.title = decodeURIComponent(res.title);
      if(res) res.artist = decodeURIComponent(res.artist);
      if(res) res.album = decodeURIComponent(res.album);

      return res || null;
    }

    let tracks: HistoricalTrack[] = $state([]);
    let currentTrack: Track | null = $state(null);

    onMount(async () => {
        if(page.url.searchParams.has("limit") && !Number.isNaN(parseInt(page.url.searchParams.get("limit") || "-1"))) limit = parseInt(page.url.searchParams.get("limit") || "-1");

        currentTrack = await fetchTrack();
        tracks = await fetchTrackHistory();

        setInterval(async () => {
            tracks = await fetchTrackHistory();
        }, 10e3);

        setInterval(async () => {
            currentTrack = await fetchTrack();
        }, 3e3);
    });

    let mobileQuery = new MediaQuery("max-width: 800px");

    let limit = $state(5);
</script>

<Column textWrap gapEm={2} widthPercent={90} marginTopPx={30} marginBottomPx={30} marginLeftPx="auto" marginRightPx="auto" heightPx="fit">
        <h1 class="font-bold">
            {tracks.length > 0 ? `Last ${tracks.length.toLocaleString()} Song${tracks.length === 1 ? "" : "s"}` : `Limit: ${limit > 0 ? limit.toLocaleString() : "all"}`}
        </h1>
        {#if tracks.length > 0}
            <p class="font-normal sub">
                Click any song to view it directly, if it has a URL.
            </p>
            {:else}
            <p class="font-normal sub">
                Please wait for the track history to finish loading...
            </p>
        {/if}

        <Column textWrap gapEm={1} heightPx="fit">
            <h4 class="font-bold">Limit</h4>
            <Row flexWrap>
                <button disabled="{limit === 5}" data-anywidth onclick={async () => {
                  // tracks = [];
                  if(limit !== 5) {
                    limit=5;
                    tracks = await fetchTrackHistory();
                  }
                }} style:background-color="alpha(from goldenrod / 40%)" style:color="goldenrod"><h1 class="font-bold">Reset to 5</h1></button>
                <Row widthPx={mobileQuery.current ? "fill" : "fit"} heightPx="fit">
                    <button disabled="{limit < -1}" onclick={async () => {
                      if(limit > -1) {
                        // tracks = [];
                        limit = limit === 1 ? -1 : limit - 1;
                        if(limit === -1) tracks = [];
                        tracks = await fetchTrackHistory();
                      }
                    }} style:background-color="alpha(from indianred / 40%)" style:color="indianred"><h1 class="font-bold">-</h1></button>
                    <input type="text" name="limit" bind:value={() => limit, v => {
                      if(v === 0) limit = -1;
                    }} inputmode="none" disabled>
                    <button onclick={async () => {
                      // tracks = [];
                      limit+=1;
                      tracks = await fetchTrackHistory();
                    }} style:background-color="alpha(from springgreen / 40%)" style:color="springgreen"><h1 class="font-bold">+</h1></button>
                </Row>
                <button disabled="{limit === -1}" data-anywidth onclick={async () => {
                  if(limit !== -1) {
                    tracks = [];
                    limit=-1;
                    tracks = await fetchTrackHistory();
                  }
                }} style:background-color="alpha(from goldenrod / 40%)" style:color="goldenrod"><h1 class="font-bold">Unlimited</h1></button>
            </Row>
        </Column>

    {#if tracks.length > 0}
        <Column textWrap heightPx="fit" gapEm={1}>
            {#each tracks as track}
                <HistoricalTrackDisplay {track} nowPlaying={currentTrack} />
            {/each}
        </Column>
    {:else}
        <h1 class="font-bold">Loading Track History</h1>
        <p class="font-bold">...</p>
    {/if}
</Column>

<style>
    @import url("#lib/style/index.css");

    button,input[type="text"] {
        border: 2px solid var(--background-layer0);
        background-color: var(--background-layer1);
        color: var(--text);
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        width: 3em;
        border-radius: var(--border-md);
        aspect-ratio: 1/1;
        text-align: center;
        font-weight: 700;

        &[data-anywidth] {
            width: auto;
            aspect-ratio: inherit;
            font-size: 0.5em;
            padding: 1em 2em;
        }
    }

    button {
        transition: all 0.5s;

        &:not(:disabled):hover {
            filter: brightness(1.1);
            transform: scale(1.1);
            cursor: pointer;
        }

        &:disabled {
            filter: grayscale(0.5);
            opacity: 0.4;
            cursor: not-allowed;
        }
    }

    input[type="text"] {
        font-size: 1.33em;
        width: calc(3em - 1.2em);
    }
</style>
