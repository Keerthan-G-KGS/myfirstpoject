export interface UserProfile {
  name: string;
  picture: string;
  sub: string; // Unique identifier from Google
}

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
