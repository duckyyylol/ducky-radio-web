<script lang="ts">
    import { page } from "$app/state";
    import { onMount } from "svelte";
    import type { LayoutProps } from "./$types";
    import Column from "#lib/components/Column.svelte";
    import Header from "#lib/components/Header.svelte";

    let { children }: LayoutProps = $props();

    let container: HTMLDivElement;
    let loadingContainer: HTMLDivElement;

    function onresize() {
        try {
            const windowHeight = window.innerHeight;
            const rect = container.getBoundingClientRect();
            console.log(rect.height, windowHeight);
            container.style.height = `${windowHeight}px`;
            container.style.width = `${window.innerWidth}px`;
            width = window.innerWidth;
        } catch (e) {}
        // container.style.top = `calc((100vh / 2) - ${(container.getBoundingClientRect().height || 0) / 2}px)`;
    }

    let loadingText = $state(".");
    let loading = $state(true);
    let showSite = $state(false);

    let width = $state(0)

    onMount(() => {
      console.log("error", page?.error)
        let timeout = page?.error ? 1e2 : 7e2;

        onresize();

        window.addEventListener("resize", onresize);

        let step = timeout/3;

        setTimeout(() => {
          loadingText = ".";
          setTimeout(() => {
            loadingText += ".";
            setTimeout(() => {
              loadingText += ".";
            },step);
          },step);
        },step);

        loadingContainer.addEventListener("transitionend", () => {
          loadingContainer.style.display = "none"
          setTimeout(() => {
            showSite = true;
          }, timeout/2);
        });

        setTimeout(() => {
            loading = false;
        }, timeout);
    });
</script>

<svelte:head>
    <title>Ducky Radio</title>
    <link rel="icon" href="https://files.ducky.wiki/share/public_assets/ducky/icons/Ducky_Transparent_Square.png" />
    <link
        rel="discord:component-embed"
        type="application/json"
        href="https://{page.url.hostname}/api/metadata?pathname={page.url.pathname}"
    />
</svelte:head>

<div bind:this={loadingContainer} class="loading" style:opacity={loading ? 1 : 0} {onresize}>
    <Column heightPx="fill" widthPx="fill" alignItems="center" justifyContent="center">
        <p class="font-normal">Loading Ducky Radio</p>
        <h1 class="font-bold">{loadingText}</h1>
    </Column>
</div>
<div bind:this={container} style:overflow-y={showSite ? "scroll" : "hidden"} class="website" style:opacity={showSite ? 1 : 0}>
    <Header {width} pages={[
      {
        label: "Now Playing",
        url: "/",
        symbol: "music_note"
      },
      {
        label: "Queue",
        url: "/queue",
        symbol: "format_list_bulleted"
      },
      {
        label: "Track History",
        url: "/history",
        symbol: "history"
      },
      {
        label: "Docs",
        url: "https://docs.ducky.wiki/projects/ducky_radio",
        symbol: "description"
      },
      {
        label: "Overlays",
        url: "https://docs.ducky.wiki/projects/ducky_radio/overlays",
        symbol: "layers"
      },
      {
        label: "Source Code",
        url: "https://ducky.wiki/travel/github/radio",
        symbol: "code"
      }
    ]} />
    {@render children()}
</div>

<style>
    @import url("#lib/style/index.css");

    :global(body) {
        margin: 0;
        padding: 0;
        background-color: var(--background);
        color: var(--text);
    }

    :global(body,html) {
        height: 100%;
        box-sizing: border-box;
        overflow-x: hidden;
    }

    .website,
    .loading {
        position: relative;
        transition: all 0.5s;
        width: 100%;
        height: 100%;
        overflow-x: hidden;
        box-sizing: border-box;
    }

    .loading {
        overflow: hidden !important;
    }
</style>
