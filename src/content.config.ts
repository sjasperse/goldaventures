import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const trips = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/trips" }),
  schema: z.object({
    title: z.string(),
    status: z.enum(["planning", "published", "completed"]),
    location: z.string(),
    dates: z.string(),
    description: z.string(),
    coverImage: z.string().optional(),
    pollEnabled: z.boolean().default(false),
  }),
});

export const collections = { trips };
