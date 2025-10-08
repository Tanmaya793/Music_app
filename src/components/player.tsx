
"use client";

import Image from "next/image";
import {
  SkipBack,
  Play,
  Pause,
  SkipForward,
  Heart,
  X,
  Maximize,
  Volume2,
  Volume1,
  VolumeX,
} from "lucide-react";
import { usePlayer } from "@/hooks/use-player";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}


export function Player() {
  const { 
    currentSong, 
    isPlaying, 
    play, 
    pause, 
    progress, 
    seek, 
    duration, 
    nextSong,
    prevSong,
    closePlayer,
    isFavourite,
    toggleFavourite,
    openFullScreenPlayer,
    volume,
    setVolume,
  } = usePlayer();

  if (!currentSong) {
    return null;
  }
  
  const handleProgressChange = (value: number[]) => {
    seek(value[0]);
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0]);
  }

  const handleHeartClick = () => {
    if (currentSong) {
      toggleFavourite(currentSong);
    }
  };

  const songIsFavourite = currentSong ? isFavourite(currentSong) : false;
  
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
        <Card className="rounded-none border-x-0 border-b-0 border-t bg-background/95 backdrop-blur-sm">
        <CardContent className="p-2 md:p-4">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center">
            <div className="flex items-center gap-4">
                <Image
                src={currentSong.coverImageUrl}
                alt={currentSong.title}
                width={64}
                height={64}
                className="rounded-md"
                data-ai-hint="album cover"
                />
                <div className="max-w-40">
                <p className="font-semibold truncate">{currentSong.title}</p>
                <p className="text-sm text-muted-foreground truncate">{currentSong.artist}</p>
                </div>
                <Button variant="ghost" size="icon" className="ml-2 hidden sm:inline-flex" onClick={handleHeartClick}>
                  <Heart className={cn("h-5 w-5", songIsFavourite && "fill-red-500 text-red-500")}/>
                </Button>
            </div>
            <div className="flex flex-col items-center justify-center gap-2">
                <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={prevSong}>
                  <SkipBack
                      className="h-6 w-6"
                  />
                </Button>
                <Button
                    onClick={isPlaying ? pause : play}
                    className="bg-primary text-primary-foreground rounded-full w-12 h-12 hover:scale-105 transition-transform"
                    aria-label={isPlaying ? "Pause" : "Play"}
                >
                    {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={nextSong}>
                  <SkipForward
                      className="h-6 w-6"
                  />
                </Button>
                </div>
                <div className="flex items-center gap-2 w-full max-w-md">
                <span className="text-xs text-muted-foreground">{formatTime(progress)}</span>
                <Slider 
                  value={[progress]} 
                  max={duration || 1} 
                  step={1} 
                  className="w-full"
                  onValueChange={handleProgressChange}
                />
                <span className="text-xs text-muted-foreground">{formatTime(duration)}</span>
                </div>
            </div>
            <div className="flex items-center justify-end gap-2">
               <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <VolumeIcon className="h-5 w-5" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-28 p-2" sideOffset={10}>
                        <Slider
                            defaultValue={[1]}
                            value={[volume]}
                            max={1}
                            step={0.01}
                            onValueChange={handleVolumeChange}
                        />
                    </PopoverContent>
                </Popover>
               <Button variant="ghost" size="icon" onClick={openFullScreenPlayer}>
                <Maximize className="h-5 w-5"/>
               </Button>
               <Button variant="ghost" size="icon" onClick={closePlayer}>
                <X className="h-5 w-5"/>
              </Button>
            </div>
            </div>
        </CardContent>
        </Card>
    </div>
  );
}
