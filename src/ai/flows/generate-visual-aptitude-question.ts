'use server';

/**
 * @fileOverview An AI agent to generate visual aptitude test questions.
 *
 * - generateVisualAptitudeQuestion - A function that generates a visual aptitude question.
 * - VisualAptitudeQuestionInput - The input type for the generateVisualAptitudeQuestion function.
 * - VisualAptitudeQuestionOutput - The return type for the generateVisualAptitudeQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VisualAptitudeQuestionInputSchema = z.object({
  topic: z
    .enum(['Pattern Recognition', 'Spatial Reasoning', 'Logical Reasoning', 'Abstract Reasoning'])
    .describe('The topic for the visual aptitude question.'),
  questionHistory: z.array(z.string()).describe('A list of questions that have already been asked to avoid duplicates.'),
});
export type VisualAptitudeQuestionInput = z.infer<typeof VisualAptitudeQuestionInputSchema>;

const VisualAptitudeQuestionOutputSchema = z.object({
  question: z.string().describe('The visual aptitude question text.'),
  imageDataUri: z.string().describe("A data URI of a generated SVG image for the question. It must be a self-contained, renderable, black and white SVG string formatted as a proper base64 encoded data URI: 'data:image/svg+xml;base64,<encoded_data>'."),
  options: z.array(z.string()).describe('A list of 4 multiple-choice options (A, B, C, D).'),
  correctAnswer: z.string().describe('The correct option, e.g., "A".'),
  explanation: z.string().describe('A brief explanation of the correct answer.'),
});
export type VisualAptitudeQuestionOutput = z.infer<typeof VisualAptitudeQuestionOutputSchema>;

export async function generateVisualAptitudeQuestion(
  input: VisualAptitudeQuestionInput
): Promise<VisualAptitudeQuestionOutput> {
  return generateVisualAptitudeQuestionFlow(input);
}

const svgGenerationPrompt = ai.definePrompt({
    name: 'generateVisualAptitudeSVG',
    input: { schema: VisualAptitudeQuestionInputSchema },
    output: { schema: VisualAptitudeQuestionOutputSchema },
    prompt: `You are an expert aptitude test creator specializing in visual puzzles. Your task is to generate a new visual aptitude question based on the provided topic.

Topic: {{{topic}}}

Do not repeat any questions from this list:
{{#if questionHistory}}
{{#each questionHistory}}
- {{{this}}}
{{/each}}
{{else}}
(No history)
{{/if}}

You MUST create a visual puzzle as a self-contained, renderable, black and white SVG string using simple geometric shapes.
Based on the SVG you created, provide a multiple-choice question with 4 options (A, B, C, D), identify the correct answer, and provide a brief explanation.

Your response MUST be in the exact JSON format specified. The SVG string must be embedded in the 'imageDataUri' field.
The 'imageDataUri' must be a correctly formatted base64 encoded data URI.
`,
});


const generateVisualAptitudeQuestionFlow = ai.defineFlow(
  {
    name: 'generateVisualAptitudeQuestionFlow',
    inputSchema: VisualAptitudeQuestionInputSchema,
    outputSchema: VisualAptitudeQuestionOutputSchema,
  },
  async input => {
    const { output } = await svgGenerationPrompt(input);

    if (!output || !output.imageDataUri) {
      throw new Error('The model did not return the expected SVG output for the visual question.');
    }

    // The model is instructed to return a raw SVG string. We must encode it and format as a data URI.
    // This logic handles cases where the model might return a pre-formatted data URI or raw SVG.
    let svgString = output.imageDataUri;
    if (svgString.startsWith('data:image/svg+xml;base64,')) {
        // If it's already a data URI, just use it.
        return output;
    }
    if (svgString.startsWith('<svg')) {
        const base64Svg = Buffer.from(svgString).toString('base64');
        const imageDataUri = `data:image/svg+xml;base64,${base64Svg}`;
        return {
            ...output,
            imageDataUri: imageDataUri,
        };
    }
    
    throw new Error('The model returned an invalid SVG format.');
  }
);
    
