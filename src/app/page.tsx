
import { AppLayout } from "@/components/app-layout";
import Link from "next/link";
import { Greeting } from "@/components/greeting";
import { Button } from "@/components/ui/button";
import { getPlaylists } from "@/lib/music";
import { RecentSongCard } from "@/components/recent-song-card";
import { headers } from 'next/headers';
import { RecentlyPlayedSection } from "@/components/recently-played-section";

export default async function HomePage() {
  const heads = headers();
  let user = null;
  try {
    user = JSON.parse(heads.get('user') ?? 'null');
  } catch (e) {
    // Ignore invalid user header
  }
  
  const { firestorePlaylists, allPlaylists } = await getPlaylists(user?.uid);

  const favouritePlaylist = allPlaylists.find(p => p.id === 'favourite-songs');

  return (
    <AppLayout>
      <div className="flex-1 overflow-y-auto no-scrollbar">
        <main className="p-6 sm:p-8 md:p-10">
          <Greeting />
          
          <div className="mt-10 space-y-10">
            {firestorePlaylists && firestorePlaylists.length > 0 && (
                <div>
                    <div className="flex justify-between items-baseline mb-4">
                        <h2 className="text-2xl font-bold tracking-tight">Popular albums</h2>
                    </div>
                    {firestorePlaylists.map((playlist) => (
                        <div key={playlist.id} className="mt-6">
                            <div className="flex justify-between items-baseline mb-2">
                                <h3 className="text-xl font-semibold tracking-tight">{playlist.name}</h3>
                                <Link href={`/playlist/${playlist.id}`} passHref>
                                    <Button variant="link" className="text-sm font-semibold text-muted-foreground hover:text-foreground">
                                        Show all
                                    </Button>
                                </Link>
                            </div>
                            <div className="flex gap-6 mt-4 overflow-x-auto pb-4 no-scrollbar">
                                {playlist.songs.map((song) => (
                                <RecentSongCard key={song.id} song={song} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <RecentlyPlayedSection />
            
            {favouritePlaylist && favouritePlaylist.songs.length > 0 && (
              <div>
                <div className="flex justify-between items-baseline mb-4">
                  <h2 className="text-2xl font-bold tracking-tight">Favourite Songs</h2>
                  <Link href="/playlist/favourite-songs" passHref>
                    <Button variant="link" className="text-sm font-semibold text-muted-foreground hover:text-foreground">
                      Show all
                    </Button>
                  </Link>
                </div>
                <div className="flex gap-6 mt-4 overflow-x-auto pb-4 no-scrollbar">
                    {favouritePlaylist.songs.map((song) => (
                      <RecentSongCard key={song.id} song={song} />
                    ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </AppLayout>
  );
}
