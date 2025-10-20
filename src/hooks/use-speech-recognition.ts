'use client';

import { useState, useEffect, useRef } from 'react';

let recognition: SpeechRecognition | null = null;
if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
}

export const useSpeechRecognition = () => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [error, setError] = useState<string | null>(null);
    const recognitionRef = useRef<SpeechRecognition | null>(recognition);
    
    useEffect(() => {
        const recog = recognitionRef.current;
        if (!recog) {
            setError("Speech Recognition not supported in this browser.");
            return;
        }

        const handleResult = (event: SpeechRecognitionEvent) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript) {
              setTranscript(prev => prev ? `${prev} ${finalTranscript}`: finalTranscript);
            }
        };

        const handleError = (event: SpeechRecognitionErrorEvent) => {
            console.error('Speech recognition error', event.error);
            setError(event.error);
            setIsListening(false);
        };

        const handleEnd = () => {
            setIsListening(false);
        };
        
        recog.addEventListener('result', handleResult);
        recog.addEventListener('error', handleError);
        recog.addEventListener('end', handleEnd);

        return () => {
            recog.removeEventListener('result', handleResult);
            recog.removeEventListener('error', handleError);
            recog.removeEventListener('end', handleEnd);
            if (recog.state === 'listening') {
              recog.stop();
            }
        };
    }, []);

    const startListening = () => {
        if (isListening || !recognitionRef.current) return;
        try {
            setTranscript('');
            setError(null);
            recognitionRef.current.start();
            setIsListening(true);
        } catch (err) {
            console.error("Speech recognition start error", err);
        }
    };

    const stopListening = () => {
        if (!isListening || !recognitionRef.current) return;
        recognitionRef.current.stop();
        setIsListening(false);
    };

    return { isListening, transcript, startListening, stopListening, error };
};
