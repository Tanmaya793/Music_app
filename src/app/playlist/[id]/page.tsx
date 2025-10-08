
import { AppLayout } from "@/components/app-layout";
import { PlaylistContent } from "@/components/playlist-content";

export default function PlaylistPage({ params }: { params: { id: string } }) {
  return (
    <AppLayout>
      <PlaylistContent playlistId={params.id} />
    </AppLayout>
  );
}
