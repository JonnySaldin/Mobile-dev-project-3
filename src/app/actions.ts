"use server";

import { generateMaintenanceTasks, type MaintenanceTaskInput } from "@/ai/flows/personalized-maintenance-tasks";
import { z } from "zod";

const inputSchema = z.object({
  homeDetails: z.string(),
  applianceDetails: z.string(),
  seasonalContext: z.string(),
});

export async function getPersonalizedTasks(input: MaintenanceTaskInput) {
  const parsedInput = inputSchema.safeParse(input);
  if (!parsedInput.success) {
    return { error: "Invalid input." };
  }

  try {
    const output = await generateMaintenanceTasks(parsedInput.data);
    return { data: output };
  } catch (e) {
    console.error(e);
    return { error: "Failed to generate tasks. Please try again." };
  }
}
