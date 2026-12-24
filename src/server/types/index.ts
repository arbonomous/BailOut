/**
 * Shared TypeScript types for the server
 */

import { z } from 'zod';

export const BailCaseSchema = z.object({
  id: z.string(),
  arrestId: z.string(),
  name: z.string(),
  age: z.number().optional(),
  charges: z.string(),
  location: z.string(),
  arrestTime: z.string(),
  bail: z.number(),
  raised: z.number().optional().default(0),
  supporters: z.number().optional().default(0),
  story: z.string().optional(),
  likes: z.number().optional().default(0),
  trending: z.boolean().optional().default(false),
  category: z.string().optional(),
  image: z.string().optional(),
  fullyFunded: z.boolean().optional().default(false),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type BailCase = z.output<typeof BailCaseSchema>;

export const CommentSchema = z.object({
  id: z.string(),
  caseId: z.string(),
  author: z.string(),
  text: z.string(),
  time: z.string(),
  createdAt: z.string(),
});

export type Comment = z.output<typeof CommentSchema>;

export const DonationSchema = z.object({
  id: z.string(),
  caseId: z.string(),
  amount: z.number(),
  netAmount: z.number(),
  donorName: z.string().optional(),
  createdAt: z.string(),
});

export type Donation = z.output<typeof DonationSchema>;
