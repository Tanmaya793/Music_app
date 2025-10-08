
"use client";
import { Clock, Music, Play } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Song } from "@/lib/data";
import { usePlayer } from "@/hooks/use-player";
import Image from "next/image";
import { cn } from "@/lib/utils";

function formatTime(seconds: number) {
  if (isNaN(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function SongList({ songs }: { songs: Song[] }) {
  const { setPlaylist, currentSong, isPlaying } = usePlayer();

  const handlePlay = (song: Song) => {
    setPlaylist(songs, song);
  };

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-none">
          <TableHead className="w-12 text-center">#</TableHead>
          <TableHead>Title</TableHead>
          <TableHead className="hidden md:table-cell">Album</TableHead>
          <TableHead className="text-right">
            <Clock className="h-4 w-4 inline-block" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {songs.map((song, index) => {
          const isActive = song.id === currentSong?.id;
          const isSongPlaying = isActive && isPlaying;

          return (
            <TableRow
              key={song.id}
              className="group cursor-pointer border-none hover:bg-accent/50"
              onClick={() => handlePlay(song)}
              onKeyDown={(e) => e.key === 'Enter' && handlePlay(song)}
              tabIndex={0}
              aria-label={`Play ${song.title} by ${song.artist}`}
              data-state={isActive ? "selected" : "none"}
            >
              <TableCell className="relative text-center text-muted-foreground">
                <span className={cn("group-hover:hidden", isSongPlaying && "hidden")}>{index + 1}</span>
                <Play className={cn("h-4 w-4 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hidden group-hover:block fill-current text-foreground", isSongPlaying && "hidden group-hover:hidden")} />
                {isSongPlaying && <Music className="h-4 w-4 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary" />}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-4">
                  <Image src={song.coverImageUrl} alt={song.title} width={40} height={40} className="rounded" data-ai-hint="album cover"/>
                  <div>
                    <div className={cn("font-medium text-foreground", isActive && 'text-primary')}>{song.title}</div>
                    <div className="text-sm text-muted-foreground">{song.artist}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell text-muted-foreground">{song.album}</TableCell>
              <TableCell className="text-right text-muted-foreground">
                {formatTime(song.duration)}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  );
}
