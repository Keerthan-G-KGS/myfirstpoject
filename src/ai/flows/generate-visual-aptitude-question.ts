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
  imageDataUri: z.string().describe("A data URI of a generated SVG image for the question. It must include a MIME type and use Base64 encoding. Expected format: 'data:image/svg+xml;base64,<encoded_data>'."),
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
    input: { schema: z.object({
        topic: VisualAptitudeQuestionInputSchema.shape.topic,
        questionHistory: VisualAptitudeQuestionInputSchema.shape.questionHistory
    }) },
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

You MUST create a visual puzzle as an SVG string. The SVG should be minimalist, black and white, using simple geometric shapes (circles, squares, triangles, lines). The SVG string should be self-contained and renderable.
Then, based on the SVG you created, provide a multiple-choice question with 4 options (A, B, C, D), identify the correct answer, and provide a brief explanation.

Your response MUST be in the exact JSON format specified, with the SVG string embedded in the 'imageDataUri' field, formatted as a proper base64 encoded data URI.

Example SVG for a pattern: '<svg width="200" height="50"><circle cx="25" cy="25" r="10" fill="black"/><rect x="65" y="15" width="20" height="20" fill="black"/><circle cx="125" cy="25" r="10" fill="black"/><rect x="165" y="15" width="20" height="20" fill="black"/></svg>'
This SVG would be base64 encoded and placed in the data URI.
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

    if (!output) {
      throw new Error('The model did not return the expected output for the visual question.');
    }

    // The model should return an SVG string. We need to convert it to a data URI.
    const svgString = output.imageDataUri; // Assuming the model returns the raw SVG string here
    const base64Svg = Buffer.from(svgString).toString('base64');
    const imageDataUri = `data:image/svg+xml;base64,${base64Svg}`;

    return {
        ...output,
        imageDataUri: imageDataUri,
    };
  }
);

    