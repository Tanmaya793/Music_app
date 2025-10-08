
import { getPlaylists } from "./music";

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  coverImageUrl: string;
  audioUrl: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  songs: Song[];
  coverImageUrl: string;
}

export let songs: Song[] = [];
export let playlists: Playlist[] = [];

getPlaylists().then(({ allPlaylists, allSongs }) => {
  playlists = allPlaylists;
  songs = allSongs;
});
