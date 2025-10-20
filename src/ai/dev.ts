'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/ai-resume-analysis.ts';
import '@/ai/flows/generate-technical-interview-question.ts';
import '@/ai/flows/evaluate-interview-performance.ts';
import '@/ai/flows/simulated-readiness-insights.ts';
import '@/ai/flows/generate-aptitude-question.ts';
import '@/ai/flows/evaluate-aptitude-answer.ts';
import '@/ai/flows/generate-visual-aptitude-question.ts';
