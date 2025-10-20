import type { User } from 'firebase/auth';

export interface UserProfile extends User {}

export interface PlacementData {
  resumeScore: number;
  aptitudeScore: number;
  interviewRating: number;
  certifications: string;
  projects: string;
  resumeCritique: string;
}

export interface LoadingState {
  isLoading: boolean;
  message: string;
}

export interface HistoryPart {
  role: 'user' | 'model';
  parts: { text: string }[];
}
