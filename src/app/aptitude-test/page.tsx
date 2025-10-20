'use client';

import { AppProvider } from '@/context/AppContext';
import AptitudeTestSimulator from '@/components/dashboard/AptitudeTestSimulator';
import Header from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function AptitudeTestPage() {
  return (
    <AppProvider>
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
            <AptitudeTestSimulator />
          </main>
        </div>
      </div>
    </AppProvider>
  );
}
