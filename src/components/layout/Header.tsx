'use client';

import { useContext } from 'react';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LineChart, LogOut } from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import placeHolderImages from '@/lib/placeholder-images.json';
import { useAuth } from '@/firebase';
import { initiateSignOut } from '@/firebase/non-blocking-login';

export default function Header() {
  const context = useContext(AppContext);
  const auth = useAuth();
  if (!context) return null;

  const { user } = context;

  const onSignOut = () => {
    if(auth) {
      initiateSignOut(auth);
    }
  }

  const userImage = user?.photoURL || placeHolderImages.placeholderImages.find(p => p.id === "user-placeholder")?.imageUrl || "https://picsum.photos/seed/user/100/100";
  const userNameFirstLetter = user ? user.email?.charAt(0).toUpperCase() : 'G';
  const userName = user?.displayName || user?.email;

  return (
    <header className="mb-8 p-4 bg-white/60 backdrop-blur-md rounded-xl shadow-md flex justify-between items-center flex-wrap gap-4 border">
      <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-primary flex items-center font-headline">
        <LineChart className="w-6 h-6 sm:w-8 sm:h-8 mr-2" />
        Placement Readiness Tracker
      </h1>
      <div className="flex items-center gap-4">
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={userImage} alt={userName || "user avatar"} data-ai-hint="profile picture" />
                  <AvatarFallback>{userNameFirstLetter}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{userName}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    Signed In
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
             <Avatar className="h-10 w-10">
                <AvatarFallback>{userNameFirstLetter}</AvatarFallback>
              </Avatar>
            <span>Guest Mode</span>
          </div>
        )}
      </div>
    </header>
  );
}
