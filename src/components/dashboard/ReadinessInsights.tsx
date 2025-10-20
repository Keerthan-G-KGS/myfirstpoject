'use client';

import { useContext, useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Sparkles } from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import { generateReadinessInsights } from '@/ai/flows';

export default function ReadinessInsights() {
  const context = useContext(AppContext);
  const [feedback, setFeedback] = useState({
    aptitudeFeedback: 'Aptitude: Data pending.',
    interviewFeedback: 'Interview: Data pending.',
  });

  useEffect(() => {
    if (!context) return;
    const { aptitudeScore, interviewRating } = context.data;

    const fetchInsights = async () => {
      if (aptitudeScore > 0 && interviewRating > 0) {
        try {
          const insights = await generateReadinessInsights({ aptitudeScore, interviewRating });
          setFeedback(insights);
        } catch (error) {
          console.error("Failed to generate readiness insights:", error);
          setFeedback({
            aptitudeFeedback: 'Aptitude: Error generating feedback.',
            interviewFeedback: 'Interview: Error generating feedback.',
          });
        }
      }
    };
    
    // Debounce the call to avoid rapid firing
    const handler = setTimeout(() => {
        fetchInsights();
    }, 1000);

    return () => {
        clearTimeout(handler);
    };

  }, [context]);

  if (!context) return null;

  return (
    <Card className="bg-indigo-50/50 border-indigo-500 border-t-4">
      <CardHeader>
        <CardTitle className="text-indigo-700 flex items-center">
          <Sparkles className="w-5 h-5 mr-2" />
          Simulated Readiness Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 text-sm text-gray-700">
          <p className="p-3 rounded-lg bg-white border border-indigo-200">
            {feedback.aptitudeFeedback}
          </p>
          <p className="p-3 rounded-lg bg-white border border-indigo-200">
            {feedback.interviewFeedback}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
