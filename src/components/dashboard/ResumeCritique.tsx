'use client';

import { useContext, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ClipboardList, Square, Volume2, VolumeX } from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';

export default function ResumeCritique() {
  const context = useContext(AppContext);
  const [isMuted, setIsMuted] = useState(false);
  const { isSpeaking, speak, cancel } = useSpeechSynthesis();

  if (!context) return null;

  const { data } = context;

  const hasValidCritique =
    data.resumeCritique && !data.resumeCritique.includes('Upload your resume');
  
  const handleReadAloud = () => {
    if (isSpeaking) {
      cancel();
    } else if (hasValidCritique && !isMuted) {
      speak(data.resumeCritique);
    }
  };

  const toggleMute = () => {
    if (isSpeaking) {
      cancel();
    }
    setIsMuted(!isMuted);
  };
  
  return (
    <Card className="bg-purple-50/50 border-purple-500 border-t-4">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-purple-700 flex items-center">
            <ClipboardList className="w-5 h-5 mr-2" />
            Resume Analysis Critique
          </CardTitle>
          <div className="flex gap-2">
            <Button onClick={toggleMute} variant="ghost" size="icon" className="h-8 w-8">
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            <Button
              onClick={handleReadAloud}
              disabled={!hasValidCritique || isMuted}
              size="sm"
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isSpeaking ? <Square className="w-4 h-4 mr-2"/> : <Volume2 className="w-4 h-4 mr-2" />}
              {isSpeaking ? 'Stop' : 'Read'}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div
          className="p-3 bg-white border border-purple-200 rounded-lg text-sm text-gray-700 min-h-[100px] max-h-[300px] overflow-y-auto"
          dangerouslySetInnerHTML={{ __html: data.resumeCritique.replace(/\n/g, '<br />') || '<p>Upload your resume and click \'Analyze\' to receive detailed feedback.</p>'}}
        />
      </CardContent>
    </Card>
  );
}
