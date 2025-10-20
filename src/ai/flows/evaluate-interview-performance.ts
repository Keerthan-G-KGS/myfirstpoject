'use server';

/**
 * @fileOverview A flow to evaluate a user's mock technical interview performance.
 *
 * - evaluateInterviewPerformance - A function that evaluates the interview based on the interview history.
 * - EvaluateInterviewPerformanceInput - The input type for the evaluateInterviewPerformance function.
 * - EvaluateInterviewPerformanceOutput - The return type for the evaluateInterviewPerformance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const EvaluateInterviewPerformanceInputSchema = z.object({
  interviewHistory: z.array(
    z.object({
      role: z.enum(['user', 'model']),
      parts: z.array(z.object({text: z.string()})),
    })
  ).describe('The history of the interview, including questions and answers.'),
});
export type EvaluateInterviewPerformanceInput = z.infer<typeof EvaluateInterviewPerformanceInputSchema>;

const EvaluateInterviewPerformanceOutputSchema = z.object({
  rating: z.number().min(1).max(5).describe('Overall rating for the candidate, from 1.0 to 5.0.'),
  critique: z.string().describe('Detailed critique summarizing technical knowledge, communication skills, and areas for improvement.'),
});
export type EvaluateInterviewPerformanceOutput = z.infer<typeof EvaluateInterviewPerformanceOutputSchema>;

export async function evaluateInterviewPerformance(input: EvaluateInterviewPerformanceInput): Promise<EvaluateInterviewPerformanceOutput> {
  return evaluateInterviewPerformanceFlow(input);
}

const evaluateInterviewPerformancePrompt = ai.definePrompt({
  name: 'evaluateInterviewPerformancePrompt',
  input: {schema: z.object({
    interviewHistory: z.string(),
  })},
  output: {schema: EvaluateInterviewPerformanceOutputSchema},
  prompt: `You are a senior technical interviewer evaluating a candidate's performance in a mock interview. Based on the provided interview history (JSON format), provide an overall rating from 1.0 to 5.0 (with 5.0 being excellent) and a detailed critique summarizing their technical knowledge, communication skills, and areas for improvement.

The 'model' role is the interviewer, and the 'user' role is the candidate.

Interview History (JSON):
{{{interviewHistory}}}

Your response MUST be in JSON format. Do not add any extra text or markdown formatting.
Example Response:
{
  "rating": 4.2,
  "critique": "The candidate demonstrated strong fundamental knowledge of data structures... However, they could improve on explaining their thought process more clearly..."
}

Ensure the critique is comprehensive and actionable.`,
  config: {
    responseMimeType: "application/json",
  }
});


const evaluateInterviewPerformanceFlow = ai.defineFlow(
  {
    name: 'evaluateInterviewPerformanceFlow',
    inputSchema: EvaluateInterviewPerformanceInputSchema,
    outputSchema: EvaluateInterviewPerformanceOutputSchema,
  },
  async input => {
    const {output} = await evaluateInterviewPerformancePrompt({
        interviewHistory: JSON.stringify(input.interviewHistory),
    });
    
    if (!output || typeof output.rating !== 'number' || typeof output.critique !== 'string') {
        throw new Error('The AI model returned an invalid response format for the interview evaluation.');
    }
    
    return output;
  }
);
