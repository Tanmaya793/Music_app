
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { onRecentlyPlayedUpdate } from "@/lib/music";
import type { Song } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { RecentSongCard } from "@/components/recent-song-card";
import { Skeleton } from "@/components/ui/skeleton";

export function RecentlyPlayedSection() {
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

  if (!user && !loading) {
    return null;
  }
  
  if (loading) {
      return (
        <div>
            <div className="flex justify-between items-baseline mb-4">
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-7 w-20" />
            </div>
            <div className="flex gap-6 mt-4 overflow-x-auto pb-4 no-scrollbar">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-48 flex-shrink-0">
                        <Skeleton className="w-full h-48" />
                        <Skeleton className="h-5 w-3/4 mt-4" />
                        <Skeleton className="h-4 w-1/2 mt-1" />
                    </div>
                ))}
            </div>
        </div>
      )
  }
  
  if (songs.length === 0) {
    return null;
  }

  return (
    <div>
      <div className="flex justify-between items-baseline mb-4">
        <h2 className="text-2xl font-bold tracking-tight">Recently Played</h2>
        <Link href="/collection/recently-played" passHref>
          <Button variant="link" className="text-sm font-semibold text-muted-foreground hover:text-foreground">
            Show all
          </Button>
        </Link>
      </div>
      <div className="flex gap-6 mt-4 overflow-x-auto pb-4 no-scrollbar">
        {songs.map((song) => (
          <RecentSongCard key={song.id} song={song} />
        ))}
      </div>
    </div>
  );
}
