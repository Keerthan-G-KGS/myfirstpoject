'use server';

/**
 * @fileOverview An AI agent to evaluate a user's answer to an aptitude question.
 *
 * - evaluateAptitudeAnswer - A function that evaluates the user's answer.
 * - EvaluateAptitudeAnswerInput - The input type for the evaluateAptitudeAnswer function.
 * - EvaluateAptitudeAnswerOutput - The return type for the evaluateAptitudeAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EvaluateAptitudeAnswerInputSchema = z.object({
  question: z.string().describe('The aptitude question that was asked.'),
  options: z.array(z.string()).describe('The multiple-choice options provided.'),
  correctAnswer: z.string().describe('The correct option (e.g., "A").'),
  userAnswer: z.string().describe('The user\'s spoken or written answer.'),
});
export type EvaluateAptitudeAnswerInput = z.infer<typeof EvaluateAptitudeAnswerInputSchema>;

const EvaluateAptitudeAnswerOutputSchema = z.object({
  isCorrect: z.boolean().describe('Whether the user\'s answer is correct.'),
  reasoning: z.string().describe('A brief explanation of why the user\'s answer is correct or incorrect.'),
});
export type EvaluateAptitudeAnswerOutput = z.infer<typeof EvaluateAptitudeAnswerOutputSchema>;

export async function evaluateAptitudeAnswer(
  input: EvaluateAptitudeAnswerInput
): Promise<EvaluateAptitudeAnswerOutput> {
  return evaluateAptitudeAnswerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'evaluateAptitudeAnswerPrompt',
  input: {schema: EvaluateAptitudeAnswerInputSchema},
  output: {schema: EvaluateAptitudeAnswerOutputSchema},
  prompt: `You are an aptitude test evaluator. Your task is to determine if the user's answer to a multiple-choice question is correct.

Question: {{{question}}}
Options:
{{#each options}}
- {{{this}}}
{{/each}}

Correct Answer: {{{correctAnswer}}}
User's Answer: {{{userAnswer}}}

Analyze the user's answer. The user might say the letter (e.g., "A"), the text of the answer, or something similar.
Determine if their response correctly identifies the answer associated with the 'correctAnswer' letter.

Your response MUST be in the exact JSON format specified.
`,
});

const evaluateAptitudeAnswerFlow = ai.defineFlow(
  {
    name: 'evaluateAptitudeAnswerFlow',
    inputSchema: EvaluateAptitudeAnswerInputSchema,
    outputSchema: EvaluateAptitudeAnswerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
