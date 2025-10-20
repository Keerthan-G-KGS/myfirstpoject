'use server';
/**
 * @fileOverview An AI agent to generate technical interview questions based on user background and interview history.
 *
 * - generateTechnicalInterviewQuestion - A function that generates a technical interview question.
 * - TechnicalInterviewQuestionInput - The input type for the generateTechnicalInterviewQuestion function.
 * - TechnicalInterviewQuestionOutput - The return type for the generateTechnicalInterviewQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TechnicalInterviewQuestionInputSchema = z.object({
  certifications: z.string().describe('The certifications of the user.'),
  projects: z.string().describe('The projects the user has worked on.'),
  interviewStep: z.number().describe('The current step in the interview process.'),
  interviewHistory: z.array(
    z.object({
      role: z.enum(['user', 'model']),
      parts: z.array(z.object({text: z.string()})),
    })
  ).describe('The history of the interview so far, to avoid asking repeated questions.'),
});
export type TechnicalInterviewQuestionInput = z.infer<typeof TechnicalInterviewQuestionInputSchema>;

const TechnicalInterviewQuestionOutputSchema = z.object({
  question: z.string().describe('A technical interview question.'),
});
export type TechnicalInterviewQuestionOutput = z.infer<typeof TechnicalInterviewQuestionOutputSchema>;

export async function generateTechnicalInterviewQuestion(
  input: TechnicalInterviewQuestionInput
): Promise<TechnicalInterviewQuestionOutput> {
  return generateTechnicalInterviewQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTechnicalInterviewQuestionPrompt',
  input: {schema: z.object({
    certifications: z.string(),
    projects: z.string(),
    interviewStep: z.number(),
    interviewHistory: z.string(), // Changed to string
  })},
  output: {schema: TechnicalInterviewQuestionOutputSchema},
  prompt: `You are a professional technical interviewer for a general software role. You will ask one question based on the candidate's profile and the interview history.

  The candidate's background is:
  Projects: {{{projects}}}
  Certifications: {{{certifications}}}.

  The interview so far:
  {{{interviewHistory}}}

  Based on the history, ask a NEW, relevant question. Do not repeat topics.
  You MUST ONLY respond with the next question. Do not provide feedback or commentary. This is interview step {{{interviewStep}}}.
  `,
});

const generateTechnicalInterviewQuestionFlow = ai.defineFlow(
  {
    name: 'generateTechnicalInterviewQuestionFlow',
    inputSchema: TechnicalInterviewQuestionInputSchema,
    outputSchema: TechnicalInterviewQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt({
      ...input,
      interviewHistory: JSON.stringify(input.interviewHistory),
    });
    return {
      question: output!.question,
    };
  }
);
