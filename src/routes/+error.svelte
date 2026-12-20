<script lang="ts">
    import Column from "#lib/components/Column.svelte";
    import { page } from "$app/state";


</script>

<Column gapEm={2}>
    <h1 class="font-bold">Error {page.error?.status}</h1>
    <p class="font-normal">{page.error?.message || "There is no message here... Who knows what happened?"}</p>

    <h3 class="font-bold"><a href="/">&lt; Back to safety</a></h3>
</Column>

<style>
    h1 {
        font-size: 2em;
    }
</style>
