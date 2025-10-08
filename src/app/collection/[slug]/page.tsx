
import { notFound } from "next/navigation";
import { getPlaylists, type Playlist } from "@/lib/music";
import { AlbumCard } from "@/components/album-card";
import { headers } from "next/headers";
import type { Song } from "@/lib/data";
import { AppLayout } from "@/components/app-layout";
import { RecentlyPlayed } from "@/components/recently-played";

async function getCollectionData(slug: string, userId?: string) {
    if (slug === 'recently-played') {
        return {
            title: "Recently Played",
            description: "Music you've listened to recently.",
            type: 'recently-played' as const
        };
    }
    
    const { firestorePlaylists, userPlaylists } = await getPlaylists(userId);
    
    const collections: { [key: string]: { title: string; description: string; playlists?: Playlist[]; songs?: Song[]; type: 'playlist' | 'song' } } = {
        "made-for-you": {
            title: "Made For You",
            description: "Playlists picked just for you.",
            playlists: firestorePlaylists,
            type: 'playlist'
        },
        "your-playlists": {
            title: "Your Playlists",
            description: "Your collection of playlists.",
            playlists: userPlaylists,
            type: 'playlist'
        },
    };
    
    return collections[slug];
}


export default async function CollectionPage({ params }: { params: { slug: string } }) {
  const heads = headers();
  let user = null;
  try {
    user = JSON.parse(heads.get('user') ?? 'null');
  } catch (e) {
    // Ignore invalid user header
  }
  const collection = await getCollectionData(params.slug, user?.uid);

  if (!collection) {
    notFound();
  }

  return (
    <AppLayout>
        <div className="p-4 sm:p-6 md:p-8">
            <header className="mb-8">
                <h1 className="text-4xl font-black tracking-tight">{collection.title}</h1>
                <p className="text-muted-foreground mt-2">{collection.description}</p>
            </header>
            
            {collection.type === 'playlist' && collection.playlists && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {collection.playlists.map((playlist) => (
                        <AlbumCard key={playlist.id} playlist={playlist} />
                    ))}
                </div>
            )}
            
            {collection.type === 'recently-played' && (
                <RecentlyPlayed />
            )}
        </div>
    </AppLayout>
  );
}

export async function generateStaticParams() {
    const collectionSlugs = ["made-for-you", "your-playlists", "recently-played"];
    return collectionSlugs.map((slug) => ({
        slug,
    }));
}
