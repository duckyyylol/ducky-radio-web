<script lang="ts">
    import { DEFAULT_IMAGE_URL } from "$app/env/public";
    import Column from "#lib/components/Column.svelte";
    import type { Track } from "#lib/DuckyRadio.ts";
    import { onMount } from "svelte";
    import Row from "#lib/components/Row.svelte";

    import { FastAverageColor } from "fast-average-color";
    import { MediaQuery } from "svelte/reactivity";
    import Symbol from "#lib/components/Symbol.svelte";
    import { browser } from "$app/env";

    let hero: HTMLImageElement;

    let track: Track | null = $state(null);

    const color = new FastAverageColor();

    let mode: "none" | "spin" | "in" | "out" = $state("none");

    function switchSongAnimation() {
        mode = "out";
        hero.style.boxShadow = "none";

      setTimeout(() => {
        mode = "in";
        setTimeout(() => {
          mode = track ? "spin" : "none";
          if(!mobileQuery.current) hero.style.boxShadow = track ? `0 0 20px 20px ${color.getColor(hero).hex}` : "0 0 20px 20px var(--accent-op10)"
        },1500);
      }, 1200);

    }

    async function fetchTrack(): Promise<Track | null> {
      let res = await (await fetch("/api/nowplaying")).json();

      if(res) res.title = decodeURIComponent(res.title);
      if(res) res.artist = decodeURIComponent(res.artist);
      if(res) res.album = decodeURIComponent(res.album);

      return res || null;
    }

    let trackId: string | null = $state(null);

    onMount(async () => {
      let i = 0;

      track = await fetchTrack();
      if(track) mode = "spin";

      hero.addEventListener("load", async () => {
        // const box = hero.getBoundingClientRect();
        // hero.style.width = `${box.height}px`;
        if(!mobileQuery.current) hero.style.boxShadow = track ? `0 0 30px 30px ${(await color.getColorAsync(track?.imageUrl || DEFAULT_IMAGE_URL)).hex}33` : "0 0 20px 20px var(--accent-op10)"
      })

      // hero.addEventListener("resize", async () => {
      //   // const box = hero.getBoundingClientRect();
      //   // hero.style.width = `${box.height}px`;
      //   hero.style.boxShadow = track ? `0 0 30px 30px ${(await color.getColorAsync(track?.imageUrl || DEFAULT_IMAGE_URL)).hex}33` : "0 0 20px 20px var(--accent-op10)"
      // })

      setInterval(async () => {
        i = i === 0 ? 1 : 0;
        let spread = i === 0 ? 40 : 20;
        if(hero && hero?.style && !mobileQuery.current) hero.style.boxShadow = track ? `0 0 ${spread*1.2}px ${spread}px ${(await color.getColorAsync(track?.imageUrl || DEFAULT_IMAGE_URL)).hex}33` : `0 0 ${spread}px ${spread*2}px var(--accent-op10)`
      },2e3);

      setInterval(async () => {
        let newTrack = await fetchTrack();
        if(trackId !== newTrack?.id) {
          if(trackId !== null) switchSongAnimation();
            trackId = newTrack?.id || null;
          setTimeout(() => {
            track = newTrack;
          },1000)
        } else {
          track = newTrack;
          if(track) mode = "spin";
        }

        time = Date.now();
      },3e3);
    });

    function aiNotice() {
      confirm("This site was fully made by one human.\n\nAbsolutely no generative AI was involved in the creation of this site, or the Ducky Radio system. The source code for both are available under MIT license on my GitHub @duckyyylol/ducky-radio-web\n\nOpen repository page in a new tab?") && browser ? window.open("https://github.com/duckyyylol/ducky-radio-web", "_blank") : null;
    }

    const mobileQuery = new MediaQuery("max-width: 800px");

    const formatter = new Intl.DateTimeFormat("en-US", {timeStyle: "short", timeZone: "America/New_York"});

    let time = $state(Date.now());
</script>

<div class="background" style:opacity={["in", "spin", "none"].includes(mode) ? 0.1 : 0} style:background-image="url('{track?.imageUrl || DEFAULT_IMAGE_URL}')" style:filter="blur(20px)"></div>
<Column widthPercent={mobileQuery.current ? 80 : 70} textWrap marginTopPx={mobileQuery.current ? 0 : 50} additionalStyles={`backdrop-filter: blur(20px); border: 2px solid alpha(from var(--background-layer1) / 50%);${mobileQuery.current ? " border-radius: 0 0 16px 16px;" : ""} transition: all 1s;`} justifyContent="space-between" { ...{paddingBottomPx: 30, paddingLeftPx: 40, paddingTopPx: 40, paddingRightPx: 40 } } borderRadiusPx={mobileQuery.current ? 0 : 16} gapEm={3} heightPx="fit" backgroundColor="alpha(from var(--background-layer0) / 10%)" marginRightPx="auto" marginLeftPx="auto">

    <Row heightPx="fit" justifyContent="space-between">
        <p class="font-bold">{(mode === "out" || mode === "in") ? "Switching Tracks" : mode === "spin" ? "Now Playing" : "It's an Empty Jukebox..."}</p>
        <p class="font-bold">{formatter.format(time)}</p>
    </Row>

    <img draggable="false" loading="eager" oncontextmenu={(e) => e.preventDefault()} bind:this={hero} alt="Album Art" class="hero" data-mode={mode} src={track?.imageUrl || DEFAULT_IMAGE_URL} />
    <Column widthPercent={mobileQuery.current ? 100 : 70} heightPx="fit" alignItems="flex-start" gapEm={3} additionalStyles={`
      transition: all 1s;
      opacity: ${["in", "spin", "none"].includes(mode) ? 1 : 0};
      `}>
        <Column heightPx="fit" alignItems="flex-start">
            {#if track}
                <h1 class="font-bold">{track.title}</h1>
                <h3 class="font-bold">{track.artist}{track?.album && track.album !== "" && !mobileQuery.current ? ` [${track.album}]` : ""}</h3>
                {#if track.album && track.album !== "" && mobileQuery.current}
                    <p class="font-normal">{track.album}</p>
                {/if}
                <!-- <button onclick={() => switchSongAnimation(track as Track)}>switch</button> -->
                {:else}
                <h1 class="font-bold">Nothing is Playing...</h1>
            {/if}
        </Column>
        <!-- svelte-ignore a11y_mouse_events_have_key_events -->
        <Column heightPx="fit" alignItems="flex-start" gapEm={2}>
            <Row heightPx="fit" justifyContent="space-between" widthPercent={100}>
                <p class="font-normal"><span class="font-bold">{(track?.total_plays || 0).toLocaleString()}</span> total play{(track?.total_plays || 0) === 1 ? "" : "s"}</p>
                {#if track?.trackUrl}
                    <p class="font-normal" style:text-wrap="no-wrap" style:width="auto"><a href={track?.trackUrl || "/"} target={track?.trackUrl ? "_blank" : "_self"}>View Track Externally</a></p>
                    {:else}

                    <p class="font-normal">🔒 Track is private.</p>
                {/if}
            </Row>
            <p class="font-light italic">Listening since {formatter.format(track?.lastPlayedTimestamp)}</p>
        </Column>
    </Column>

    <!-- svelte-ignore a11y_invalid_attribute -->
    <a href="#" onclick={aiNotice} style:user-select="none">
        <Row heightPx={20} marginTopPx={30} gapEm={0.66} additionalStyles="opacity: 0.4;">
            <span class="sub"><Symbol inheritColor name="wand_stars" sizePx={18}></Symbol></span>
            <p class="font-normal sub">AI-free</p>
        </Row>
    </a>
</Column>

<style>
    @import url("#lib/style/index.css");

    .background {
        transition: all 1s;
        position: absolute;
        top: 0;
        left: 0;
        z-index: -1;
        width: 100vw;
        height: 150%;
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
    }

    .l0,.l1 {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        aspect-ratio: 16/9;
        height: auto;
        border-radius: var(--border-lg);
    }

    .l0 {
        width: 500px;
        background: var(--background-layer0);
    }

    .l1 {
        width: 400px;
        background: var(--background-layer1);
    }

    @keyframes spin {
        from {
            transform: rotate(0deg);
        }
        to {
            transform: rotate(360deg);
        }
    }

    @keyframes out {
        from {
            transform: scale(1);
            opacity: 1;
        }

        to {
            transform: scale(0.6) rotate(-270deg);
            opacity: 0;
        }
    }

    @keyframes in {
        from {
            transform: scale(0.6) rotate(-270deg);;
            opacity: 0;
        }

        to {
            transform: scale(1) rotate(0deg);
            opacity: 1;
        }

    }


    [data-mode="none"] {
        transition: all 1.5s;
        animation: none;
    }


    [data-mode="spin"] {
        transition: all 1.5s;
        animation: 10s spin linear infinite;
    }


    [data-mode="in"] {
        animation-name: in;
        animation-duration: 1.5s;
        animation-timing-function: ease-in-out;
        animation-fill-mode: forwards;
    }


    [data-mode="out"] {
        animation-name: out;
        animation-duration: 1s;
        animation-timing-function: ease-in-out;
        animation-fill-mode: forwards;
    }

    .hero {
        transition: box-shadow 2s;
        height: 300px;
        width: auto;
        border-radius: 1000px;
        border: 2px solid var(--background-layer1);
        z-index: 4;
        aspect-ratio: 1/1 !important;
        overflow: auto;
        box-sizing: border-box;
    }

    h1,h2,h3,p,a {
        z-index: 6;
        text-wrap: wrap;
        text-align: left;
    }
</style>
