import Image from "next/image";
import Link from "next/link";
import type { Playlist } from "@/lib/data";
import { Card, CardContent, CardDescription, CardTitle } from "./ui/card";
import { Play } from "lucide-react";

export function AlbumCard({ playlist }: { playlist: Playlist }) {
  return (
    <Link href={`/playlist/${playlist.id}`} className="group relative block w-48 flex-shrink-0">
      <Card className="overflow-hidden transition-all duration-300 bg-secondary/20 hover:bg-secondary/40 hover:shadow-lg h-full hover:scale-105">
        <CardContent className="p-4 flex flex-col h-full">
          <div className="aspect-square relative">
            <Image
              src={playlist.coverImageUrl}
              alt={playlist.name}
              fill
              className="rounded-md object-cover"
              data-ai-hint="album cover"
            />
          </div>
          <div className="mt-4 flex-grow">
            <CardTitle className="text-base font-semibold truncate">{playlist.name}</CardTitle>
            <CardDescription className="mt-1 text-sm line-clamp-2">{playlist.description}</CardDescription>
          </div>
        </CardContent>
      </Card>
      <div className="absolute bottom-24 right-6 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-300 group-hover:bottom-28">
        <div className="bg-primary text-primary-foreground p-3 rounded-full shadow-lg hover:scale-110 transition-transform">
          <Play className="h-6 w-6 fill-current" />
        </div>
      </div>
    </Link>
  );
}
