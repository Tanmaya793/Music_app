
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { onRecentlyPlayedUpdate } from "@/lib/music";
import type { Song } from "@/lib/data";
import { SongList } from "@/components/song-list";
import { Skeleton } from "@/components/ui/skeleton";

export function RecentlyPlayed() {
  const { user } = useAuth();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setLoading(true);
      const unsubscribe = onRecentlyPlayedUpdate(user.uid, (recentlyPlayedSongs) => {
        setSongs(recentlyPlayedSongs);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
        setSongs([]);
        setLoading(false);
    }
  }, [user]);

  if (loading) {
    return (
        <div>
            <Skeleton className="h-12 w-full mb-2" />
            <Skeleton className="h-12 w-full mb-2" />
            <Skeleton className="h-12 w-full mb-2" />
            <Skeleton className="h-12 w-full" />
        </div>
    );
  }
  
  if (songs.length === 0) {
    return <p className="text-muted-foreground">No recently played songs found. Play some music to see it here!</p>;
  }

  return <SongList songs={songs} />;
}
