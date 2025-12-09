'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized maintenance tasks for homeowners.
 *
 * The flow takes home and appliance details as input and uses an AI model to generate relevant maintenance tasks.
 * It exports:
 *   - `generateMaintenanceTasks`: A function to trigger the flow.
 *   - `MaintenanceTaskInput`: The input type for the flow.
 *   - `MaintenanceTaskOutput`: The output type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';


const MaintenanceTaskInputSchema = z.object({
  homeDetails: z.string().describe('Details about the home, including address, year built, square footage, etc.'),
  applianceDetails: z.string().describe('Details about the appliances in the home, including type, brand, model, purchase date, etc.'),
  seasonalContext: z.string().describe('The current season (e.g., Spring, Summer, Fall, Winter).'),
});
export type MaintenanceTaskInput = z.infer<typeof MaintenanceTaskInputSchema>;

const MaintenanceTaskOutputSchema = z.object({
  tasks: z.array(
    z.object({
      taskName: z.string().describe('The name of the maintenance task.'),
      taskDescription: z.string().describe('A detailed description of the task and how to perform it.'),
      priority: z.enum(['High', 'Medium', 'Low']).describe('The priority of the task.'),
      dueDate: z.string().describe('The recommended due date for the task (e.g., within 1 month, end of season).'),
    })
  ).describe('A list of personalized maintenance tasks for the home.'),
});
export type MaintenanceTaskOutput = z.infer<typeof MaintenanceTaskOutputSchema>;

export async function generateMaintenanceTasks(input: MaintenanceTaskInput): Promise<MaintenanceTaskOutput> {
  return maintenanceTaskFlow(input);
}

const maintenanceTaskPrompt = ai.definePrompt({
  name: 'maintenanceTaskPrompt',
  input: {schema: MaintenanceTaskInputSchema},
  output: {schema: MaintenanceTaskOutputSchema},
  prompt: `You are a home maintenance expert. Generate a list of personalized maintenance tasks for a homeowner based on the following information:

Home Details: {{{homeDetails}}}
Appliance Details: {{{applianceDetails}}}
Seasonal Context: {{{seasonalContext}}}

Consider the season when suggesting tasks. Tasks should be specific and actionable. Include a priority (High, Medium, Low) and a recommended due date for each task.

Output should be in JSON format.
`,
});

const maintenanceTaskFlow = ai.defineFlow(
  {
    name: 'maintenanceTaskFlow',
    inputSchema: MaintenanceTaskInputSchema,
    outputSchema: MaintenanceTaskOutputSchema,
  },
  async input => {
    const {output} = await maintenanceTaskPrompt(input);
    return output!;
  }
);
