import { BASE_URL, BRIDGE_BASE_URL } from "$app/env/private";

export enum Endpoints {
  TRACK_HISTORY = "/history",
  CURRENT_TRACK = "/music/nowplaying",
  CURRENT_TRACK_TITLE_PLAINTEXT = "/music/title",
  CURRENT_TRACK_ARTIST_PLAINTEXT = "/music/artist",
  GET_TRACK_BY_ID = "/music/tracks/{0}",
}

export interface Track {
  id: string;
  album: string;
  artist: string;
  genres: string[];
  imageUrl: string;
  lastPlayedTimestamp: number;
  title: string;
  total_plays: number;
  trackUrl: string;
}

export interface HistoricalTrack {
  hash: string;
  id: string;
  album: string;
  artist: string;
  title: string;
  imageUrl: string | null;
  lastPlayedTimestamp: number;
  trackUrl: string;
  genres: string[];
  provider: string;
  has_controls: boolean;
}

export interface StoredHistoricalTracks {
  [trackId: string]: HistoricalTrack;
}

export interface StoredTracks {
  [trackId: string]: Track;
}

export default class DuckyRadio {
  baseUrl: string;
  bridgeBaseUrl: string;

  constructor() {
    this.baseUrl = BASE_URL;
    this.bridgeBaseUrl = BRIDGE_BASE_URL;
  }

  async get<T>(
    endpoint: Endpoints,
    variables: (string | number | boolean)[] = [],
  ): Promise<T | null> {
    let url = `${endpoint.startsWith("/music") ? this.baseUrl : this.bridgeBaseUrl}${endpoint}`;
    if (variables.length > 0) {
      for (const v of variables) {
        url = url.replace("{0}", `${v}`);
      }
    }

    try {
      const res = await fetch(url);

      if (!res.ok) return null;

      let data: any = null;

      if ([Endpoints.CURRENT_TRACK_TITLE_PLAINTEXT, Endpoints.CURRENT_TRACK_ARTIST_PLAINTEXT].includes(endpoint)) {
        data = await res.text();
      } else data = await res.json();

      return data || null;
    } catch (e) {
      console.log("GET ERROR", e);
      return null;
    }
  }

  async getCurrentTrack(): Promise<Track | null> {
    return await this.get(Endpoints.CURRENT_TRACK);
  }

  async getTrackHistory(sort?: ((a: HistoricalTrack, b: HistoricalTrack) => number) | null, filter?: ((t: HistoricalTrack) => boolean) | null, limit?: number): Promise<HistoricalTrack[]> {
    let stored = await this.get<StoredHistoricalTracks>(Endpoints.TRACK_HISTORY);
    if (!stored) return [];

    let values = Object.values(stored).filter(t => t !== null);
    let toReturn = sort ? values : values.sort((a: HistoricalTrack, b: HistoricalTrack) => b.lastPlayedTimestamp - a.lastPlayedTimestamp);

    if (filter) toReturn = toReturn.filter(filter);
    if (sort) toReturn = toReturn.sort(sort);
    if (limit) toReturn = toReturn.slice(0, limit);

    return toReturn;
  }

  async _getAPITrackHistory(sort?: ((a: Track, b: Track) => number) | null, filter?: ((t: Track) => boolean) | null, limit?: number): Promise<Track[]> {
    let stored = await this.get<StoredTracks>(Endpoints.TRACK_HISTORY);
    if (!stored) return [];

    let values = Object.values(stored).filter(t => t !== null);
    let toReturn = sort ? values : values.sort((a: Track, b: Track) => b.lastPlayedTimestamp - a.lastPlayedTimestamp);

    if (filter) toReturn = toReturn.filter(filter);
    if (sort) toReturn = toReturn.sort(sort);
    if (limit) toReturn = toReturn.slice(0, limit);

    return toReturn;
  }

  async getCurrentTrackTitle(): Promise<string | null> {
    const title = await this.get<string>(Endpoints.CURRENT_TRACK_TITLE_PLAINTEXT);
    return title || null;
  }

  async getCurrentTrackArtist(): Promise<string | null> {
    const title = await this.get<string>(Endpoints.CURRENT_TRACK_ARTIST_PLAINTEXT);
    return title || null;
  }

  async _getTrackFromAPIHistory(id: string): Promise<Track | null> {
    const history = await this._getAPITrackHistory(null, t => t.id === id, 1);
    if (!history || history.length <= 0) return null;

    return history?.[0] || null;
  }

  async getTrackFromHistoryById(id: string): Promise<HistoricalTrack | null> {
    const history = await this.getTrackHistory(null, t => t.id === id, 1);
    if (!history || history.length <= 0) return null;

    return history?.[0] || null;
  }

  async getTotalPlays(id: string): Promise<number> {
    const track = await this._getTrackFromAPIHistory(id);
    if (!track) return 0;

    return track?.total_plays || 0;
  }
}
