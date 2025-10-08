"use client";

import { Play } from "lucide-react";
import { Button } from "./ui/button";
import { usePlayer } from "@/hooks/use-player";
import type { Song } from "@/lib/data";

export function PlayButton({ songs }: { songs: Song[] }) {
  const { setPlaylist } = usePlayer();
  
  const handlePlay = () => {
    setPlaylist(songs);
  };
  
  return (
    <Button 
      onClick={handlePlay} 
      size="lg" 
      className="rounded-full w-14 h-14 p-0 bg-primary hover:bg-primary/90 hover:scale-105 transition-transform"
      aria-label="Play Playlist"
    >
      <Play className="h-7 w-7 text-primary-foreground fill-primary-foreground" />
    </Button>
  );
}
