
"use client";

import type { ReactNode } from "react";
import React, { createContext, useState, useContext, useRef, useEffect, useCallback } from "react";
import type { Song } from "@/lib/data";
import { updateFavouriteSongsInFirestore, getAllSongs, updateRecentlyPlayedInFirestore } from "@/lib/music";
import { useAuth } from "./auth-context";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

interface PlayerContextType {
  playlist: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  progress: number;
  isFullScreen: boolean;
  volume: number;
  setPlaylist: (songs: Song[], songToPlay?: Song) => void;
  play: () => void;
  pause: () => void;
  nextSong: () => void;
  prevSong: () => void;
  seek: (progress: number) => void;
  setVolume: (volume: number) => void;
  duration: number;
  closePlayer: () => void;
  openFullScreenPlayer: () => void;
  closeFullScreenPlayer: () => void;
  favouriteSongs: Song[];
  toggleFavourite: (song: Song) => void;
  isFavourite: (song: Song) => boolean;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [playlist, setPlaylistState] = useState<Song[]>([]);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [favouriteSongs, setFavouriteSongs] = useState<Song[]>([]);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [volume, setVolumeState] = useState(1);
  const { toast } = useToast();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  useEffect(() => {
    if (!user) {
        setFavouriteSongs([]);
        return;
    }

    const userDocRef = doc(db, "users-musicapp", user.uid);
    const unsubscribe = onSnapshot(userDocRef, async (doc) => {
        if (doc.exists()) {
            const userData = doc.data();
            const favouriteSongIds = userData.favouriteSongs || [];
            if (favouriteSongIds.length > 0) {
              const allSongs = await getAllSongs();
              const songMap = new Map(allSongs.map(s => [s.id, s]));
              const favs = favouriteSongIds.map((id:string) => songMap.get(id)).filter(Boolean) as Song[];
              setFavouriteSongs(favs);
            } else {
              setFavouriteSongs([]);
            }
        } else {
            setFavouriteSongs([]);
        }
    });

    return () => unsubscribe();
}, [user]);

  
  const nextSong = useCallback(() => {
    if (!currentSong || playlist.length === 0) return;
    const currentIndex = playlist.findIndex((s) => s.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % playlist.length;
    setCurrentSong(playlist[nextIndex]);
  },[currentSong, playlist]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setProgress(audio.currentTime);
    };
    
    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      nextSong();
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [nextSong]);

  useEffect(() => {
    if (currentSong && user) {
      updateRecentlyPlayedInFirestore(user.uid, currentSong);
    }
  }, [currentSong, user]);
  
  useEffect(() => {
    if (audioRef.current && currentSong) {
      if (isPlaying) {
        audioRef.current.src = currentSong.audioUrl;
        audioRef.current.play().catch(e => {
            if (e.name !== 'AbortError') {
                console.error("Playback error:", e)
            }
        });
      }
    } else if (!currentSong) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    }
  }, [isPlaying, currentSong]);

  const setVolume = useCallback((newVolume: number) => {
    setVolumeState(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  }, []);

  const setPlaylist = useCallback(async (songs: Song[], songToPlay?: Song) => {
    const song = songToPlay ?? songs[0];
    if (!song) return;
    
    const allSongs = await getAllSongs();
    const albumSongs = allSongs.filter(s => s.album === song.album);
    setPlaylistState(albumSongs);

    if (currentSong?.id === song.id) {
        if (isPlaying) {
            pause();
        } else {
            play();
        }
    } else {
        setCurrentSong(song);
        setIsPlaying(true);
    }
  }, [currentSong?.id, isPlaying]);

  const play = useCallback(() => {
    if (currentSong) {
      if(audioRef.current?.src !== currentSong.audioUrl) {
        audioRef.current!.src = currentSong.audioUrl;
      }
      audioRef.current?.play().catch(e => console.error("Playback error:", e));
      setIsPlaying(true);
    }
  },[currentSong]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setIsPlaying(false);
  },[]);

  const prevSong = useCallback(() => {
    if (!currentSong || playlist.length === 0) return;
    const currentIndex = playlist.findIndex((s) => s.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    setCurrentSong(playlist[prevIndex]);
  },[currentSong, playlist]);


  const seek = useCallback((newProgress: number) => {
    if (audioRef.current) {
        audioRef.current.currentTime = newProgress;
        setProgress(newProgress);
    }
  },[]);

  const closePlayer = useCallback(() => {
    setCurrentSong(null);
    setPlaylistState([]);
    setIsPlaying(false);
    setIsFullScreen(false);
  },[]);

  const openFullScreenPlayer = useCallback(() => setIsFullScreen(true),[]);
  const closeFullScreenPlayer = useCallback(() => setIsFullScreen(false),[]);


  const isFavourite = useCallback((song: Song) => {
    return favouriteSongs.some(favSong => favSong.id === song.id);
  }, [favouriteSongs]);

  const toggleFavourite = useCallback(async (song: Song) => {
    if (!user) {
        toast({
            title: "Login Required",
            description: "Please log in to save your favorite songs.",
            variant: "destructive",
        });
        return; 
    }

    let updatedFavourites: Song[];
    const songIsFavourite = isFavourite(song);

    if (songIsFavourite) {
      updatedFavourites = favouriteSongs.filter(favSong => favSong.id !== song.id);
    } else {
      updatedFavourites = [...favouriteSongs, song];
      toast({
        title: "Added to Favourites",
        description: `"${song.title}" has been added to your favourite songs.`,
      });
    }
    
    setFavouriteSongs(updatedFavourites);
    await updateFavouriteSongsInFirestore(user.uid, updatedFavourites);
  }, [favouriteSongs, isFavourite, user, toast]);

  return (
    <PlayerContext.Provider
      value={{
        playlist,
        currentSong,
        isPlaying,
        setPlaylist,
        play,
        pause,
        nextSong,
        prevSong,
        progress,
        seek,
        duration,
        closePlayer,
        favouriteSongs,
        toggleFavourite,
        isFavourite,
        isFullScreen,
        openFullScreenPlayer,
        closeFullScreenPlayer,
        volume,
        setVolume,
      }}
    >
      <audio ref={audioRef} />
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayerContext = () => {
  const context = useContext(PlayerContext);
  if (context === undefined) {
    throw new Error("usePlayerContext must be used within a PlayerProvider");
  }
  return context;
};
