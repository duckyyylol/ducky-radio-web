export interface CiderQueueTrackAttributes {
  albumArtistName: string;
  albumName: string;
  artistName: string;
  artistUrl: string;
  artwork: {
    bgColor: string;
    hasP3: boolean;
    height: number;
    textColor1: string;
    textColor2: string;
    textColor3: string;
    textColor4: string;
    url: string;
    width: number;
  };
  audioLocale: string;
  audioTraits: string[];

  composerName: string;
  discNumber: number;
  durationInMillis: number;
  genreNames: string[];
  hasLyrics: boolean;
  hasTimeSyncedLyrics: boolean;
  inFavorites: boolean;
  isAppleDigitalMaster: boolean;
  isMasteredForItunes: boolean;
  isVocalAttenuationAllowed: boolean;
  isrc: string;
  name: string;
  playParams: {
    id: string;
    kind: string;
  };
  previews: {
    url: string;
  }[];
  releaseDate: string;
  trackNumber: number;
  url: string;
}

export interface CiderQueueTrack {
  id: string;
  type: string;
  href: string;
  attributes: CiderQueueTrackAttributes;
}

export interface CiderQueueItem {
  track: CiderQueueTrack;
  source: string;

}

export interface CiderQueueResponse {
  data: {
    items: CiderQueueItem[];
    position: number;
  } | null;
  meta: {
    offset: number;
    limit: number;
    total: number;
  }
}
