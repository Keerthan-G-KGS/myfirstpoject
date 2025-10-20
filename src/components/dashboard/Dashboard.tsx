'use client';
import { useContext } from 'react';
import Header from '@/components/layout/Header';
import { AppContext } from '@/context/AppContext';
import ResumeAnalyzer from './ResumeAnalyzer';
import ExperienceInputs from './ExperienceInputs';
import OverallReadiness from './OverallReadiness';
import ResumeCritique from './ResumeCritique';
import InterviewSimulator from './InterviewSimulator';
import ReadinessInsights from './ReadinessInsights';
import LoadingModal from '../ui/loading-modal';
import AdvancedAptitudeTest from './AdvancedAptitudeTest';

export default function Dashboard() {
  const context = useContext(AppContext);

  if (!context) {
    return null; // or a loading indicator
  }

  const { loadingState } = context;

  return (
    <div className="min-h-screen p-4 md:p-8">
      {loadingState.isLoading && <LoadingModal message={loadingState.message} />}
      <div className="max-w-7xl mx-auto">
        <Header />
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 space-y-6">
            <ResumeAnalyzer />
            <AdvancedAptitudeTest />
            <ExperienceInputs />
          </section>
          <section className="lg:col-span-1 space-y-6">
            <OverallReadiness />
            <ResumeCritique />
            <InterviewSimulator />
            <ReadinessInsights />
          </section>
        </main>
      </div>
    </div>
  );
}
