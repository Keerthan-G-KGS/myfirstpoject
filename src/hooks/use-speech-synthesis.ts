'use client';

import { useState, useEffect, useRef } from 'react';

export const useSpeechSynthesis = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const handleEnd = () => {
      setIsSpeaking(false);
    };

    const utterance = utteranceRef.current;
    if (utterance) {
      utterance.addEventListener('end', handleEnd);
    }
    
    // Cleanup on unmount
    return () => {
      if (utterance) {
        utterance.removeEventListener('end', handleEnd);
      }
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
    };
  }, [utteranceRef.current]);

  const speak = (text: string) => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    
    const newUtterance = new SpeechSynthesisUtterance(text);
    // Optional: Configure voice, rate, pitch
    newUtterance.rate = 1.0;
    newUtterance.pitch = 1.0;
    
    utteranceRef.current = newUtterance;
    
    setIsSpeaking(true);
    window.speechSynthesis.speak(newUtterance);
  };

  const cancel = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  return { isSpeaking, speak, cancel };
};
