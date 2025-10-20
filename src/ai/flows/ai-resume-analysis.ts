'use server';

/**
 * @fileOverview An AI agent to analyze and critique resumes.
 *
 * - analyzeResume - A function that handles the resume analysis process.
 * - AnalyzeResumeInput - The input type for the analyzeResume function.
 * - AnalyzeResumeOutput - The return type for the analyzeResume function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeResumeInputSchema = z.object({
  resumeDataUri: z
    .string()
    .describe(
      "A resume file (Image or PDF) as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeResumeInput = z.infer<typeof AnalyzeResumeInputSchema>;

const AnalyzeResumeOutputSchema = z.object({
  score: z
    .number()
    .describe('A score between 0 and 100 representing the resume quality.'),
  critique: z.string().describe('A detailed critique of the resume.'),
});
export type AnalyzeResumeOutput = z.infer<typeof AnalyzeResumeOutputSchema>;

export async function analyzeResume(input: AnalyzeResumeInput): Promise<AnalyzeResumeOutput> {
  return analyzeResumeFlow(input);
}

const analyzeResumePrompt = ai.definePrompt({
  name: 'analyzeResumePrompt',
  input: {schema: AnalyzeResumeInputSchema},
  output: {schema: AnalyzeResumeOutputSchema},
  prompt: `Analyze this resume as a professional HR recruiter. Provide a consistent, objective evaluation.

RESUME ANALYSIS CRITERIA:
1. FORMATTING (20 points): Professional layout, clear sections, readability, consistency
2. CONTENT (40 points): Relevant skills, quantifiable achievements, clear experience descriptions, education details
3. IMPACT (40 points): Strong action verbs, measurable results, relevance to target roles, overall persuasiveness

SCORING GUIDELINES:
- 90-100: Exceptional - Minimal improvements needed
- 80-89: Strong - Minor enhancements possible
- 70-79: Good - Several areas for improvement
- 60-69: Fair - Needs significant work
- Below 60: Poor - Major revisions required

Your response MUST be in this exact JSON format:
{
    "score": [number between 0-100],
    "critique": "[detailed analysis covering formatting, content, and impact with specific examples]"
}

Be objective and consistent. Same resumes should receive similar scores and feedback.

Resume: {{media url=resumeDataUri}}`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const analyzeResumeFlow = ai.defineFlow(
  {
    name: 'analyzeResumeFlow',
    inputSchema: AnalyzeResumeInputSchema,
    outputSchema: AnalyzeResumeOutputSchema,
  },
  async input => {
    const {output} = await analyzeResumePrompt(input);
    return output!;
  }
);
