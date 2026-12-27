import DuckyRadio from "#lib/DuckyRadio.js";
import {
  Components,
  EmbedContainerBuilder,
  SeparatorSpacings,
  ThumbnailSizes,
} from "discord-component-builder";
import { DEFAULT_IMAGE_URL } from "$app/env/public";
import type { RequestHandler } from "@sveltejs/kit";

export const GET: RequestHandler = async ({ url }) => {
  const radio = new DuckyRadio();
  let container = new EmbedContainerBuilder().setAccentColor(0xc39c34);

  if ((url.searchParams.get("pathname") || "").includes("history")) {
    const history = (await radio.getTrackHistory(null, null, 4)).slice(-3);
    container.addThumbnailAccessorySection(
      `## [Ducky Radio](https://${url.hostname})\nLast ${history.length} Song${history.length === 1 ? "" : "s"}`,
      new URL(DEFAULT_IMAGE_URL),
      ThumbnailSizes.MEDIUM,
    );

    container.addSeparator();

    container.addCollapsible(history.map(track => {
      return Components.collapsibleItem(`${decodeURIComponent(track.title)} - ${decodeURIComponent(track.artist)}`, [
        Components.thumbnailAccessorySection(`## ${track?.trackUrl ? `[${decodeURIComponent(track.title)}](${track.trackUrl})` : decodeURIComponent(track.title)}\n${decodeURIComponent(track.artist)}${track?.album ? ` **[ **${decodeURIComponent(track.album)}** ]**` : ""}\n\n-# Last played <t:${Math.floor(track.lastPlayedTimestamp / 1000)}:f> (<t:${Math.floor(track.lastPlayedTimestamp / 1000)}:R>)`, new URL(track?.imageUrl || DEFAULT_IMAGE_URL), ThumbnailSizes.LARGE),
      ]);
    }));

    container.addSeparator();
    container.addTextDisplay(`-# [View last 100 songs](https://${url.hostname}/history?limit=100) ⋅ Ducky Radio by [ducky](https://ducky.wiki)`)

  } else {
    const track = await radio.getCurrentTrack();
    container.addThumbnailAccessorySection(
      `## [Ducky Radio](https://${url.hostname})\nNow Playing`,
      new URL(DEFAULT_IMAGE_URL),
      ThumbnailSizes.MEDIUM,
    );

    container.addSeparator();

    container.addMediaGallery([
      Components.mediaGalleryItem(track?.imageUrl || DEFAULT_IMAGE_URL)
    ]);

    container.addSeparator(SeparatorSpacings.SMALL, false);

    if (track) {
      container.addTextDisplay(`## ${track?.trackUrl ? `[${decodeURIComponent(track.title)}](${track.trackUrl})` : decodeURIComponent(track.title)}\n${decodeURIComponent(track.artist)}${track?.album ? ` **[ **${decodeURIComponent(track.album)}** ]**` : ""}`);
      container.addSeparator(SeparatorSpacings.SMALL, false);
      container.addTextDisplay(`-# Was listening at <t:${Math.floor(track.lastPlayedTimestamp / 1000)}:t> ⋅ **${(track?.total_plays || 0).toLocaleString()}** total play${(track?.total_plays || 0) === 1 ? "" : "s"}`);
    } else container.addTextDisplay(`## Nothing is Playing\n-# Maybe the records will start spinning again soon?`);
    container.addSeparator();
    container.addTextDisplay(`-# [${url.hostname}](https://${url.hostname}) ⋅ Ducky Radio by [ducky](https://ducky.wiki)`)
  }

  return Response.json(container.buildLinkPreviewEmbed());
};
