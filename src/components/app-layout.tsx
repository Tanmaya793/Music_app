
"use client";

import type { ReactNode } from "react";
import { Home, Library, Plus, Search, History, Heart, ListMusic, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/logo";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Header } from "@/components/header";
import { CreatePlaylistDialog } from "./create-playlist-dialog";
import { useEffect, useState } from "react";
import type { Playlist } from "@/lib/data";
import { useAuth } from "@/context/auth-context";
import { getUserPlaylists } from "@/lib/music";

export function AppLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (user) {
      const unsubscribe = getUserPlaylists(user.uid, (playlists) => {
        setPlaylists(playlists);
      });
      return () => unsubscribe();
    } else {
      setPlaylists([]);
    }
  }, [user]);

  const onPlaylistCreated = () => {
    setIsDialogOpen(false);
  }
  
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <ScrollArea className="h-full">
            <SidebarGroup>
              <SidebarMenu>
                <SidebarMenuItem>
                  <Link href="/" className="w-full">
                    <SidebarMenuButton isActive={pathname === "/"} tooltip="Home">
                      <Home />
                      <span>Home</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Link href="/search" className="w-full">
                    <SidebarMenuButton isActive={pathname === "/search"} tooltip="Search">
                      <Search />
                      <span>Search</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <Link href="/profile" className="w-full">
                        <SidebarMenuButton
                        isActive={pathname === "/profile"}
                        tooltip="Profile"
                        >
                        <User />
                        <span>Profile</span>
                        </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel className="flex items-center">
                <Library className="mr-2" />
                <span>Your Library</span>
              </SidebarGroupLabel>

              <SidebarMenu className="mt-2">
                <SidebarMenuItem>
                    <CreatePlaylistDialog onPlaylistCreated={onPlaylistCreated}>
                        <SidebarMenuButton size="sm" className="w-full justify-start">
                        <Plus className="mr-2 h-4 w-4" />
                        Create Playlist
                        </SidebarMenuButton>
                    </CreatePlaylistDialog>
                </SidebarMenuItem>

                {playlists.map((playlist) => (
                    <SidebarMenuItem key={playlist.id}>
                    <Link href={`/playlist/${playlist.id}`} className="w-full">
                        <SidebarMenuButton
                        isActive={pathname === `/playlist/${playlist.id}`}
                        tooltip={playlist.name}
                        size="sm"
                        >
                        <ListMusic className="mr-2 h-4 w-4" />
                        {playlist.name}
                        </SidebarMenuButton>
                    </Link>
                    </SidebarMenuItem>
                ))}
              </SidebarMenu>

              <SidebarMenu className="mt-4">
                 <SidebarMenuItem>
                    <Link href="/playlist/favourite-songs" className="w-full">
                        <SidebarMenuButton
                        isActive={pathname === "/playlist/favourite-songs"}
                        tooltip="Favourite Songs"
                        size="sm"
                        >
                        <Heart className="mr-2 h-4 w-4" />
                        Favourite Songs
                        </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <Link href="/collection/recently-played" className="w-full">
                      <SidebarMenuButton
                        isActive={pathname === "/collection/recently-played"}
                        tooltip="Recently Played"
                        size="sm"
                      >
                         <History className="mr-2 h-4 w-4" />
                        Recently Played
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </ScrollArea>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="flex flex-col h-screen overflow-x-hidden">
        <Header />
        <div className="flex-1 overflow-y-auto pb-20 no-scrollbar">
            {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
