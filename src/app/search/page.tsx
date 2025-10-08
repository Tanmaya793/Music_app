
"use client";

import { useState, useTransition, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { SongList } from "@/components/song-list";
import { getAllSongs } from "@/lib/music";
import type { Song } from "@/lib/data";
import { Search as SearchIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AppLayout } from "@/components/app-layout";

export default function SearchPage() {
  const [isPending, startTransition] = useTransition();
  const [allSongs, setAllSongs] = useState<Song[]>([]);
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchSongs = async () => {
      setLoading(true);
      const songs = await getAllSongs();
      setAllSongs(songs);
      setLoading(false);
    };
    fetchSongs();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    startTransition(() => {
      if (!term.trim()) {
        setResults([]);
        return;
      }
      const filteredSongs = allSongs.filter(
        (song) =>
          song.title.toLowerCase().includes(term.toLowerCase()) ||
          song.artist.toLowerCase().includes(term.toLowerCase()) ||
          song.album.toLowerCase().includes(term.toLowerCase())
      );
      setResults(filteredSongs);
    });
  };

  return (
    <AppLayout>
      <div className="p-4 sm:p-6 md:p-8">
        <div className="relative max-w-sm">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Songs, artists, albums..."
            onChange={handleSearch}
            className="pl-10"
          />
        </div>

        <div className="mt-8">
          {loading ? (
              <div>
                  <Skeleton className="h-12 w-full mb-2" />
                  <Skeleton className="h-12 w-full mb-2" />
                  <Skeleton className="h-12 w-full mb-2" />
                  <Skeleton className="h-12 w-full" />
              </div>
          ) : isPending ? (
            <p className="text-muted-foreground">Searching...</p>
          ) : results.length > 0 ? (
            <SongList songs={results} />
          ) : searchTerm.trim() ? (
              <p className="text-muted-foreground">No results found.</p>
          ) : (
            <p className="text-muted-foreground">
              Search for your favorite music.
            </p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
