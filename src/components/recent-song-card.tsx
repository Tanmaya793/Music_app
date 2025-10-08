
"use client";

import Image from "next/image";
import type { Song } from "@/lib/data";
import { Card, CardContent, CardDescription, CardTitle } from "./ui/card";
import { Play } from "lucide-react";
import { usePlayer } from "@/hooks/use-player";

export function RecentSongCard({ song }: { song: Song }) {
  const { setPlaylist } = usePlayer();

  const handlePlay = () => {
    setPlaylist([song], song);
  };

  return (
    <div onClick={handlePlay} className="group relative block w-48 flex-shrink-0 cursor-pointer">
      <Card className="overflow-hidden transition-all duration-300 bg-secondary/20 hover:bg-secondary/40 hover:shadow-lg h-full hover:scale-105">
        <CardContent className="p-4 flex flex-col h-full">
          <div className="aspect-square relative">
            <Image
              src={song.coverImageUrl}
              alt={song.title}
              fill
              className="rounded-md object-cover"
              data-ai-hint="album cover"
            />
          </div>
          <div className="mt-4 flex-grow">
            <CardTitle className="text-base font-semibold truncate">{song.title}</CardTitle>
            <CardDescription className="mt-1 text-sm line-clamp-2">{song.artist}</CardDescription>
          </div>
        </CardContent>
      </Card>
      <div className="absolute bottom-24 right-6 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-300 group-hover:bottom-28">
        <div className="bg-primary text-primary-foreground p-3 rounded-full shadow-lg hover:scale-110 transition-transform">
          <Play className="h-6 w-6 fill-current" />
        </div>
      </div>
    </div>
  );
}
