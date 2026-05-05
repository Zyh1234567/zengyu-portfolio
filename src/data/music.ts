export interface Song {
  id: string;
  title: string;
  artist: string;
  cover: string;
  audio: string;
}

export const MUSIC_PLAYLIST: Song[] = [
  {
    id: "local-01",
    title: "the updater",
    artist: "TSUTCHIE",
    cover: "/music/covers/Tsutchie-Samurai Champloo Music Recored.jpg",
    audio: "/music/audio/TSUTCHIE - the updater.mp3"
  },
];
