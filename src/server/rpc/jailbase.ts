import { os } from "@orpc/server";
import { z } from "zod";
import { logger } from "../utils/logger";

// JailBase API via RapidAPI
// Get your API key from: https://rapidapi.com/jailbase/api/jailbase
// Requires: RAPIDAPI_KEY environment variable

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = "jailbase-jailbase.p.rapidapi.com";
// Correct RapidAPI endpoint path (from playground)
const RAPIDAPI_BASE_URL = `https://${RAPIDAPI_HOST}`;

if (!RAPIDAPI_KEY) {
  logger.warn(
    "RAPIDAPI_KEY is not set. Jailbase API features will fail at runtime. " +
    "Get your API key from https://rapidapi.com/jailbase/api/jailbase and set it in your .env file."
  );
}

// Schema matching the actual Jailbase API response
const ChargeSchema = z.object({
  charge: z.string(),
  url: z.string().optional(),
});

const JailbaseRecordSchema = z.object({
  id: z.number(),
  book_date: z.string(),
  source_id: z.number(),
  source_name: z.string(),
  source_url: z.string().optional(),
  state: z.string(),
  county: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  age: z.number().optional(),
  gender: z.string().optional(),
  race: z.string().optional(),
  charges: z.array(ChargeSchema),
  mugshot: z.string().optional(),
});

// Transformed schema for our app (combines first/last name, flattens charges)
const ArrestRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  booking_date: z.string(),
  charges: z.string(), // Combined charges string
  agency: z.string(), // source_name
  county: z.string(),
  state: z.string(),
  mugshot: z.string().optional(),
  age: z.number().optional(),
  gender: z.string().optional(),
  race: z.string().optional(),
  source_id: z.number(),
  source_url: z.string().optional(),
});

export type ArrestRecord = z.output<typeof ArrestRecordSchema>;

// Transform Jailbase API record to our format
function transformRecord(record: z.output<typeof JailbaseRecordSchema>): ArrestRecord {
  const chargesString = record.charges.map(c => c.charge).join(", ");
  
  return {
    id: record.id.toString(),
    name: `${record.first_name} ${record.last_name}`,
    booking_date: record.book_date,
    charges: chargesString,
    agency: record.source_name,
    county: record.county,
    state: record.state,
    mugshot: record.mugshot,
    age: record.age,
    gender: record.gender,
    race: record.race,
    source_id: record.source_id,
    source_url: record.source_url,
  };
}

// Get API headers for RapidAPI
function getApiHeaders() {
  return {
    "X-RapidAPI-Key": RAPIDAPI_KEY || "",
    "X-RapidAPI-Host": RAPIDAPI_HOST,
    "Content-Type": "application/json",
  };
}

// Get recent arrests via RapidAPI
const getRecentArrests = os
  .input(z.object({
    limit: z.number().optional().default(10),
    state: z.string().optional(),
    page: z.number().optional().default(1),
  }))
  .handler(async ({ input }) => {
    const { limit, state, page } = input;
    
    if (!RAPIDAPI_KEY) {
      return {
        records: [],
        success: false,
        error: "RAPIDAPI_KEY not configured. Get your API key from https://rapidapi.com/jailbase/api/jailbase",
      };
    }
    
    // Build query parameters for RapidAPI JailBase endpoint
    const params = new URLSearchParams();
    // source_id is required - using 'az-mcso' as test source (Maricopa County, AZ)
    params.append("source_id", "az-mcso");
    params.append("page", page.toString());
    if (state) params.append("state", state);
    
    try {
      // RapidAPI endpoint - correct path is /recent/
      const response = await fetch(`${RAPIDAPI_BASE_URL}/recent/?${params}`, {
        method: "GET",
        headers: getApiHeaders(),
      });
      
      const data = await response.json();
      
      // Handle rate limiting
      if (response.status === 429 || data.message === "Too many requests") {
        return {
          records: [],
          success: false,
          error: "Rate limit exceeded. Please wait a moment and try again, or check your RapidAPI subscription.",
        };
      }
      
      if (!response.ok) {
        throw new Error(`Jailbase API error: ${response.status} ${response.statusText}. ${JSON.stringify(data)}`);
      }
      
      // Validate the API response structure
      const validatedData = z.object({
        records: z.array(JailbaseRecordSchema),
        count: z.number().optional(),
        page: z.number().optional(),
        nextPage: z.boolean().optional(),
      }).parse(data);
      
      // Transform records to our format
      const records = validatedData.records
        .slice(0, limit) // Apply limit after fetching
        .map(transformRecord);
      
      return {
        records,
        count: validatedData.count,
        page: validatedData.page,
        nextPage: validatedData.nextPage,
        success: true,
      };
    } catch (error) {
      logger.error("Jailbase API error:", error);
      return {
        records: [],
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  });

// Search arrests via RapidAPI
const searchArrests = os
  .input(z.object({
    name: z.string().optional(),
    county: z.string().optional(),
    state: z.string().optional(),
    limit: z.number().optional().default(20),
  }))
  .handler(async ({ input }) => {
    const { name, county, state, limit } = input;
    
    if (!RAPIDAPI_KEY) {
      return {
        records: [],
        total: 0,
        success: false,
        error: "RAPIDAPI_KEY not configured. Get your API key from https://rapidapi.com/jailbase/api/jailbase",
      };
    }
    
    // Build query parameters
    const params = new URLSearchParams();
    if (name) params.append("name", name);
    if (county) params.append("county", county);
    if (state) params.append("state", state);
    
    try {
      // RapidAPI search endpoint - correct path is /api/1/search
      const response = await fetch(`${RAPIDAPI_BASE_URL}/search?${params}`, {
        method: "GET",
        headers: getApiHeaders(),
      });
      
      const data = await response.json();
      
      // Handle rate limiting
      if (response.status === 429 || data.message === "Too many requests") {
        return {
          records: [],
          total: 0,
          success: false,
          error: "Rate limit exceeded. Please wait a moment and try again, or check your RapidAPI subscription.",
        };
      }
      
      if (!response.ok) {
        throw new Error(`Jailbase API error: ${response.status} ${response.statusText}. ${JSON.stringify(data)}`);
      }
      
      const validatedData = z.object({
        records: z.array(JailbaseRecordSchema),
        count: z.number().optional(),
        page: z.number().optional(),
        nextPage: z.boolean().optional(),
      }).parse(data);
      
      // Transform records
      let records = validatedData.records.map(transformRecord);
      
      // Client-side filtering (if API doesn't support these filters)
      if (name && !params.has("name")) {
        const nameLower = name.toLowerCase();
        records = records.filter(r => r.name.toLowerCase().includes(nameLower));
      }
      if (county && !params.has("county")) {
        const countyLower = county.toLowerCase();
        records = records.filter(r => r.county.toLowerCase().includes(countyLower));
      }
      
      // Apply limit
      records = records.slice(0, limit);
      
      return {
        records,
        total: records.length,
        success: true,
      };
    } catch (error) {
      console.error("Jailbase API error:", error);
      return {
        records: [],
        total: 0,
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  });

// Get available sources/jails via RapidAPI
const getSources = os
  .handler(async () => {
    if (!RAPIDAPI_KEY) {
      return {
        sources: [],
        success: false,
        error: "RAPIDAPI_KEY not configured. Get your API key from https://rapidapi.com/jailbase/api/jailbase",
      };
    }
    
    try {
      const response = await fetch(`${RAPIDAPI_BASE_URL}/sources`, {
        method: "GET",
        headers: getApiHeaders(),
      });
      
      const data = await response.json();
      
      // Handle rate limiting
      if (response.status === 429 || data.message === "Too many requests") {
        return {
          sources: [],
          success: false,
          error: "Rate limit exceeded. Please wait a moment and try again.",
        };
      }
      
      if (!response.ok) {
        throw new Error(`Jailbase API error: ${response.status} ${response.statusText}. ${JSON.stringify(data)}`);
      }
      
      return {
        sources: data.sources || [],
        success: true,
      };
    } catch (error) {
      console.error("Jailbase API error:", error);
      return {
        sources: [],
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  });

export const router = {
  search: searchArrests,
  recent: getRecentArrests,
  sources: getSources,
};
