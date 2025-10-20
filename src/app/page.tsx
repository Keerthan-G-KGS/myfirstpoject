'use client';

import { useState, useEffect } from 'react';
import type { UserProfile } from '@/lib/types';
import LoginModal from '@/components/auth/LoginModal';
import Dashboard from '@/components/dashboard/Dashboard';
import { AppProvider } from '@/context/AppContext';

export default function Home() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authStatus, setAuthStatus] = useState<'pending' | 'guest' | 'authenticated'>('pending');

  useEffect(() => {
    // This effect simulates checking for an existing session
    // In a real app, you might check a token in localStorage
    const savedUser = localStorage.getItem('careercompass_user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setAuthStatus('authenticated');
      } catch {
        setAuthStatus('guest');
      }
    } else {
      setAuthStatus('guest'); // Default to guest if no user is saved
    }
  }, []);

  const handleLogin = (profile: UserProfile) => {
    setUser(profile);
    setAuthStatus('authenticated');
    localStorage.setItem('careercompass_user', JSON.stringify(profile));
  };

  const handleContinueAsGuest = () => {
    setUser(null);
    setAuthStatus('guest');
    localStorage.removeItem('careercompass_user');
  };

  const handleSignOut = () => {
    setUser(null);
    setAuthStatus('guest');
    localStorage.removeItem('careercompass_user');
    // In a real Google auth flow, you would also call the Google sign-out function
  };
  
  // Initially, don't render anything until auth status is determined
  // to avoid flash of login modal if user is already logged in.
  if (authStatus === 'pending') {
    return (
      <div className="fixed inset-0 gradient-bg flex items-center justify-center z-50">
        {/* Optional: Add a spinner here */}
      </div>
    );
  }

  return (
    <AppProvider user={user} onSignOut={handleSignOut}>
      {authStatus !== 'authenticated' && authStatus !== 'guest' ? (
         <LoginModal onLogin={handleLogin} onGuest={handleContinueAsGuest} />
      ) : (
        <Dashboard />
      )}
    </AppProvider>
  );
}
