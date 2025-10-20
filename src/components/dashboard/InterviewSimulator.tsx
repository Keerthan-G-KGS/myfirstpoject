'use client';

import { useState, useContext, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Headphones,
  Mic,
  Send,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
  ArrowRight,
} from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';
import { generateTechnicalInterviewQuestion, evaluateInterviewPerformance } from '@/ai/flows';
import type { HistoryPart } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';

const MAX_INTERVIEW_STEPS = 5;

export default function InterviewSimulator() {
  const context = useContext(AppContext);
  const { data, setData, setLoadingState, showToast } = context!;

  const [isInterviewActive, setInterviewActive] = useState(false);
  const [interviewStep, setInterviewStep] = useState(0);
  const [interviewHistory, setInterviewHistory] = useState<HistoryPart[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState('(Question will appear here)');
  const [statusText, setStatusText] = useState('Click to begin your technical interview simulation.');
  const [isMuted, setMuted] = useState(false);
  const [userResponse, setUserResponse] = useState('');
  const [isClient, setIsClient] = useState(false);

  const logRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { isListening, transcript, startListening, stopListening, error: speechError } = useSpeechRecognition();
  const { isSpeaking, speak, cancel } = useSpeechSynthesis();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const isStandalonePage = isClient && window.location.pathname.includes('/interview');

  useEffect(() => {
    if (transcript) {
      setUserResponse(transcript);
    }
  }, [transcript]);
  
  useEffect(() => {
    if (speechError) {
      showToast("Speech Error", speechError, "destructive");
    }
  }, [speechError, showToast]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [interviewHistory]);

  const addLogMessage = (role: 'user' | 'model', text: string) => {
    setInterviewHistory(prev => [...prev, { role, parts: [{ text }] }]);
  };

  const startInterview = async () => {
    if (!data.projects && !data.certifications) {
      showToast("Missing Information", "Please enter Certifications or Projects to start a personalized interview.", "destructive");
      return;
    }
    setInterviewActive(true);
    const initialHistory: HistoryPart[] = [{ role: 'model', parts: [{ text: "Hello, thank you for joining us today. Let's begin the interview." }] }];
    setInterviewHistory(initialHistory);
    setInterviewStep(0);
    setStatusText('Starting interview...');
    setCurrentQuestion('');
    
    if (!isMuted) await speak("Hello, thank you for joining us today. Let's begin the interview.");

    await processInterviewStep(0, initialHistory);
  };

  const processInterviewStep = async (currentStep: number, history: HistoryPart[]) => {
    const nextStep = currentStep + 1;
    if (nextStep > MAX_INTERVIEW_STEPS) {
      await concludeInterview(history);
      return;
    }
    
    setLoadingState(true, `Generating Question ${nextStep}...`);
    setInterviewStep(nextStep);
    setUserResponse('');
    
    try {
      const { question } = await generateTechnicalInterviewQuestion({
        certifications: data.certifications,
        projects: data.projects,
        interviewStep: nextStep,
        interviewHistory: history,
      });

      setCurrentQuestion(question);
      addLogMessage('model', question);
      setStatusText(`Interviewer is speaking... (Q${nextStep})`);
      if (!isMuted) await speak(question);
      setStatusText(`Ready for your answer (Q${nextStep}). You can speak or type.`);
    } catch (error) {
      console.error('Error generating question:', error);
      showToast("AI Error", "Failed to generate interview question.", "destructive");
      resetInterview();
    } finally {
      setLoadingState(false);
    }
  };

  const handleResponse = async () => {
    if (!userResponse.trim()) {
      showToast("Empty Response", "Please provide an answer before sending.", "default");
      return;
    }

    const newHistory = [...interviewHistory, { role: 'user' as const, parts: [{ text: userResponse }] }];
    setInterviewHistory(newHistory);
    
    await processInterviewStep(interviewStep, newHistory);
  };

  const handleSkipQuestion = async () => {
    if (isSpeaking) {
      cancel();
    }
    const newHistory = [...interviewHistory, { role: 'user' as const, parts: [{ text: '(Question Skipped)' }] }];
    setInterviewHistory(newHistory);
    await processInterviewStep(interviewStep, newHistory);
  };
  
  const concludeInterview = async (finalHistory: HistoryPart[]) => {
    setLoadingState(true, 'Interview concluded. Generating final critique...');
    try {
      const { rating, critique } = await evaluateInterviewPerformance({ interviewHistory: finalHistory });
      const finalRating = parseFloat(rating.toFixed(1));
      addLogMessage('model', `Final Critique (Rating: ${finalRating}/5.0):\n${critique}`);
      setData(prev => ({ ...prev, interviewRating: finalRating }));
      showToast("Interview Complete!", `Your final rating is ${finalRating}/5.0.`);
    } catch (error) {
      console.error('Error evaluating performance:', error);
      showToast("AI Error", "Could not generate final critique.", "destructive");
    } finally {
      resetInterview();
      setLoadingState(false);
    }
  };

  const resetInterview = () => {
    setInterviewActive(false);
    setInterviewStep(0);
    setStatusText('Click to begin your technical interview simulation.');
    setCurrentQuestion('(Question will appear here)');
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const toggleMute = () => {
    const newMutedState = !isMuted;
    setMuted(newMutedState);
    if (newMutedState && isSpeaking) {
      cancel();
    }
  };
  
  if (!isClient) {
    return (
      <Card className="bg-pink-50/50 border-pink-500 border-t-4">
        <CardHeader>
          <CardTitle className="text-pink-700 flex items-center">
            <Headphones className="w-5 h-5 mr-2" />
            Live Voice Interview Simulator
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center text-center">
          <p className="mb-4 text-gray-600">The interview simulator is now on its own page.</p>
          <Button asChild className="w-full bg-pink-600 hover:bg-pink-700">
            <Link href="/interview">
              <ArrowRight className="w-5 h-5 mr-2" /> Go to Interview Page
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }
  
  if (!isStandalonePage) {
    return (
       <Card className="bg-pink-50/50 border-pink-500 border-t-4">
        <CardHeader>
          <CardTitle className="text-pink-700 flex items-center">
            <Headphones className="w-5 h-5 mr-2" />
            Live Voice Interview Simulator
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center text-center">
          <p className="mb-4 text-gray-600">The interview simulator is now on its own page.</p>
          <Button asChild className="w-full bg-pink-600 hover:bg-pink-700">
            <Link href="/interview">
              <ArrowRight className="w-5 h-5 mr-2" /> Go to Interview Page
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }


  return (
    <Card className="bg-pink-50/50 border-pink-500 border-t-4">
      <CardHeader>
        <CardTitle className="text-pink-700 flex items-center">
          <Headphones className="w-5 h-5 mr-2" />
          Live Voice Interview Simulator
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!isInterviewActive ? (
          <Button onClick={startInterview} className="w-full bg-pink-600 hover:bg-pink-700">
            <Mic className="w-5 h-5 mr-2" /> Start Live Interview
          </Button>
        ) : (
          <div className="space-y-4">
             <div className="p-4 bg-white border border-pink-200 rounded-lg">
                <p className="text-sm font-semibold text-pink-600 mb-1">Interviewer (Question {interviewStep}/{MAX_INTERVIEW_STEPS}):</p>
                <p className="text-lg font-medium text-gray-800 min-h-[40px]">{currentQuestion}</p>
             </div>

             <div className="p-4 bg-white border border-pink-200 rounded-lg">
                <Label className="block text-sm font-medium text-pink-600 mb-2">Your Response:</Label>
                <Textarea
                  id="textResponseInput"
                  rows={3}
                  placeholder="Speak or type your answer here..."
                  className="mb-2 resize-none"
                  value={userResponse}
                  onChange={(e) => setUserResponse(e.target.value)}
                />
                <div className="flex justify-between items-center gap-2">
                    <div className="flex gap-2">
                      <Button onClick={handleResponse} size="sm" className="bg-blue-600 hover:bg-blue-700">
                        <Send className="w-4 h-4 mr-2" /> Send
                      </Button>
                      <Button onClick={handleVoiceToggle} size="sm" variant={isListening ? 'destructive' : 'default'} className="bg-green-600 hover:bg-green-700">
                        {isListening ? <Square className="w-4 h-4 mr-2"/> : <Mic className="w-4 h-4 mr-2" />}
                        {isListening ? 'Stop' : 'Speak'}
                      </Button>
                    </div>
                    {isListening && <div className="text-sm text-gray-500 flex items-center"><Mic className="w-4 h-4 inline mr-1 animate-pulse text-red-500"/> Listening...</div>}
                </div>
             </div>
             
             <div id="interviewLog" ref={logRef} className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm h-[200px] overflow-y-auto space-y-2">
                {interviewHistory.length === 0 ? (
                    <p className="text-gray-500">Interview history will be logged here.</p>
                ) : (
                    interviewHistory.map((item, index) => (
                        <div key={index} className={`log-item ${item.role === 'model' ? 'interviewer' : 'user'}`}>
                           <p className="font-bold capitalize">{item.role === 'model' ? 'Interviewer' : 'You'}:</p>
                           <p className="whitespace-pre-wrap">{item.parts[0].text}</p>
                        </div>
                    ))
                )}
             </div>

            <div className="flex justify-center mt-2 gap-2">
                <Button onClick={toggleMute} variant="outline" size="sm">
                  {isMuted ? <VolumeX className="w-4 h-4 mr-2" /> : <Volume2 className="w-4 h-4 mr-2" />}
                  {isMuted ? 'Unmute' : 'Mute'}
                </Button>
                <Button onClick={handleSkipQuestion} variant="outline" size="sm" className="bg-yellow-500 text-white hover:bg-yellow-600">
                  <SkipForward className="w-4 h-4 mr-2" /> Skip Question
                </Button>
            </div>
             <p id="interviewStatus" className="text-sm mt-2 text-center text-gray-600">{statusText}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
