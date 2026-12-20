<script lang="ts">
    import { page } from "$app/state";
    import { MediaQuery } from "svelte/reactivity";
    import Row from "./Row.svelte";
    import Symbol from "./Symbol.svelte";

    interface Props {
        pages?: {
            label: string;
            url: string;
            symbol: string;
        }[];
        width: number;
    }

    const { pages = [], width }: Props = $props();

    const mobileQuery = new MediaQuery("max-width: 800px");
    const xsQuery = new MediaQuery("max-width: 400px");
</script>

<Row zIndex={3} backgroundColor="alpha(from var(--background-layer0) / 90%)" heightPx={60} justifyContent="space-between" paddingRightPx={30} paddingLeftPx={30} widthPx={width-60} additionalStyles={`
  position: sticky;
  top: 0;
  backdrop-filter: blur(20px);
  `}>
      <Row heightPx="fit" widthPx="fit" gapEm={0.5}>
          <a href="/"><img draggable="false" oncontextmenu={(e) => e.preventDefault()} src="https://files.ducky.wiki/share/public_assets/ducky/icons/Ducky_Transparent_Square.png" alt="ducky logo"></a>
          {#if !mobileQuery.current}
              <h3 class="font-bold"><a href="/">Ducky Radio</a></h3>
          {/if}
      </Row>
    <Row heightPx="fit" widthPx="fit" gapEm={mobileQuery.current ? 2 : 1}>
        {#each pages as p, i}
            {#if !mobileQuery.current}
                {#if i !== 0}
                    <p class="font-light sub" style:user-select="none">&bullet;</p>
                {/if}
            {/if}
            <a class:current={p.url === page.url.pathname} href="{p.url}" target="{p.url.startsWith("/") ? "_self" : "_blank"}">
                {#if mobileQuery.current}
                    <Symbol name={p.symbol} sizePx={xsQuery.current ? 20 : 28} inheritColor />
                    {:else}
                    <p class="font-normal">{p.label}</p>
                {/if}
            </a>
        {/each}
    </Row>
</Row>

<style>
    img {
        aspect-ratio: 1/1;
        user-select: none;
        height: 2em;
    }
</style>
