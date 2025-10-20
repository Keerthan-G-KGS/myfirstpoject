'use client';

import { useState, useContext, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Lightbulb,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Eye,
  ArrowRight,
} from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import { generateVisualAptitudeQuestion } from '@/ai/flows';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Skeleton } from '../ui/skeleton';

type VisualQuestionState = {
  question: string;
  imageDataUri: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  userSelection?: string;
  isCorrect?: boolean;
};

export default function AdvancedAptitudeTest() {
  const context = useContext(AppContext);
  const { showToast } = context!;

  const [questionState, setQuestionState] = useState<VisualQuestionState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [questionHistory, setQuestionHistory] = useState<string[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const isStandalonePage = isClient && window.location.pathname.includes('/aptitude-test');

  const fetchVisualQuestion = async () => {
    setIsLoading(true);
    setQuestionState(null);
    setShowExplanation(false);
    
    try {
      const result = await generateVisualAptitudeQuestion({
        topic: 'Pattern Recognition',
        questionHistory,
      });
      if (!result.imageDataUri.startsWith('data:image/svg+xml;base64,') || result.imageDataUri.length < 30) {
        throw new Error('The model returned an invalid or empty data URI format for the SVG image.');
      }
      setQuestionState(result);
      setQuestionHistory(prev => [...prev, result.question]);
    } catch (error: any) {
      console.error("Error generating visual question:", error);
      showToast("AI Error", error.message || "Failed to generate a visual question.", "destructive");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSubmit = () => {
    if (!questionState?.userSelection) {
      showToast("No Answer", "Please select an option.", "default");
      return;
    }

    const isCorrect = questionState.userSelection === questionState.correctAnswer;
    setQuestionState(prev => prev ? { ...prev, isCorrect } : null);
    setShowExplanation(true);
  };
  
  const handleNextQuestion = () => {
      fetchVisualQuestion();
  }

  if (!isClient) {
    return (
      <Card className="bg-blue-50/50 border-blue-500 border-t-4">
        <CardHeader>
          <CardTitle className="text-blue-700 flex items-center">
            <Lightbulb className="w-5 h-5 mr-2" />
            Advanced Aptitude Test (Visual)
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center text-center">
          <p className="mb-4 text-gray-600">The aptitude test is now on its own page.</p>
          <Button asChild className="w-full bg-blue-600 hover:bg-blue-700">
            <Link href="/aptitude-test">
              <ArrowRight className="w-5 h-5 mr-2" /> Go to Aptitude Test
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!isStandalonePage) {
    return (
      <Card className="bg-blue-50/50 border-blue-500 border-t-4">
        <CardHeader>
          <CardTitle className="text-blue-700 flex items-center">
            <Lightbulb className="w-5 h-5 mr-2" />
            Advanced Aptitude Test (Visual)
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center text-center">
          <p className="mb-4 text-gray-600">The aptitude test is now on its own page.</p>
          <Button asChild className="w-full bg-blue-600 hover:bg-blue-700">
            <Link href="/aptitude-test">
              <ArrowRight className="w-5 h-5 mr-2" /> Go to Aptitude Test
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }


  return (
    <Card className="bg-blue-50/50 border-blue-500 border-t-4">
      <CardHeader>
        <CardTitle className="text-blue-700 flex items-center">
          <Lightbulb className="w-5 h-5 mr-2" />
          Advanced Aptitude Test (Visual)
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-48 w-full" />
            <div className="space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
            </div>
          </div>
        )}

        {!isLoading && questionState && (
          <div className="space-y-4">
            <p className="text-lg font-medium text-gray-800">{questionState.question}</p>
            
            <div className="relative w-full h-64 bg-gray-200 rounded-lg overflow-hidden">
                 <Image
                    src={questionState.imageDataUri}
                    alt="Visual Aptitude Question"
                    layout="fill"
                    objectFit="contain"
                    className="p-2"
                />
            </div>
            
            <RadioGroup
              value={questionState.userSelection}
              onValueChange={(value) => {
                setQuestionState(prev => prev ? { ...prev, userSelection: value } : null);
              }}
              disabled={questionState.isCorrect !== undefined}
            >
              {questionState.options.map((opt, idx) => {
                const optionLetter = String.fromCharCode(65 + idx);
                const isSelected = questionState.userSelection === optionLetter;
                const isCorrectAnswer = questionState.correctAnswer === optionLetter;
                
                let stateIndicator = null;
                if (showExplanation && isSelected) {
                    stateIndicator = questionState.isCorrect ? <CheckCircle2 className="text-green-500" /> : <XCircle className="text-red-500" />;
                } else if (showExplanation && isCorrectAnswer) {
                    stateIndicator = <CheckCircle2 className="text-green-500" />;
                }

                return (
                  <div key={idx} className={`flex items-center space-x-3 p-2 rounded-md border ${showExplanation && isCorrectAnswer ? 'border-green-400 bg-green-50' : 'border-gray-200'} ${showExplanation && isSelected && !questionState.isCorrect ? 'border-red-400 bg-red-50' : ''}`}>
                    <RadioGroupItem value={optionLetter} id={`option-${optionLetter}`} />
                    <Label htmlFor={`option-${optionLetter}`} className="flex-1 text-base">{opt}</Label>
                    {stateIndicator}
                  </div>
                )
              })}
            </RadioGroup>

            {showExplanation && (
              <div className={`p-3 rounded-md text-sm border ${questionState.isCorrect ? 'bg-green-100 border-green-200 text-green-800' : 'bg-red-100 border-red-200 text-red-800'}`}>
                <p className="font-bold">Explanation:</p>
                {questionState.explanation}
              </div>
            )}
          </div>
        )}

        {!isLoading && !questionState && (
             <div className="text-center">
                <p className="mb-4">Test your pattern recognition and spatial reasoning with visual questions.</p>
                <Button onClick={fetchVisualQuestion} className="w-full bg-blue-600 hover:bg-blue-700">
                  <Eye className="w-5 h-5 mr-2" /> Start Visual Test
                </Button>
            </div>
        )}

      </CardContent>
      {questionState && !isLoading && (
          <CardFooter className="flex justify-end gap-2">
            {!showExplanation ? (
                <Button onClick={handleAnswerSubmit} className="bg-blue-600 hover:bg-blue-700">
                    Submit Answer
                </Button>
            ) : (
                <Button onClick={handleNextQuestion} variant="outline">
                    <RefreshCw className="w-4 h-4 mr-2" /> Next Question
                </Button>
            )}
          </CardFooter>
      )}
    </Card>
  );
}
