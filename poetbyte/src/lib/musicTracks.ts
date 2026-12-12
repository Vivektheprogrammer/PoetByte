export interface MusicTrack {
  id: string;
  title: string;
  src: string;
  artist?: string;
  artistUrl?: string;
}

/**
 * Add new reading tracks here: drop the audio file into `public/audio/`
 * and append an entry to this list.
 */
export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'amberlight',
    title: 'Amberlight',
    src: '/audio/Amberlight.mp3',
    artist: 'Scott Buckley',
    artistUrl: 'https://www.scottbuckley.com.au/',
  },
  {
    id: 'home-was-you',
    title: 'Home Was You',
    src: '/audio/HomeWasYou.mp3',
    artist: 'Scott Buckley',
    artistUrl: 'https://www.scottbuckley.com.au/',
  },
  {
    id: 'memories-of-stone',
    title: 'Memories of Stone',
    src: '/audio/MemoriesOfStone.mp3',
    artist: 'Scott Buckley',
    artistUrl: 'https://www.scottbuckley.com.au/',
  },
];

/**
 * Picks a random track index, optionally avoiding the currently playing index.
 */
export function getRandomTrackIndex(excludeIndex?: number): number {
  if (MUSIC_TRACKS.length <= 1) return 0;
  let next = Math.floor(Math.random() * MUSIC_TRACKS.length);
  if (excludeIndex !== undefined && next === excludeIndex) {
    next = (next + 1 + Math.floor(Math.random() * (MUSIC_TRACKS.length - 1))) % MUSIC_TRACKS.length;
  }
  return next;
}
