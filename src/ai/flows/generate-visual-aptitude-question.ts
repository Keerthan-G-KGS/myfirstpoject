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
  imageDataUri: z.string().describe("A data URI of a generated image for the question. It must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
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


const generateImageAndQuestion = ai.defineTool(
  {
    name: 'generateImageAndQuestion',
    description: 'Generates an image for a visual aptitude question and the question details. This tool should be called to create the visual puzzle for the user.',
    inputSchema: z.object({
      topic: VisualAptitudeQuestionInputSchema.shape.topic,
      imagePrompt: z.string().describe("A detailed prompt for the image generation model to create a visual puzzle. For example, 'A sequence of 4 geometric shapes, where the next shape logically follows a pattern.'")
    }),
    outputSchema: z.object({
        imageDataUri: z.string().describe("A data URI of a generated image for the question. It must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
        question: z.string().describe('The aptitude question text related to the generated image.'),
        options: z.array(z.string()).describe('A list of 4 multiple-choice options (A, B, C, D).'),
        correctAnswer: z.string().describe('The correct option, e.g., "A".'),
        explanation: z.string().describe('A brief explanation of the correct answer.'),
    }),
  },
  async ({imagePrompt}) => {
    const { media } = await ai.generate({
        model: 'googleai/imagen-4.0-fast-generate-001',
        prompt: `Generate a black and white, minimalist, clear line art visual puzzle for an aptitude test. ${imagePrompt}. The image should be simple and unambiguous.`,
    });
    
    if (!media.url) {
        throw new Error('Image generation failed.');
    }

    const questionContext = `
    Based on the generated image, create a multiple-choice question with 4 options and identify the correct answer with an explanation.
    The image provided is a visual puzzle. The question should ask the user to solve the puzzle.
    For example: "Which shape comes next in the sequence?" or "Which of the options is a rotation of the main figure?"
    
    Generated image: {{media url="${media.url}"}}
    `;

    const model = ai.model('googleai/gemini-2.5-flash');
    const { output } = await ai.generate({
        model,
        prompt: questionContext,
        output: {
            schema: VisualAptitudeQuestionOutputSchema.omit({imageDataUri: true})
        }
    });

    if (!output) {
        throw new Error("Failed to generate question from image.");
    }
    
    return {
      imageDataUri: media.url,
      ...output,
    };
  }
);


const prompt = ai.definePrompt({
  name: 'generateVisualAptitudeQuestionPrompt',
  input: {schema: VisualAptitudeQuestionInputSchema},
  output: {schema: VisualAptitudeQuestionOutputSchema},
  tools: [generateImageAndQuestion],
  prompt: `You are an expert aptitude test creator. Your task is to generate a new visual aptitude question based on the provided topic.

Topic: {{{topic}}}

Do not repeat any questions from this list:
{{#if questionHistory}}
{{#each questionHistory}}
- {{{this}}}
{{/each}}
{{else}}
(No history)
{{/if}}

You must call the 'generateImageAndQuestion' tool to create the visual puzzle and the corresponding question details. Create a specific and detailed prompt for the image generation model based on the topic.
For example, if the topic is 'Pattern Recognition', a good image prompt would be "A sequence of 4 simple geometric shapes (circle, square, triangle) that follow a clear pattern of rotation or addition of elements. The fifth shape in the sequence is missing."
`,
});

const generateVisualAptitudeQuestionFlow = ai.defineFlow(
  {
    name: 'generateVisualAptitudeQuestionFlow',
    inputSchema: VisualAptitudeQuestionInputSchema,
    outputSchema: VisualAptitudeQuestionOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);

    if (!output) {
        throw new Error('The model did not return the expected output.');
    }

    if(output.toolCalls && output.toolCalls.length > 0) {
        const toolCall = output.toolCalls[0];
        if (toolCall.toolName === 'generateImageAndQuestion') {
            const toolResult = await generateImageAndQuestion(toolCall.args as any);
            return toolResult;
        }
    }
    
    // This is a fallback in case the model doesn't call the tool correctly.
    // In a real-world scenario, we might want more robust error handling.
    const fallbackResult = await generateImageAndQuestion({
        topic: input.topic,
        imagePrompt: 'A simple logical puzzle using geometric shapes.'
    });

    return fallbackResult;
  }
);
