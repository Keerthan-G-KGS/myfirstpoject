'use client';

import { useContext, useRef, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileCheck, Rocket } from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import { fileToBase64, generateFileHash } from '@/lib/utils';
import { analyzeResume } from '@/ai/flows';

export default function ResumeAnalyzer() {
  const context = useContext(AppContext);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');

  if (!context) return null;
  
  const { data, setData, setLoadingState, showToast } = context;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name);
    } else {
      setFileName('');
    }
  };

  const handleAnalyze = async () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      showToast("No File", "Please select a resume file first.", "destructive");
      return;
    }

    setLoadingState(true, 'Analyzing resume...');
    try {
      // Check cache first
      const fileHash = await generateFileHash(file);
      const storageKey = `resume_analysis_${fileHash}`;
      const cachedAnalysis = localStorage.getItem(storageKey);

      if (cachedAnalysis) {
        const parsedCache = JSON.parse(cachedAnalysis);
        setData(prev => ({ ...prev, resumeScore: parsedCache.score, resumeCritique: parsedCache.critique }));
        showToast("Cached Result", "Loaded analysis from cache for this resume.");
        return;
      }
      
      const base64Data = await fileToBase64(file);
      const mimeType = file.type || 'application/octet-stream';

      const result = await analyzeResume({ resumeDataUri: `data:${mimeType};base64,${base64Data}` });

      const score = Math.round(Math.min(100, Math.max(0, result.score || 0)));
      const critique = result.critique || 'No detailed critique provided.';

      // Update context and cache
      setData(prev => ({ ...prev, resumeScore: score, resumeCritique: critique }));
      localStorage.setItem(storageKey, JSON.stringify({ score, critique, timestamp: new Date().toISOString() }));
      
      showToast("Analysis Complete", `Your resume scored ${score}%.`);

    } catch (error) {
      console.error('Resume analysis failed:', error);
      showToast("Analysis Failed", "An error occurred during resume analysis.", "destructive");
    } finally {
      setLoadingState(false);
    }
  };

  return (
    <Card className="bg-purple-50/50 border-purple-500 border-t-4">
      <CardHeader>
        <CardTitle className="text-purple-800 flex items-center">
          <FileCheck className="w-6 h-6 mr-2" /> AI Resume Analyzer
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Label htmlFor="resumeFile">Upload Resume (Image or PDF)</Label>
            <Input
              type="file"
              id="resumeFile"
              accept="image/*,application/pdf"
              ref={fileInputRef}
              onChange={handleFileChange}
            />
            {fileName && <p className="text-xs text-muted-foreground mt-1">Selected: {fileName}</p>}
          </div>
          <Button onClick={handleAnalyze} className="w-full bg-purple-600 hover:bg-purple-700 shadow-md">
            <Rocket className="w-5 h-5 mr-2" />
            Analyze and Critique Resume
          </Button>
          <div className="mt-4 p-3 bg-white border border-purple-200 rounded-lg flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">
              Latest Resume Quality Score:
            </span>
            <span className="text-xl font-extrabold text-purple-600">
              {data.resumeScore > 0 ? `${data.resumeScore}%` : '--'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
