
"use client";

import { useState, useEffect } from 'react';
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "./ui/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/context/auth-context";
import { auth, db } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { doc, getDoc } from 'firebase/firestore';
import { ChevronLeft, ChevronRight, User as UserIcon, LogOut } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from './ui/skeleton';

export function Header() {
  const isMobile = useIsMobile();
  const [isClient, setIsClient] = useState(false);
  const { user } = useAuth();
  const [userData, setUserData] = useState<{ name: string; photoURL?: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
    if (user) {
      const fetchUserData = async () => {
        const docRef = doc(db, "users-musicapp", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserData(docSnap.data() as { name: string; photoURL?: string });
        }
      };
      fetchUserData();
    } else {
      setUserData(null);
    }
  }, [user]);
  
  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const getInitials = (name: string) => {
    if (!name) return "";
    const names = name.split(' ');
    const initials = names.map(n => n[0]).join('');
    return initials.toUpperCase();
  };

  if (!isClient) {
    return (
        <header className="flex items-center justify-between p-4 bg-deep-blue">
            <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-8 md:hidden" />
                <Skeleton className="h-10 w-10 rounded-full" />
                <Skeleton className="h-10 w-10 rounded-full" />
            </div>
            <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-10 w-20" />
            </div>
        </header>
    );
  }

  return (
    <header className="flex items-center justify-between p-4 bg-deep-blue">
        <div className="flex items-center gap-2">
            {isMobile && <SidebarTrigger />}
            <Button variant="ghost" size="icon" onClick={() => router.back()} className='rounded-full'>
                <ChevronLeft className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => router.forward()} className='rounded-full'>
                <ChevronRight className="h-6 w-6" />
            </Button>
        </div>
      <div className="flex items-center gap-4">
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar className="h-10 w-10">
                    {userData?.photoURL ? (
                        <AvatarImage src={userData.photoURL} alt={userData.name} />
                    ) : (
                        <AvatarFallback>{getInitials(userData?.name ?? '')}</AvatarFallback>
                    )}
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{userData?.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                 <Link href="/profile">
                    <UserIcon className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                 </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <>
            <Link href="/signup">
              <Button variant="ghost">Sign Up</Button>
            </Link>
            <Link href="/login">
              <Button>Login</Button>
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
