'use client';

import { useContext, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AppContext } from '@/context/AppContext';

export default function OverallReadiness() {
  const context = useContext(AppContext);

  if (!context) return null;

  const { data } = context;

  const { overallScore, statusText, bgColorClass, statusColor } = useMemo(() => {
    const weights = { resume: 0.35, aptitude: 0.35, interview: 0.3 };
    const normalizedInterview = ((data.interviewRating - 1) / 4) * 100;

    const score = Math.round(
      (data.resumeScore * weights.resume) +
      (data.aptitudeScore * weights.aptitude) +
      (normalizedInterview * weights.interview)
    );
    
    const overallScore = isNaN(score) || score < 0 ? 0 : score;

    let statusText = 'Awaiting Data';
    let bgColorClass = 'bg-gray-400';
    let statusColor = 'text-gray-500';

    if (overallScore > 0) {
      if (overallScore >= 80) {
        statusText = 'Excellent (Ready for Top Tier)';
        bgColorClass = 'bg-green-600';
        statusColor = 'text-green-600';
      } else if (overallScore >= 60) {
        statusText = 'Good (Needs Minor Refinement)';
        bgColorClass = 'bg-yellow-600';
        statusColor = 'text-yellow-600';
      } else {
        statusText = 'Action Required (High Focus Needed)';
        bgColorClass = 'bg-red-600';
        statusColor = 'text-red-600';
      }
    }
    return { overallScore, statusText, bgColorClass, statusColor };
  }, [data]);

  return (
    <Card className="text-center">
      <CardHeader>
        <CardTitle>Overall Placement Readiness</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <div
            className={`flex items-center justify-center w-28 h-28 rounded-full font-bold text-3xl text-white flex-shrink-0 mb-4 transition-colors duration-300 ${bgColorClass}`}
          >
            {overallScore > 0 ? `${overallScore}%` : '--'}
          </div>
          <p className="text-lg font-bold text-gray-700">
            Status:{' '}
            <span className={`font-extrabold transition-colors duration-300 ${statusColor}`}>
              {statusText}
            </span>
          </p>
          <CardDescription className="mt-2">
            Weighted average of your inputs.
          </CardDescription>
        </div>
      </CardContent>
    </Card>
  );
}
