import DuckyRadio, { type HistoricalTrack, type Track } from "#lib/DuckyRadio.ts"
import type { RequestHandler } from "@sveltejs/kit";

const decode = (str: string): string => decodeURIComponent(str);

export const GET: RequestHandler = async ({url}) => {
  const radio = new DuckyRadio();
  let sorts = ["lastplayed-newest", "lastplayed-oldest", "totalplays-ascending", "totalplays-descending", "title-ascending", "title-descending"];
  let sort: ((a: HistoricalTrack, b: HistoricalTrack) => number) | null = null;
  let sortParam = url.searchParams.get("sort") || null;
  if (sortParam && sorts.includes(sortParam.toLowerCase())) {
    switch (sortParam.toLowerCase()) {
      case "lastplayed-newest": {
        sort = (a, b) => b.lastPlayedTimestamp - a.lastPlayedTimestamp
        break;
      }

      case "lastplayed-oldest": {
        sort = (a, b) => a.lastPlayedTimestamp - b.lastPlayedTimestamp
        break;
      }

      case "title-ascending": {
        sort = (a, b) => decode(a.title).localeCompare(decode(b.title))
        break;
      }

      case "title-descending": {
        sort = (a, b) => decode(b.title).localeCompare(decode(a.title))
        break;
      }
    }
  }

  let limit: number | null = (url.searchParams.has("limit") && parseInt(url.searchParams.get("limit") || "-1") !== -1 && !Number.isNaN(parseInt(url.searchParams.get("limit") || "0"))) ? parseInt(url.searchParams.get("limit") || "0") : null;

  let history = limit ? await radio.getTrackHistory(sort, null, limit) : await radio.getTrackHistory(sort, null);

  return Response.json(history);
}
