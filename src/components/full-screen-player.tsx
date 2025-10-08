
"use client";

import Image from "next/image";
import {
  ChevronDown,
  SkipBack,
  Play,
  Pause,
  SkipForward,
  Heart,
  Volume2,
  Volume1,
  VolumeX,
} from "lucide-react";
import { usePlayer } from "@/hooks/use-player";
import { Slider } from "@/components/ui/slider";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function FullScreenPlayer() {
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
    isFavourite,
    toggleFavourite,
    isFullScreen,
    closeFullScreenPlayer,
    volume,
    setVolume
  } = usePlayer();

  if (!currentSong) {
    return null;
  }

  const handleProgressChange = (value: number[]) => {
    seek(value[0]);
  };
  
  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0]);
  };

  const handleHeartClick = () => {
    if (currentSong) {
      toggleFavourite(currentSong);
    }
  };

  const songIsFavourite = currentSong ? isFavourite(currentSong) : false;
  
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <AnimatePresence>
      {isFullScreen && (
        <motion.div
          initial={{ opacity: 0, y: "100%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "100%" }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex flex-col bg-background p-4 sm:p-8"
        >
          <div className="flex justify-between items-center w-full">
            <Button variant="ghost" size="icon" onClick={closeFullScreenPlayer}>
              <ChevronDown className="h-6 w-6" />
            </Button>
            <div className="text-center">
              <p className="text-sm uppercase text-muted-foreground">Playing from playlist</p>
              <p className="font-bold">{currentSong.album}</p>
            </div>
            <div className="w-10"></div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-8 mt-4">
            <motion.div 
              className="relative w-full max-w-md aspect-square rounded-lg shadow-2xl overflow-hidden"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
            >
              <Image
                src={currentSong.coverImageUrl}
                alt={currentSong.title}
                fill
                className="object-cover"
                data-ai-hint="album cover"
              />
            </motion.div>

            <div className="w-full max-w-md text-center">
              <h2 className="text-3xl font-bold">{currentSong.title}</h2>
              <p className="text-lg text-muted-foreground">{currentSong.artist}</p>
            </div>
          </div>

          <div className="w-full max-w-md mx-auto flex flex-col gap-4 mb-8">
            <div className="flex items-center gap-2 w-full">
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

            <div className="flex items-center justify-between">
               <Button variant="ghost" size="icon" className="w-12" onClick={handleHeartClick}>
                  <Heart className={cn("h-6 w-6", songIsFavourite && "fill-red-500 text-red-500")}/>
                </Button>
              <div className="flex items-center gap-4">
                 <Button variant="ghost" size="icon" onClick={prevSong}>
                    <SkipBack className="h-8 w-8" />
                 </Button>
                 <Button
                    onClick={isPlaying ? pause : play}
                    className="bg-primary text-primary-foreground rounded-full w-20 h-20 hover:scale-105 transition-transform"
                    aria-label={isPlaying ? "Pause" : "Play"}
                 >
                    {isPlaying ? <Pause className="h-10 w-10 fill-current" /> : <Play className="h-10 w-10 fill-current" />}
                 </Button>
                 <Button variant="ghost" size="icon" onClick={nextSong}>
                    <SkipForward className="h-8 w-8" />
                 </Button>
              </div>
              <div className="flex items-center gap-2 w-28">
                <VolumeIcon className="h-5 w-5 text-muted-foreground" />
                <Slider
                    value={[volume]}
                    max={1}
                    step={0.01}
                    onValueChange={handleVolumeChange}
                    className="w-full"
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
