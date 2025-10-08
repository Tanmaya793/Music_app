
"use client";

import { useState, useEffect } from "react";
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
import { getAllSongs, addSongsToPlaylist } from "@/lib/music";
import type { Song, Playlist } from "@/lib/data";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle } from "lucide-react";

const addSongsSchema = z.object({
  songIds: z.array(z.string()).min(1, "Select at least one song."),
});

type AddSongsFormData = z.infer<typeof addSongsSchema>;

interface AddSongsDialogProps {
  playlist: Playlist;
  onSongsAdded: () => void;
}

export function AddSongsDialog({ playlist, onSongsAdded }: AddSongsDialogProps) {
  const [open, setOpen] = useState(false);
  const [songs, setSongs] = useState<Song[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm<AddSongsFormData>({
    resolver: zodResolver(addSongsSchema),
    defaultValues: {
      songIds: [],
    },
  });

  useEffect(() => {
    async function fetchSongs() {
      const allSongs = await getAllSongs();
      // Filter out songs already in the playlist
      const playlistSongIds = new Set(playlist.songs.map(s => s.id));
      setSongs(allSongs.filter(s => !playlistSongIds.has(s.id)));
    }
    if (open) {
      fetchSongs();
    }
  }, [open, playlist.songs]);

  const filteredSongs = songs.filter(
    (song) =>
      song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onSubmit = async (data: AddSongsFormData) => {
    if (!user) return;
    
    try {
      await addSongsToPlaylist(user.uid, playlist.id, data.songIds);
      toast({
        title: "Success",
        description: `Added ${data.songIds.length} song(s) to "${playlist.name}".`,
      });
      onSongsAdded();
      form.reset();
      setOpen(false);
    } catch (error) {
       toast({
        title: "Error",
        description: "Failed to add songs to playlist.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            <Button variant="outline">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Songs
            </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add songs to {playlist.name}</DialogTitle>
          <DialogDescription>
            Select new songs to add to this playlist.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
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
                                    id={`add-${song.id}`}
                                    checked={field.value.includes(song.id)}
                                    onCheckedChange={(checked) => {
                                        const newValue = checked
                                        ? [...field.value, song.id]
                                        : field.value.filter((id) => id !== song.id);
                                        field.onChange(newValue);
                                    }}
                                />
                                <Label htmlFor={`add-${song.id}`} className="w-full">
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
            <Button type="submit">Add Songs</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
