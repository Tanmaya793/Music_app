"use client";

import { useState, useEffect } from "react";
import type { Song } from "@/lib/data";

function formatTime(seconds: number) {
  if (isNaN(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function TrackDuration({ song }: { song: Song }) {
  const [duration, setDuration] = useState<string | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.src = song.audioUrl;

    const handleMetadata = () => {
      setDuration(formatTime(audio.duration));
    };

    audio.addEventListener("loadedmetadata", handleMetadata);

    return () => {
      audio.removeEventListener("loadedmetadata", handleMetadata);
    };
  }, [song.audioUrl]);

  if (!duration) {
    return <span className="text-muted-foreground">...</span>;
  }

  return <>{duration}</>;
}
