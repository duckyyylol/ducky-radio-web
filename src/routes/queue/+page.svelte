<script lang="ts">
    import type { CiderQueueResponse } from "#lib";
    import Column from "#lib/components/Column.svelte";
    import QueueItemDisplay from "#lib/components/QueueItemDisplay.svelte";
    import type { HistoricalTrack, Track } from "#lib/DuckyRadio.ts";
    import { onMount } from "svelte";

    async function fetchTrack(): Promise<Track | null> {
      let res = await (await fetch("/api/nowplaying")).json();

      if(res) res.title = decodeURIComponent(res.title);
      if(res) res.artist = decodeURIComponent(res.artist);
      if(res) res.album = decodeURIComponent(res.album);

      return res || null;
    }

    async function fetchHistoricalTrack(id: string): Promise<HistoricalTrack | null> {
      let res = await (await fetch(`/api/history/track/${id}`)).json();
      return res || null;
    }

    async function fetchQueue(): Promise<CiderQueueResponse | null> {
      let res = await (await fetch("/api/queue")).json();

      return res || null;
    }

    let currentTrack: Track | null = $state(null);
    let queue: CiderQueueResponse | null = $state(null);

    let isListeningOnCider = $state(false);
    let provider: string = $state("");

    onMount(async () => {
      currentTrack = await fetchTrack();
      queue = await fetchQueue();

      if(currentTrack) {
        const historical = await fetchHistoricalTrack(currentTrack.id);
        isListeningOnCider = (historical && historical.provider === "cider") ? true : false;
        provider = historical?.provider || "";
      } else isListeningOnCider = false;

      setInterval(async () => {
        currentTrack = await fetchTrack();
        queue = await fetchQueue();

        if(currentTrack) {
          const historical = await fetchHistoricalTrack(currentTrack.id);
          isListeningOnCider = (historical && historical.provider === "cider") ? true : false;
          provider = historical?.provider || "";
        } else isListeningOnCider = false;
      }, 3e3);
    })
</script>

{#if isListeningOnCider}
    <Column heightPx="fit" marginTopPx={30}>
        <h1 class="font-bold">Track Queue</h1>
        <p class="font-normal sub italic">May not be 100% accurate when autoplay is enabled.</p>
        {#each queue?.data?.items as track, index}
            <QueueItemDisplay track={track.track.attributes} nowPlaying={currentTrack} {index} />
        {/each}
    </Column>
    {:else}
    <Column>
        <h1 class="font-bold">The Queue is Not Available</h1>
        <p class="font-normal">The current track provider ({provider === "" ? "unknown" : provider}) is not supported on this page.</p>
    </Column>
{/if}
