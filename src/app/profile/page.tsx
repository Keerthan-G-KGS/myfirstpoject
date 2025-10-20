'use client';

import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { ArrowLeft, User, Mail, Bell, KeyRound } from 'lucide-react';
import { useUser } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import placeHolderImages from '@/lib/placeholder-images.json';
import { Separator } from '@/components/ui/separator';

export default function ProfilePage() {
  const { user } = useUser();

  const userImage = user?.photoURL || placeHolderImages.placeholderImages.find(p => p.id === "user-placeholder")?.imageUrl || "https://picsum.photos/seed/user/100/100";
  const userName = user?.displayName || user?.email;
  const userEmail = user?.email;
  const userNameFirstLetter = user ? (user.displayName || user.email)?.charAt(0).toUpperCase() : 'G';

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Header />
        <main>
          <Button asChild variant="outline" className="mb-4">
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
          </Button>
          <Card>
            <CardHeader>
              <CardTitle>My Profile</CardTitle>
              <CardDescription>Manage your account details and settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="flex items-center space-x-6">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={userImage} alt={userName || "user avatar"} data-ai-hint="profile avatar" />
                  <AvatarFallback className="text-3xl">{userNameFirstLetter}</AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold">{userName}</h2>
                  <div className="flex items-center text-muted-foreground">
                    <Mail className="w-4 h-4 mr-2" />
                    <p>{userEmail}</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center"><User className="mr-2"/>Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full">Edit Profile</Button>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                     <CardTitle className="text-lg flex items-center"><KeyRound className="mr-2"/>Account Security</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full">Change Password</Button>
                  </CardContent>
                </Card>
              </div>

            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
