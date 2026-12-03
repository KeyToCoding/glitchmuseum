import {
  categories,
  fixtureSchema,
  maxJsonBytes,
  scanSensitive,
} from "glitchmuseum-core";
import { z } from "zod";
import { signals } from "./author";
import type { Draft } from "./author";

const draftEvents = z
  .array(
    fixtureSchema.shape.events.element.extend({
      description: z.string().max(240),
    }),
  )
  .max(256);
const draftSchema = z.strictObject({
  id: z.string().max(11),
  title: z.string().max(80),
  task: z.string().max(500),
  expected: z.string().max(240),
  category: z.enum(categories),
  failing: draftEvents,
  corrected: draftEvents,
  rules: z
    .array(
      z.strictObject({
        kind: z.enum(["require", "forbid", "order", "min-count", "max-count"]),
        first: z.enum(signals),
        second: z.enum(signals),
        count: z.number().int().min(0).max(256).optional(),
      }),
    )
    .max(64),
});
const projectSchema = z.strictObject({
  format: z.literal("glitchmuseum-studio-project-v1"),
  draft: draftSchema,
});

export function readProject(value: unknown): Draft {
  const result = projectSchema.safeParse(value);
  if (!result.success)
    throw new Error("Choose a valid GlitchMuseum Studio project.");
  return result.data.draft;
}

export function createProject(draft: Draft) {
  const project = { format: "glitchmuseum-studio-project-v1", draft };
  readProject(project);
  if (scanSensitive(project).length)
    throw new Error(
      "Remove possible sensitive text before downloading the project.",
    );
  if (
    new TextEncoder().encode(JSON.stringify(project, null, 2)).length >
    maxJsonBytes
  )
    throw new Error("The project must be at most 1 MiB.");
  return project;
}
