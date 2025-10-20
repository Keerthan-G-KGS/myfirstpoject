'use client';

import { useState, useContext, useEffect, useRef, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Brain,
  Mic,
  Send,
  Square,
  Volume2,
  VolumeX,
  Bot,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';
import { generateAptitudeQuestion, evaluateAptitudeAnswer } from '@/ai/flows';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';

const TOTAL_QUESTIONS = 5;

type QuestionState = {
  question: string;
  options: string[];
  correctAnswer: string;
  userSelection?: string;
  isCorrect?: boolean;
  evaluation?: string;
};

export default function AptitudeTestSimulator() {
  const context = useContext(AppContext);
  const { setData, setLoadingState, showToast } = context!;

  const [isTestActive, setTestActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [questions, setQuestions] = useState<QuestionState[]>([]);
  const [isMuted, setMuted] = useState(false);
  const [userAnswer, setUserAnswer] = useState('');

  const { isListening, transcript, startListening, stopListening, error: speechError } = useSpeechRecognition();
  const { isSpeaking, speak, cancel } = useSpeechSynthesis();

  useEffect(() => {
    if (transcript) {
      setUserAnswer(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    if (speechError) {
      showToast("Speech Error", speechError, "destructive");
    }
  }, [speechError, showToast]);

  const speakText = useCallback((text: string) => {
    if (!isMuted) {
      speak(text);
    }
  }, [isMuted, speak]);

  const fetchQuestion = useCallback(async () => {
    if (currentStep >= TOTAL_QUESTIONS) {
      setLoadingState(false);
      setTestActive(false);
      const score = (questions.filter(q => q.isCorrect).length / TOTAL_QUESTIONS) * 100;
      setData(prev => ({...prev, aptitudeScore: score }));
      showToast("Test Complete!", `You scored ${score}%.`);
      return;
    }

    setLoadingState(true, `Generating Question ${currentStep + 1}...`);
    try {
      const questionHistory = questions.map(q => q.question);
      const result = await generateAptitudeQuestion({ topic: 'Mixed', questionHistory });
      setQuestions(prev => [...prev, result]);
      speakText(`Question ${currentStep + 1}: ${result.question}`);
    } catch (error) {
      console.error("Error generating aptitude question:", error);
      showToast("AI Error", "Failed to generate a question.", "destructive");
    } finally {
      setLoadingState(false);
    }
  }, [currentStep, questions, setLoadingState, showToast, speakText, setData]);

  const startTest = () => {
    setTestActive(true);
    setCurrentStep(0);
    setQuestions([]);
    fetchQuestion();
  };

  const handleAnswerSubmit = async () => {
    const currentQ = questions[currentStep];
    if (!currentQ) {
        showToast("Wait", "Question is not ready yet.", "default");
        return;
    }

    if (!userAnswer && !currentQ.userSelection) {
      showToast("No Answer", "Please select an option or speak your answer.", "default");
      return;
    }
    
    // Prioritize radio button selection
    const finalUserAnswer = currentQ.userSelection ? `Option ${currentQ.userSelection}` : userAnswer;

    setLoadingState(true, "Evaluating answer...");
    try {
      const { isCorrect, reasoning } = await evaluateAptitudeAnswer({
        ...currentQ,
        userAnswer: finalUserAnswer,
      });

      setQuestions(prev => prev.map((q, i) => i === currentStep ? { ...q, isCorrect, evaluation: reasoning, userSelection: currentQ.userSelection || userAnswer } : q));
      speakText(isCorrect ? "Correct." : "Incorrect.");

      // Move to next question after a delay
      setTimeout(() => {
        setCurrentStep(prev => prev + 1);
        setUserAnswer('');
      }, 2000);

    } catch (error) {
       console.error("Error evaluating answer:", error);
       showToast("AI Error", "Failed to evaluate your answer.", "destructive");
    } finally {
        setLoadingState(false);
    }
  };

  useEffect(() => {
    if(isTestActive && currentStep > 0 && currentStep > questions.length - 1){
        fetchQuestion();
    }
  }, [currentStep, isTestActive, fetchQuestion, questions.length]);

  const handleVoiceToggle = () => {
    if (isListening) stopListening();
    else startListening();
  };

  const toggleMute = () => {
    if (isSpeaking) cancel();
    setMuted(!isMuted);
  };
  
  const currentQuestion = questions[currentStep];
  const progress = (currentStep / TOTAL_QUESTIONS) * 100;

  return (
    <Card className="bg-green-50/50 border-green-500 border-t-4">
      <CardHeader>
        <CardTitle className="text-green-700 flex items-center">
          <Brain className="w-5 h-5 mr-2" />
          Live Aptitude Test Simulator
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!isTestActive ? (
          <div className="text-center">
            <p className="mb-4">
              This is a {TOTAL_QUESTIONS}-question live aptitude test. You can speak your answers or select them.
            </p>
            <Button onClick={startTest} className="w-full bg-green-600 hover:bg-green-700">
              <Bot className="w-5 h-5 mr-2" /> Start Test
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Progress value={progress} className="w-full" />
            <p className="text-center font-semibold">Question {currentStep + 1} of {TOTAL_QUESTIONS}</p>

            {currentQuestion && (
              <div className="p-4 bg-white border border-green-200 rounded-lg space-y-4">
                <p className="text-lg font-medium text-gray-800">{currentQuestion.question}</p>
                
                <RadioGroup 
                    value={currentQuestion.userSelection} 
                    onValueChange={(value) => {
                        setQuestions(prev => prev.map((q, i) => i === currentStep ? { ...q, userSelection: value } : q))
                    }}
                    disabled={currentQuestion.isCorrect !== undefined}
                >
                  {currentQuestion.options.map((opt, idx) => {
                    const optionLetter = String.fromCharCode(65 + idx);
                    const isSelected = currentQuestion.userSelection === optionLetter;
                    const isCorrect = currentQuestion.correctAnswer === optionLetter;
                    
                    let stateIndicator = null;
                    if (currentQuestion.isCorrect !== undefined && isSelected) {
                        stateIndicator = isCorrect ? <CheckCircle2 className="text-green-500" /> : <XCircle className="text-red-500" />;
                    } else if (currentQuestion.isCorrect !== undefined && isCorrect) {
                        stateIndicator = <CheckCircle2 className="text-green-500" />;
                    }

                    return (
                      <div key={idx} className="flex items-center space-x-2">
                        <RadioGroupItem value={optionLetter} id={`option-${optionLetter}`} />
                        <Label htmlFor={`option-${optionLetter}`} className="flex-1">{opt}</Label>
                        {stateIndicator}
                      </div>
                    )
                  })}
                </RadioGroup>
                {currentQuestion.evaluation && (
                    <div className={`p-2 rounded-md text-sm ${currentQuestion.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {currentQuestion.evaluation}
                    </div>
                )}
              </div>
            )}
            
             <div className="flex justify-between items-center gap-2">
                <div className="flex-1">
                     <p className="text-xs text-muted-foreground">Spoken answer: "{userAnswer}"</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleVoiceToggle} size="sm" variant={isListening ? 'destructive' : 'default'} className="bg-blue-600 hover:bg-blue-700">
                    {isListening ? <Square className="w-4 h-4"/> : <Mic className="w-4 h-4" />}
                  </Button>
                   <Button onClick={handleAnswerSubmit} size="sm" className="bg-green-600 hover:bg-green-700" disabled={currentQuestion?.isCorrect !== undefined}>
                     <Send className="w-4 h-4" />
                  </Button>
                </div>
            </div>
          </div>
        )}
      </CardContent>
      {isTestActive && (
          <CardFooter className="flex justify-center">
             <Button onClick={toggleMute} variant="outline" size="sm">
                {isMuted ? <VolumeX className="w-4 h-4 mr-2" /> : <Volume2 className="w-4 h-4 mr-2" />}
                {isMuted ? 'Unmute' : 'Mute'}
            </Button>
          </CardFooter>
      )}
    </Card>
  );
}
