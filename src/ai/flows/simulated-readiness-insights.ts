// This file is machine-generated - edit at your own risk!
'use server';
/**
 * @fileOverview Generates personalized feedback on aptitude and interview performance.
 *
 * - generateReadinessInsights - A function that generates readiness insights based on input data.
 * - ReadinessInsightsInput - The input type for the generateReadinessInsights function.
 * - ReadinessInsightsOutput - The return type for the generateReadinessInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReadinessInsightsInputSchema = z.object({
  aptitudeScore: z.number().describe('The aptitude test score (0-100).'),
  interviewRating: z.number().describe('The mock interview rating (1-5).'),
});
export type ReadinessInsightsInput = z.infer<typeof ReadinessInsightsInputSchema>;

const ReadinessInsightsOutputSchema = z.object({
  aptitudeFeedback: z.string().describe('Personalized feedback on aptitude performance.'),
  interviewFeedback: z.string().describe('Personalized feedback on interview performance.'),
});
export type ReadinessInsightsOutput = z.infer<typeof ReadinessInsightsOutputSchema>;

export async function generateReadinessInsights(input: ReadinessInsightsInput): Promise<ReadinessInsightsOutput> {
  return readinessInsightsFlow(input);
}

const readinessInsightsPrompt = ai.definePrompt({
  name: 'readinessInsightsPrompt',
  input: {schema: ReadinessInsightsInputSchema},
  output: {schema: ReadinessInsightsOutputSchema},
  prompt: `You are a career coach providing feedback to students.

  Based on the aptitude test score and interview rating, generate personalized feedback.

  Aptitude Score: {{aptitudeScore}}
  Interview Rating: {{interviewRating}}

  Aptitude Feedback: Provide feedback on aptitude performance, suggesting areas for improvement.
  Interview Feedback: Provide feedback on interview performance, focusing on communication skills, technical knowledge, and vocabulary.  

  Ensure the feedback is encouraging and actionable.
`,
});

const readinessInsightsFlow = ai.defineFlow(
  {
    name: 'readinessInsightsFlow',
    inputSchema: ReadinessInsightsInputSchema,
    outputSchema: ReadinessInsightsOutputSchema,
  },
  async input => {
    const {output} = await readinessInsightsPrompt(input);
    return output!;
  }
);
