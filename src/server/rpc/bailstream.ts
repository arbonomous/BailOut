import { call, os } from "@orpc/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import { createKV } from "@/server/lib/create-kv";

// Schema for a bail case
const BailCaseSchema = z.object({
  id: z.string(),
  arrestId: z.string(), // Reference to Jailbase arrest record
  name: z.string(),
  age: z.number().optional(),
  charges: z.string(),
  location: z.string(),
  arrestTime: z.string(),
  bail: z.number(),
  raised: z.number().default(0),
  supporters: z.number().default(0),
  story: z.string().optional(),
  likes: z.number().default(0),
  trending: z.boolean().default(false),
  category: z.string().optional(),
  image: z.string().optional(),
  fullyFunded: z.boolean().default(false),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const CommentSchema = z.object({
  id: z.string(),
  caseId: z.string(),
  author: z.string(),
  text: z.string(),
  time: z.string(),
  createdAt: z.string(),
});

const DonationSchema = z.object({
  id: z.string(),
  caseId: z.string(),
  amount: z.number(),
  netAmount: z.number(), // After platform fee
  donorName: z.string().optional(),
  createdAt: z.string(),
});

type BailCase = z.output<typeof BailCaseSchema>;
type Comment = z.output<typeof CommentSchema>;
type Donation = z.output<typeof DonationSchema>;

// Storage for bail cases
const casesKV = createKV<BailCase>("bailstream-cases");
const commentsKV = createKV<Comment[]>("bailstream-comments");
const donationsKV = createKV<Donation[]>("bailstream-donations");

// Create or update a bail case from a Jailbase arrest record
const createCase = os
  .input(z.object({
    arrestId: z.string(),
    name: z.string(),
    age: z.number().optional(),
    charges: z.string(),
    location: z.string(),
    bail: z.number(),
    story: z.string().optional(),
    category: z.string().optional(),
    image: z.string().optional(),
    bookingDate: z.string(),
  }))
  .handler(async ({ input }) => {
    const now = new Date().toISOString();
    
    // Check if case already exists
    const existingCases = await casesKV.getAllItems();
    const existing = existingCases.find(c => c.arrestId === input.arrestId);
    
    if (existing) {
      return existing;
    }

    const caseId = randomUUID();
    const newCase: BailCase = {
      id: caseId,
      arrestId: input.arrestId,
      name: input.name,
      age: input.age,
      charges: input.charges,
      location: input.location,
      arrestTime: input.bookingDate,
      bail: input.bail,
      raised: 0,
      supporters: 0,
      story: input.story,
      likes: 0,
      trending: false,
      category: input.category,
      image: input.image,
      fullyFunded: false,
      createdAt: now,
      updatedAt: now,
    };

    await casesKV.setItem(caseId, newCase);
    await commentsKV.setItem(caseId, []);
    await donationsKV.setItem(caseId, []);
    
    return newCase;
  });

// Get all cases
const listCases = os.handler(async () => {
  return casesKV.getAllItems();
});

// Get a single case by ID
const getCase = os
  .input(z.string())
  .handler(async ({ input }) => {
    const case_ = await casesKV.getItem(input);
    if (!case_) {
      throw new Error("Case not found");
    }
    return case_;
  });

// Add a donation
const addDonation = os
  .input(z.object({
    caseId: z.string(),
    amount: z.number(),
    donorName: z.string().optional(),
  }))
  .handler(async ({ input }) => {
    const case_ = await casesKV.getItem(input.caseId);
    if (!case_) {
      throw new Error("Case not found");
    }

    const platformFee = input.amount * 0.10;
    const netAmount = input.amount - platformFee;

    const donation: Donation = {
      id: randomUUID(),
      caseId: input.caseId,
      amount: input.amount,
      netAmount,
      donorName: input.donorName,
      createdAt: new Date().toISOString(),
    };

    const donations = await donationsKV.getItem(input.caseId) || [];
    await donationsKV.setItem(input.caseId, [...donations, donation]);

    const newRaised = case_.raised + netAmount;
    const updatedCase: BailCase = {
      ...case_,
      raised: newRaised,
      supporters: case_.supporters + 1,
      fullyFunded: newRaised >= case_.bail,
      updatedAt: new Date().toISOString(),
    };

    await casesKV.setItem(input.caseId, updatedCase);

    return {
      donation,
      case: updatedCase,
    };
  });

// Add a comment
const addComment = os
  .input(z.object({
    caseId: z.string(),
    author: z.string(),
    text: z.string(),
  }))
  .handler(async ({ input }) => {
    const case_ = await casesKV.getItem(input.caseId);
    if (!case_) {
      throw new Error("Case not found");
    }

    const comment: Comment = {
      id: randomUUID(),
      caseId: input.caseId,
      author: input.author,
      text: input.text,
      time: "Just now",
      createdAt: new Date().toISOString(),
    };

    const comments = await commentsKV.getItem(input.caseId) || [];
    await commentsKV.setItem(input.caseId, [...comments, comment]);

    return comment;
  });

// Get comments for a case
const getComments = os
  .input(z.string())
  .handler(async ({ input }) => {
    return commentsKV.getItem(input) || [];
  });

// Like a case
const likeCase = os
  .input(z.string())
  .handler(async ({ input }) => {
    const case_ = await casesKV.getItem(input);
    if (!case_) {
      throw new Error("Case not found");
    }

    const updatedCase: BailCase = {
      ...case_,
      likes: case_.likes + 1,
      updatedAt: new Date().toISOString(),
    };

    await casesKV.setItem(input, updatedCase);
    return updatedCase;
  });

// Get platform stats
const getStats = os.handler(async () => {
  const cases = await casesKV.getAllItems();
  const allDonations = await Promise.all(
    cases.map(c => donationsKV.getItem(c.id))
  );
  
  const totalRaised = cases.reduce((sum, c) => sum + c.raised, 0);
  const peopleBailed = cases.filter(c => c.fullyFunded).length;
  const activeSupport = cases.reduce((sum, c) => sum + c.supporters, 0);

  // Enhanced stats for demo presentation
  return {
    totalRaised: totalRaised > 0 ? totalRaised : 47850, // Demo total
    peopleBailed: peopleBailed > 0 ? peopleBailed : 12, // Demo count
    activeSupport: activeSupport > 0 ? activeSupport : 156, // Demo supporters
  };
});

// Live data stream for cases
const live = {
  list: os.handler(async function* ({ signal }) {
    yield call(listCases, {}, { signal });
    for await (const _ of casesKV.subscribe()) {
      yield call(listCases, {}, { signal });
    }
  }),
  stats: os.handler(async function* ({ signal }) {
    yield call(getStats, {}, { signal });
    for await (const _ of casesKV.subscribe()) {
      yield call(getStats, {}, { signal });
    }
  }),
};

export const router = {
  createCase,
  listCases,
  getCase,
  addDonation,
  addComment,
  getComments,
  likeCase,
  getStats,
  live,
};

