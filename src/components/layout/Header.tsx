'use client';

import { useContext, useState } from 'react';
import Link from 'next/link';
import {
  Menu,
  LineChart,
  LogOut,
  User as UserIcon,
  Settings,
  Home,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { AppContext } from '@/context/AppContext';
import { useAuth } from '@/firebase';
import { initiateSignOut } from '@/firebase/non-blocking-login';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import placeHolderImages from '@/lib/placeholder-images.json';
import { Separator } from '../ui/separator';

export default function Header() {
  const context = useContext(AppContext);
  const auth = useAuth();
  const [isSheetOpen, setSheetOpen] = useState(false);

  if (!context) return null;

  const { user } = context;

  const onSignOut = () => {
    if (auth) {
      initiateSignOut(auth);
    }
    setSheetOpen(false);
  };

  const userImage = user?.photoURL || placeHolderImages.placeholderImages.find(p => p.id === "user-placeholder")?.imageUrl || "https://picsum.photos/seed/user/100/100";
  const userNameFirstLetter = user ? user.email?.charAt(0).toUpperCase() : 'G';
  const userName = user?.displayName || user?.email;

  const navLinks = [
    { href: '/', icon: Home, label: 'Home' },
    { href: '/profile', icon: UserIcon, label: 'Profile' },
    { href: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <header className="mb-8 p-4 bg-white/60 backdrop-blur-md rounded-xl shadow-md flex justify-between items-center flex-wrap gap-4 border">
      <div className="flex items-center gap-4">
        <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden">
              <Menu className="w-6 h-6" />
              <span className="sr-only">Open Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle className="text-xl font-bold text-primary flex items-center">
                Menu
              </SheetTitle>
            </SheetHeader>
            <div className="mt-4 flex flex-col h-full">
              <div className="flex items-center gap-3 p-2 mb-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={userImage} alt={userName || "user avatar"} data-ai-hint="profile picture" />
                  <AvatarFallback>{userNameFirstLetter}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium leading-none">{userName}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    Signed In
                  </p>
                </div>
              </div>
              <Separator />
              <nav className="flex-grow mt-4">
                <ul className="space-y-2">
                  {navLinks.map((link) => (
                    <li key={link.href}>
                      <Button
                        variant="ghost"
                        className="w-full justify-start text-lg"
                        asChild
                        onClick={() => setSheetOpen(false)}
                      >
                        <Link href={link.href}>
                          <link.icon className="w-5 h-5 mr-3" />
                          {link.label}
                        </Link>
                      </Button>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mt-auto">
                <Button variant="outline" className="w-full" onClick={onSignOut}>
                  <LogOut className="w-5 h-5 mr-3" />
                  Sign Out
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-primary flex items-center font-headline">
          <LineChart className="w-6 h-6 sm:w-8 sm:h-8 mr-2" />
          Placement Readiness Tracker
        </h1>
      </div>

      <nav className="hidden md:flex items-center gap-2">
        {navLinks.map((link) => (
          <Button variant="ghost" asChild key={link.href}>
            <Link href={link.href}>
              <link.icon className="w-4 h-4 mr-2" />
              {link.label}
            </Link>
          </Button>
        ))}
         <Button variant="outline" onClick={onSignOut}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
        </Button>
        <Avatar className="h-10 w-10">
            <AvatarImage src={userImage} alt={userName || "user avatar"} data-ai-hint="profile picture" />
            <AvatarFallback>{userNameFirstLetter}</AvatarFallback>
        </Avatar>
      </nav>
    </header>
  );
}
