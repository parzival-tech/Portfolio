import { z } from "@hono/zod-openapi";

export const PedigreeStopSchema = z
  .object({
    organization: z.string().min(1).max(80),
    timeframe: z.string().min(1).max(30),
    summary: z.string().min(1).max(120),
  })
  .openapi("PedigreeStop");

export const ExperienceItemSchema = z
  .object({
    organization: z.string().min(1).max(80),
    role: z.string().min(1).max(80),
    timeframe: z.string().min(1).max(40),
    note: z.string().min(1).max(160).nullable().default(null),
  })
  .openapi("ExperienceItem");

export const EducationItemSchema = z
  .object({
    institution: z.string().min(1).max(100),
    credential: z.string().min(1).max(120),
  })
  .openapi("EducationItem");

export const ProfileSchema = z
  .object({
    name: z.string().min(1),
    roleLabel: z.string().min(1),
    location: z.string().min(1),
    headline: z.string().min(1),
    subhead: z.string().min(1),
    aboutSummary: z.string().min(1),
    portraitUrl: z.string().min(1),
    pedigreeCaption: z.string().min(1),
    pedigree: z.array(PedigreeStopSchema).min(1),
    recognition: z.string().min(1),
    experience: z.array(ExperienceItemSchema).min(1),
    education: z.array(EducationItemSchema).min(1),
    training: z.array(z.string().min(1)).min(1),
    stack: z.array(z.string().min(1)).min(1),
    languages: z.array(z.string().min(1)).min(1),
    contact: z.object({
      email: z.string().email(),
      linkedinUrl: z.string().url(),
    }),
  })
  .openapi("PortfolioProfile");

export type PortfolioProfile = z.infer<typeof ProfileSchema>;
