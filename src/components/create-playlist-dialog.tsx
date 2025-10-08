
"use client";

import { useState, useEffect, type ReactNode } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { getAllSongs } from "@/lib/music";
import type { Song } from "@/lib/data";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { saveUserPlaylist } from "@/lib/music";

const playlistSchema = z.object({
  name: z.string().min(1, "Playlist name is required."),
  songIds: z.array(z.string()).min(1, "Select at least one song."),
});

type PlaylistFormData = z.infer<typeof playlistSchema>;

interface CreatePlaylistDialogProps {
  children: ReactNode;
  onPlaylistCreated: () => void;
}

export function CreatePlaylistDialog({ children, onPlaylistCreated }: CreatePlaylistDialogProps) {
  const [open, setOpen] = useState(false);
  const [songs, setSongs] = useState<Song[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm<PlaylistFormData>({
    resolver: zodResolver(playlistSchema),
    defaultValues: {
      name: "",
      songIds: [],
    },
  });

  useEffect(() => {
    async function fetchSongs() {
      const allSongs = await getAllSongs();
      setSongs(allSongs);
    }
    fetchSongs();
  }, []);

  const filteredSongs = songs.filter(
    (song) =>
      song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onSubmit = async (data: PlaylistFormData) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create a playlist.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      await saveUserPlaylist(user.uid, data.name, data.songIds);
      toast({
        title: "Success",
        description: `Playlist "${data.name}" created.`,
      });
      onPlaylistCreated();
      form.reset();
      setOpen(false);
    } catch (error) {
       toast({
        title: "Error",
        description: "Failed to create playlist.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Playlist</DialogTitle>
          <DialogDescription>
            Give your new playlist a name and add some songs.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Playlist Name</Label>
            <Input
              id="name"
              {...form.register("name")}
              className="mt-1"
              placeholder="My Awesome Playlist"
            />
            {form.formState.errors.name && (
              <p className="text-red-500 text-sm mt-1">{form.formState.errors.name.message}</p>
            )}
          </div>

          <div>
             <Label>Select Songs</Label>
             <Input
                placeholder="Search songs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="my-2"
            />
            <ScrollArea className="h-60 rounded-md border p-4">
                <Controller
                    name="songIds"
                    control={form.control}
                    render={({ field }) => (
                        <div className="space-y-2">
                        {filteredSongs.map((song) => (
                            <div key={song.id} className="flex items-center space-x-2">
                                <Checkbox
                                    id={song.id}
                                    checked={field.value.includes(song.id)}
                                    onCheckedChange={(checked) => {
                                        const newValue = checked
                                        ? [...field.value, song.id]
                                        : field.value.filter((id) => id !== song.id);
                                        field.onChange(newValue);
                                    }}
                                />
                                <Label htmlFor={song.id} className="w-full">
                                    {song.title} - {song.artist}
                                </Label>
                            </div>
                        ))}
                        </div>
                    )}
                />
            </ScrollArea>
             {form.formState.errors.songIds && (
              <p className="text-red-500 text-sm mt-1">{form.formState.errors.songIds.message}</p>
            )}
          </div>
          
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create Playlist</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
