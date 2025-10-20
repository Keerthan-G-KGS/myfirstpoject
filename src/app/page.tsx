'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import Dashboard from '@/components/dashboard/Dashboard';
import { AppProvider } from '@/context/AppContext';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        {/* Optional: Add a spinner here */}
      </div>
    );
  }

  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}
