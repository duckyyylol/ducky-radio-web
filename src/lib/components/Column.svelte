<!-- https://github.com/duckyyylol/DuckyLib/blob/main/src/lib/components/containers/Column.svelte -->
<script lang="ts">
    import type { Snippet } from "svelte";

    interface ColumnProps {
        children: Snippet;

        justifyContent?: "center" | "flex-start" | "flex-end" | "space-between";
        alignItems?: "center" | "flex-start" | "flex-end" | "space-between";
        textAlign?: "center" | "left" | "right" | "justify";
        gapEm?: number | "auto";
        textWrap?: boolean;
        flexWrap?: boolean;

        backgroundColor?: string | "transparent";

        borderRadiusPx?: number;
        widthPx?: number | "fill" | "fit";
        heightPx?: number | "fill" | "fit";
        widthPercent?: number;
        heightPercent?: number;

        marginPx?: number | "auto";
        marginRightPx?: number | "auto";
        marginLeftPx?: number | "auto";
        marginTopPx?: number | "auto";
        marginBottomPx?: number | "auto";

        paddingPx?: number | "auto";
        paddingRightPx?: number | "auto";
        paddingLeftPx?: number | "auto";
        paddingTopPx?: number | "auto";
        paddingBottomPx?: number | "auto";

        additionalStyles?: string | null;

        zIndex?: number | null;
    }

    const { children, textWrap = false, flexWrap = false, justifyContent = "center", alignItems = "center", textAlign = "center", gapEm = 1, backgroundColor = "transparent", borderRadiusPx = 0, widthPx = "fill", heightPx = "fill", widthPercent = 0, heightPercent = 0, marginBottomPx = 0, marginLeftPx = 0, marginRightPx = 0, marginTopPx = 0, paddingBottomPx = 0, paddingLeftPx = 0, paddingRightPx = 0, paddingTopPx = 0, paddingPx = 0, marginPx = 0, additionalStyles = null, zIndex = null }: ColumnProps = $props();
</script>

<div style="{`
width: ${widthPercent !== 0 ? `${widthPercent}%` : widthPx === "fill" ? "100%" : widthPx === "fit" ? "fit-content" : `${widthPx}px`};
height: ${heightPercent !== 0 ? `${heightPercent}%` : heightPx === "fill" ? "100%" : heightPx === "fit" ? "fit-content" : `${heightPx}px`};
text-wrap: ${textWrap ? "wrap" : "nowrap"};
display: flex;
flex-direction: column;
flex-wrap: ${flexWrap ? "wrap" : "nowrap"};
justify-content: ${justifyContent};
align-items: ${alignItems};
gap: ${gapEm === "auto" ? "auto" : `${gapEm}em`};
border-radius: ${borderRadiusPx}px;
text-align: ${textAlign};
${marginPx === 0 ? `
margin-left: ${marginLeftPx === "auto" ? "auto" : `${marginLeftPx}px`};
margin-right: ${marginRightPx === "auto" ? "auto" : `${marginRightPx}px`};
margin-bottom: ${marginBottomPx === "auto" ? "auto" : `${marginBottomPx}px`};
margin-top: ${marginTopPx === "auto" ? "auto" : `${marginTopPx}px`};
` : `margin: ${marginPx}px;`}
${paddingPx === 0 ? `
padding-left: ${paddingLeftPx === "auto" ? "auto" : `${paddingLeftPx}px`};
padding-right: ${paddingRightPx === "auto" ? "auto" : `${paddingRightPx}px`};
padding-bottom: ${paddingBottomPx === "auto" ? "auto" : `${paddingBottomPx}px`};
padding-top: ${paddingTopPx === "auto" ? "auto" : `${paddingTopPx}px`};
` : `padding: ${paddingPx}px;`}
background-color: ${backgroundColor.startsWith("--") ? `var(${backgroundColor})` : backgroundColor};
${additionalStyles ? additionalStyles : ""}
${zIndex ? `z-index: ${zIndex};` : ""}
`}">
    {@render children()}
</div>

<style>
    @import url("#lib/style/index.css");
</style>
