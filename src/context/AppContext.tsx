'use client';

import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { PlacementData, UserProfile, LoadingState } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";

const defaultData: PlacementData = {
  resumeScore: 0,
  aptitudeScore: 0,
  interviewRating: 0,
  certifications: '',
  projects: '',
  resumeCritique: '',
};

interface AppContextType {
  user: UserProfile | null;
  data: PlacementData;
  setData: React.Dispatch<React.SetStateAction<PlacementData>>;
  loadingState: LoadingState;
  setLoadingState: (isLoading: boolean, message?: string) => void;
  saveData: () => void;
  onSignOut: () => void;
  showToast: (title: string, description: string, variant?: "default" | "destructive") => void;
}

export const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children, user, onSignOut }: { children: ReactNode, user: UserProfile | null, onSignOut: () => void }) {
  const [data, setData] = useState<PlacementData>(defaultData);
  const [loadingState, setLoading] = useState<LoadingState>({ isLoading: false, message: '' });
  const { toast } = useToast();

  const getStorageKey = useCallback(() => {
    return user ? `careercompass_data_${user.sub}` : 'careercompass_data_guest';
  }, [user]);

  const saveData = useCallback(() => {
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(data));
      toast({
        title: "Data Saved",
        description: "Your progress has been saved locally.",
      });
    } catch (error) {
      console.error("Failed to save data:", error);
      toast({
        title: "Error",
        description: "Could not save your data.",
        variant: "destructive",
      });
    }
  }, [data, getStorageKey, toast]);

  const loadData = useCallback(() => {
    try {
      const raw = localStorage.getItem(getStorageKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        setData({ ...defaultData, ...parsed });
      } else {
        setData(defaultData); // Reset to default if no data for this user/guest
      }
    } catch (error) {
      console.error('Failed to load local data', error);
      setData(defaultData);
    }
  }, [getStorageKey]);

  useEffect(() => {
    loadData();
  }, [user, loadData]);

  const setLoadingState_ = (isLoading: boolean, message = 'Processing...') => {
    setLoading({ isLoading, message });
  };
  
  const showToast = (title: string, description: string, variant: "default" | "destructive" = "default") => {
    toast({ title, description, variant });
  };

  return (
    <AppContext.Provider value={{ user, data, setData, loadingState, setLoadingState: setLoadingState_, saveData, onSignOut, showToast }}>
      {children}
    </AppContext.Provider>
  );
}
