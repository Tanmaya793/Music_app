
"use client";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getPlaylistById } from "@/lib/music";
import { PlayButton } from "@/components/play-button";
import { useAuth } from "@/context/auth-context";
import { useEffect, useState, useCallback } from "react";
import type { Playlist } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlayer } from "@/hooks/use-player";
import { SongList } from "./song-list";
import { onSnapshot, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { AddSongsDialog } from "./add-songs-dialog";

export function PlaylistContent({ playlistId }: { playlistId: string }) {
  const { user } = useAuth();
  const { favouriteSongs } = usePlayer();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPlaylist = useCallback(async () => {
    // No setLoading(true) here to avoid flickering on re-fetch
    try {
      const fetchedPlaylist = await getPlaylistById(playlistId, user?.uid);
      setPlaylist(fetchedPlaylist);
    } catch (error) {
      console.error("Error fetching playlist:", error);
      setPlaylist(null);
    } finally {
      setLoading(false);
    }
  }, [playlistId, user?.uid]);

  useEffect(() => {
    setLoading(true);
    fetchPlaylist();
  }, [fetchPlaylist]);

  useEffect(() => {
    if (!user?.uid || !playlistId) return;
    
    let unsubscribe: () => void;

    if (playlistId === 'favourite-songs') {
       const newCover = favouriteSongs.length > 0 ? favouriteSongs[favouriteSongs.length - 1].coverImageUrl : "https://d2py10ayqu2jji.cloudfront.net/post/default/favorite-song-2yly8p.jpg";
       setPlaylist(prev => ({
        ...(prev ?? {
          id: "favourite-songs",
          name: "Favourite Songs",
          description: "Your most loved tracks.",
          songs: [],
          coverImageUrl: newCover,
        }),
        songs: favouriteSongs,
        coverImageUrl: newCover
      }));
    } else {
        const playlistDocRef = doc(db, `users-musicapp/${user.uid}/playlists`, playlistId);
        unsubscribe = onSnapshot(playlistDocRef, (doc) => {
            if (doc.exists()) {
                fetchPlaylist();
            }
        });
    }
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [playlistId, favouriteSongs, user?.uid, fetchPlaylist]);

  const handleSongsAdded = () => {
    fetchPlaylist();
  }

  if (loading) {
    return (
        <div className="p-8">
          <header className="flex flex-col md:flex-row items-center gap-8">
            <Skeleton className="w-[250px] h-[250px] rounded-lg" />
            <div className="flex flex-col gap-4">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-16 w-96" />
              <Skeleton className="h-5 w-80" />
              <Skeleton className="h-5 w-20" />
            </div>
          </header>
          <div className="mt-8">
            <Skeleton className="h-14 w-14 rounded-full" />
            <div className="mt-8">
                <Skeleton className="h-12 w-full mb-2" />
                <Skeleton className="h-12 w-full mb-2" />
                <Skeleton className="h-12 w-full mb-2" />
                <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
    );
  }

  if (!playlist) {
    notFound();
  }

  const isUserPlaylist = playlist.description === 'Created by you' && playlistId !== 'favourite-songs';

  return (
      <div className="bg-background">
        <header className="flex flex-col md:flex-row items-center gap-8 p-8 bg-gradient-to-b from-accent/50 via-background/5 to-background">
          <Image
            src={playlist.coverImageUrl}
            alt={playlist.name}
            width={250}
            height={250}
            className="rounded-lg shadow-2xl aspect-square object-cover"
            data-ai-hint="album cover"
          />
          <div className="flex flex-col gap-4 text-center md:text-left">
            <p className="text-sm font-bold uppercase tracking-widest text-primary">Playlist</p>
            <h1 className="text-5xl md:text-8xl font-black tracking-tighter">{playlist.name}</h1>
            <p className="text-muted-foreground max-w-prose">{playlist.description}</p>
            <p className="text-sm font-medium">{playlist.songs.length} songs</p>
          </div>
        </header>
        <div className="p-8 -mt-8">
            <div className="flex items-center gap-4">
                {playlist.songs.length > 0 && <PlayButton songs={playlist.songs} />}
                {isUserPlaylist && (
                    <AddSongsDialog playlist={playlist} onSongsAdded={handleSongsAdded} />
                )}
            </div>
          <div className="mt-8">
            {playlist.songs.length > 0 ? (
                <div className="mt-6">
                    <SongList songs={playlist.songs} />
                </div>
            ) : (
              <p className="text-muted-foreground">This playlist is empty. Add some songs to get started!</p>
            )}
          </div>
        </div>
      </div>
  );
}
