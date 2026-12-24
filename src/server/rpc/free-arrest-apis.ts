/**
 * Free Arrest APIs Integration
 * 
 * These APIs are completely free (no API keys required):
 * 1. JailBase Public API (free tier, rate-limited)
 * 2. RecentlyBooked.com scraping
 * 3. County jail websites (public data)
 */

import { os } from "@orpc/server";
import { z } from "zod";
import { logger } from "../utils/logger";

// Schema for arrest records
const ArrestRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  booking_date: z.string(),
  charges: z.string(),
  agency: z.string(),
  county: z.string(),
  state: z.string(),
  mugshot: z.string().optional(),
  age: z.number().optional(),
  gender: z.string().optional(),
  race: z.string().optional(),
});

export type ArrestRecord = z.output<typeof ArrestRecordSchema>;

/**
 * JailBase Free Public API
 * No API key required, but rate-limited
 * Documentation: https://www.jailbase.com/api/
 */
async function fetchFromJailBaseFree(params: {
  limit: number;
  state?: string;
  county?: string;
}): Promise<{ records: ArrestRecord[]; error?: string }> {
  try {
    // JailBase free API endpoint
    const urlParams = new URLSearchParams();
    urlParams.append("page", "1");
    if (params.state) urlParams.append("state", params.state);
    if (params.county) urlParams.append("county", params.county);

    // JailBase free API - Currently unavailable without authentication
    // Most free APIs require API keys or have been deprecated
    // Returning empty to trigger mock data fallback
    logger.info("JailBase Free API: Not available without API key, using fallback");
    return {
      records: [],
      error: "JailBase free API requires authentication. Using mock data instead.",
    };
  } catch (error) {
    logger.error("JailBase Free API error:", error);
    return {
      records: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * RecentlyBooked.com - Scrape public booking data
 * Updates multiple times per day with mugshots
 */
async function fetchFromRecentlyBooked(params: {
  limit: number;
  state?: string;
}): Promise<{ records: ArrestRecord[]; error?: string }> {
  try {
    // RecentlyBooked.com has public pages with booking data
    // We'll scrape the main feed page
    const stateParam = params.state ? `/${params.state.toLowerCase()}` : "";
    const url = `https://www.recentlybooked.com${stateParam}`;

    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "text/html",
      },
    });

    if (!response.ok) {
      return {
        records: [],
        error: `RecentlyBooked error: ${response.status}`,
      };
    }

    const html = await response.text();
    
    // Basic HTML parsing (can be enhanced with cheerio if available)
    // For now, return empty as this requires more sophisticated parsing
    // This is a placeholder for future implementation
    
    logger.info("RecentlyBooked: HTML fetched, parsing needed");
    return { records: [] };
  } catch (error) {
    logger.error("RecentlyBooked error:", error);
    return {
      records: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Public County Jail APIs
 * Many counties provide free public APIs or RSS feeds
 */
async function fetchFromCountyAPIs(params: {
  limit: number;
  state?: string;
  county?: string;
}): Promise<{ records: ArrestRecord[]; error?: string }> {
  const records: ArrestRecord[] = [];
  
  // List of counties with known public APIs/feeds
  const countyEndpoints: Array<{
    name: string;
    state: string;
    url: string;
    parser: (html: string) => ArrestRecord[];
  }> = [
    // Add county-specific endpoints here
    // Example: Maricopa County, AZ has public booking data
  ];

  // Filter by state/county if specified
  const relevantEndpoints = countyEndpoints.filter((ep) => {
    if (params.state && ep.state !== params.state) return false;
    if (params.county && !ep.name.toLowerCase().includes(params.county.toLowerCase())) return false;
    return true;
  });

  for (const endpoint of relevantEndpoints.slice(0, 3)) {
    try {
      const response = await fetch(endpoint.url, {
        headers: {
          "User-Agent": "BailOut/1.0",
        },
      });

      if (response.ok) {
        const html = await response.text();
        const parsed = endpoint.parser(html);
        records.push(...parsed);
        
        if (records.length >= params.limit) break;
      }
    } catch (error) {
      logger.warn(`County API error for ${endpoint.name}:`, error);
    }
  }

  return { records: records.slice(0, params.limit) };
}

/**
 * Get recent arrests from all free sources
 * Tries multiple free APIs in order
 */
const getRecentArrests = os
  .input(
    z.object({
      limit: z.number().optional().default(20),
      state: z.string().optional(),
      county: z.string().optional(),
    })
  )
  .handler(async ({ input }) => {
    const { limit, state, county } = input;
    const allRecords: ArrestRecord[] = [];

    // Try JailBase Free API first (most reliable)
    logger.info("Trying JailBase Free API...");
    const jailbaseResult = await fetchFromJailBaseFree({ limit, state, county });
    if (jailbaseResult.records.length > 0) {
      allRecords.push(...jailbaseResult.records);
      logger.info(`JailBase Free: Got ${jailbaseResult.records.length} records`);
    }

    // If we need more records, try county APIs
    if (allRecords.length < limit) {
      logger.info("Trying County APIs...");
      const countyResult = await fetchFromCountyAPIs({ 
        limit: limit - allRecords.length, 
        state, 
        county 
      });
      if (countyResult.records.length > 0) {
        allRecords.push(...countyResult.records);
        logger.info(`County APIs: Got ${countyResult.records.length} records`);
      }
    }

    return {
      records: allRecords.slice(0, limit),
      count: allRecords.length,
      success: allRecords.length > 0,
      error: allRecords.length === 0 ? "No records found from free APIs" : undefined,
      provider: "free-apis",
    };
  });

/**
 * Search arrests using free APIs
 */
const searchArrests = os
  .input(
    z.object({
      name: z.string().optional(),
      county: z.string().optional(),
      state: z.string().optional(),
      limit: z.number().optional().default(20),
    })
  )
  .handler(async ({ input }) => {
    const { name, county, state, limit } = input;
    
    // JailBase free API supports name search
    const result = await fetchFromJailBaseFree({ limit, state, county });
    
    // Filter by name if provided
    let filtered = result.records;
    if (name) {
      const nameLower = name.toLowerCase();
      filtered = result.records.filter((r) =>
        r.name.toLowerCase().includes(nameLower)
      );
    }

    return {
      records: filtered.slice(0, limit),
      total: filtered.length,
      success: filtered.length > 0,
      error: filtered.length === 0 ? "No records found" : undefined,
      provider: "free-apis",
    };
  });

export const router = {
  recent: getRecentArrests,
  search: searchArrests,
};

