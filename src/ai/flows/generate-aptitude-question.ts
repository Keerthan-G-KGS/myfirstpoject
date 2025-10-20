'use server';

/**
 * @fileOverview An AI agent to generate aptitude test questions.
 *
 * - generateAptitudeQuestion - A function that generates an aptitude question.
 * - AptitudeQuestionInput - The input type for the generateAptitudeQuestion function.
 * - AptitudeQuestionOutput - The return type for the generateAptitudeQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AptitudeQuestionInputSchema = z.object({
  topic: z
    .enum(['Quantitative', 'Logical Reasoning', 'Verbal Ability', 'Mixed'])
    .describe('The topic for the aptitude question.'),
  questionHistory: z.array(z.string()).describe('A list of questions that have already been asked.'),
});
export type AptitudeQuestionInput = z.infer<typeof AptitudeQuestionInputSchema>;

const AptitudeQuestionOutputSchema = z.object({
  question: z.string().describe('The aptitude question text.'),
  options: z.array(z.string()).describe('A list of 4 multiple-choice options (A, B, C, D).'),
  correctAnswer: z.string().describe('The correct option, e.g., "A".'),
});
export type AptitudeQuestionOutput = z.infer<typeof AptitudeQuestionOutputSchema>;

export async function generateAptitudeQuestion(
  input: AptitudeQuestionInput
): Promise<AptitudeQuestionOutput> {
  return generateAptitudeQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAptitudeQuestionPrompt',
  input: {schema: AptitudeQuestionInputSchema},
  output: {schema: AptitudeQuestionOutputSchema},
  prompt: `You are an expert aptitude test creator. Generate a unique, new multiple-choice aptitude question on the given topic.

Topic: {{{topic}}}

Do not repeat any questions from this list:
{{#if questionHistory}}
{{#each questionHistory}}
- {{{this}}}
{{/each}}
{{else}}
(No history)
{{/if}}

The question should be clear and concise.
Provide 4 distinct multiple-choice options, labeled A, B, C, and D.
Specify the correct answer.

Your response MUST be in the exact JSON format specified.
`,
});

const generateAptitudeQuestionFlow = ai.defineFlow(
  {
    name: 'generateAptitudeQuestionFlow',
    inputSchema: AptitudeQuestionInputSchema,
    outputSchema: AptitudeQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
