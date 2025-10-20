'use client';

import type { UserProfile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LineChart, User } from 'lucide-react';
import GoogleIcon from '@/components/icons/GoogleIcon';

interface LoginModalProps {
  onLogin: (user: UserProfile) => void;
  onGuest: () => void;
}

export default function LoginModal({ onLogin, onGuest }: LoginModalProps) {
  const handleGoogleSignIn = () => {
    // In a real app, this would trigger the Google Sign-In flow.
    // For this demo, we'll use a mock user profile.
    const mockUser: UserProfile = {
      name: 'Alex Doe',
      picture: 'https://picsum.photos/seed/user/100/100',
      sub: '123456789',
    };
    onLogin(mockUser);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex items-center justify-center z-50 p-4">
      <Card className="glass-card p-4 sm:p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4 bg-white/80 backdrop-blur-lg border-white/20">
        <CardContent className="p-0">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center shadow-lg">
                <LineChart className="w-8 h-8 text-primary-foreground" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2 font-headline">
              Welcome to CareerCompass
            </h1>
            <p className="text-gray-600">Sign in to track your placement journey</p>
          </div>
          <div className="space-y-4">
            <Button
              className="w-full h-12 gap-3 justify-center bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 text-md font-medium"
              onClick={handleGoogleSignIn}
            >
              <GoogleIcon className="w-5 h-5" />
              Continue with Google
            </Button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white/0 backdrop-blur-sm text-gray-500">or</span>
              </div>
            </div>

            <Button
              className="w-full h-12 gap-3 justify-center text-md font-medium"
              variant="secondary"
              onClick={onGuest}
            >
              <User className="w-5 h-5" />
              Continue as Guest
            </Button>
          </div>
          <div className="mt-8 text-center text-xs text-gray-500">
            By continuing, you agree to our{' '}
            <a href="#" className="text-primary hover:underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-primary hover:underline">
              Privacy Policy
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
