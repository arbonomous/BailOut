import { os } from "@orpc/server";
import { z } from "zod";
import { logger } from "../utils/logger";

/**
 * Unified Arrest Records API Integration
 * 
 * Supports multiple API providers:
 * 1. RapidAPI Jailbase (jailbase.p.rapidapi.com)
 * 2. ArrestAPI (arrestapi.com) - California only
 * 3. DataDoesIt (datadoesit.com) - Comprehensive
 * 
 * Configure API keys in .env:
 * - RAPIDAPI_KEY for RapidAPI/Jailbase
 * - ARREST_API_KEY for ArrestAPI
 * - DATADOESIT_API_KEY for DataDoesIt
 */

// API Configuration
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const ARREST_API_KEY = process.env.ARREST_API_KEY;
const DATADOESIT_API_KEY = process.env.DATADOESIT_API_KEY;

// API Provider Types
type ApiProvider = "rapidapi" | "arrestapi" | "datadoesit" | "auto";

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
  source_id: z.number().optional(),
  source_url: z.string().optional(),
});

export type ArrestRecord = z.output<typeof ArrestRecordSchema>;

// RapidAPI Jailbase Integration
async function fetchFromRapidAPI(params: {
  limit: number;
  state?: string;
  county?: string;
  name?: string;
}): Promise<{ records: ArrestRecord[]; error?: string }> {
  if (!RAPIDAPI_KEY) {
    return {
      records: [],
      error: "RAPIDAPI_KEY not configured. Get your key from https://rapidapi.com/jailbase/api/jailbase",
    };
  }

  try {
    const urlParams = new URLSearchParams();
    // source_id is required - using 'az-mcso' as test source (Maricopa County, AZ)
    urlParams.append("source_id", "az-mcso");
    urlParams.append("page", "1");
    if (params.state) urlParams.append("state", params.state);
    if (params.county) urlParams.append("county", params.county);
    if (params.name) urlParams.append("name", params.name);

    const response = await fetch(
      `https://jailbase-jailbase.p.rapidapi.com/recent/?${urlParams}`,
      {
        headers: {
          "X-RapidAPI-Key": RAPIDAPI_KEY,
          "X-RapidAPI-Host": "jailbase-jailbase.p.rapidapi.com",
        },
      }
    );

    if (response.status === 429) {
      return {
        records: [],
        error: "Rate limit exceeded. Upgrade your RapidAPI plan or wait.",
      };
    }

    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { message: errorText };
      }
      logger.error('RapidAPI Error:', { 
        status: response.status, 
        statusText: response.statusText,
        error: errorData 
      });
      return {
        records: [],
        error: `RapidAPI error: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`,
      };
    }

    const data = await response.json();
    logger.info('RapidAPI Response:', { 
      status: response.status, 
      recordCount: data.records?.length || 0,
      hasRecords: !!data.records 
    });
    
    interface RapidAPIRecord {
      id?: number | string;
      first_name?: string;
      last_name?: string;
      book_date?: string;
      charges?: Array<{ charge: string }>;
      source_name?: string;
      county?: string;
      state?: string;
      mugshot?: string;
      age?: number;
      gender?: string;
      race?: string;
      source_id?: number;
      source_url?: string;
    }
    
    const records = (data.records || []).slice(0, params.limit).map((r: RapidAPIRecord) => ({
      id: r.id?.toString() || `${Date.now()}-${Math.random()}`,
      name: `${r.first_name || ""} ${r.last_name || ""}`.trim(),
      booking_date: r.book_date || new Date().toISOString().split("T")[0],
      charges: (r.charges || []).map((c) => c.charge).join(", ") || "Not specified",
      agency: r.source_name || "Unknown",
      county: r.county || "",
      state: r.state || "",
      mugshot: r.mugshot,
      age: r.age,
      gender: r.gender,
      race: r.race,
      source_id: r.source_id,
      source_url: r.source_url,
    }));

    return { records };
  } catch (error) {
    return {
      records: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// ArrestAPI Integration (California only)
async function fetchFromArrestAPI(params: {
  limit: number;
  state?: string;
  county?: string;
}): Promise<{ records: ArrestRecord[]; error?: string }> {
  if (!ARREST_API_KEY) {
    return {
      records: [],
      error: "ARREST_API_KEY not configured. Get your key from https://arrestapi.com",
    };
  }

  // ArrestAPI only supports California
  if (params.state && params.state !== "CA") {
    return {
      records: [],
      error: "ArrestAPI only supports California (CA) records",
    };
  }

  try {
    const urlParams = new URLSearchParams();
    urlParams.append("limit", params.limit.toString());
    if (params.county) urlParams.append("county", params.county);

    const response = await fetch(
      `https://api.arrestapi.com/v1/arrests?${urlParams}`,
      {
        headers: {
          Authorization: `Bearer ${ARREST_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      return {
        records: [],
        error: `ArrestAPI error: ${response.status} ${response.statusText}`,
      };
    }

    const data = await response.json();
    interface ArrestAPIRecord {
      id?: number | string;
      name?: string;
      first_name?: string;
      last_name?: string;
      arrest_date?: string;
      booking_date?: string;
      charges?: string;
      charge?: string;
      agency?: string;
      department?: string;
      county?: string;
      mugshot?: string;
      photo?: string;
      age?: number;
    }
    
    const records = (data.arrests || []).map((r: ArrestAPIRecord) => ({
      id: r.id?.toString() || `${Date.now()}-${Math.random()}`,
      name: r.name || `${r.first_name || ""} ${r.last_name || ""}`.trim(),
      booking_date: r.arrest_date || r.booking_date || new Date().toISOString().split("T")[0],
      charges: r.charges || r.charge || "Not specified",
      agency: r.agency || r.department || "Unknown",
      county: r.county || "",
      state: "CA",
      mugshot: r.mugshot || r.photo,
      age: r.age,
      source_id: r.id,
    }));

    return { records };
  } catch (error) {
    return {
      records: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// DataDoesIt Integration
async function fetchFromDataDoesIt(params: {
  limit: number;
  state?: string;
  county?: string;
  name?: string;
}): Promise<{ records: ArrestRecord[]; error?: string }> {
  if (!DATADOESIT_API_KEY) {
    return {
      records: [],
      error: "DATADOESIT_API_KEY not configured. Get your key from https://datadoesit.com",
    };
  }

  try {
    const urlParams = new URLSearchParams();
    urlParams.append("limit", params.limit.toString());
    if (params.state) urlParams.append("state", params.state);
    if (params.county) urlParams.append("county", params.county);
    if (params.name) urlParams.append("name", params.name);

    const response = await fetch(
      `https://api.datadoesit.com/v1/arrests?${urlParams}`,
      {
        headers: {
          "X-API-Key": DATADOESIT_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      return {
        records: [],
        error: `DataDoesIt API error: ${response.status} ${response.statusText}`,
      };
    }

    const data = await response.json();
    interface DataDoesItRecord {
      id?: number | string;
      name?: string;
      first_name?: string;
      last_name?: string;
      booking_date?: string;
      arrest_date?: string;
      charges?: string;
      charge?: string;
      agency?: string;
      department?: string;
      county?: string;
      state?: string;
      mugshot?: string;
      photo?: string;
      age?: number;
      gender?: string;
      race?: string;
    }
    
    const records = (data.records || data.arrests || []).map((r: DataDoesItRecord) => ({
      id: r.id?.toString() || `${Date.now()}-${Math.random()}`,
      name: r.name || `${r.first_name || ""} ${r.last_name || ""}`.trim(),
      booking_date: r.booking_date || r.arrest_date || new Date().toISOString().split("T")[0],
      charges: r.charges || r.charge || "Not specified",
      agency: r.agency || r.department || "Unknown",
      county: r.county || "",
      state: r.state || "",
      mugshot: r.mugshot || r.photo,
      age: r.age,
      gender: r.gender,
      race: r.race,
      source_id: r.id,
    }));

    return { records };
  } catch (error) {
    return {
      records: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Auto-select best available API provider
function selectProvider(provider: ApiProvider, state?: string): ApiProvider {
  if (provider !== "auto") return provider;

  // Prefer DataDoesIt if available (most comprehensive)
  if (DATADOESIT_API_KEY) return "datadoesit";
  
  // Use ArrestAPI for California
  if (state === "CA" && ARREST_API_KEY) return "arrestapi";
  
  // Fall back to RapidAPI
  if (RAPIDAPI_KEY) return "rapidapi";
  
  return "rapidapi"; // Default, will return error if no key
}

// Get recent arrests
const getRecentArrests = os
  .input(
    z.object({
      limit: z.number().optional().default(10),
      state: z.string().optional(),
      county: z.string().optional(),
      provider: z.enum(["rapidapi", "arrestapi", "datadoesit", "auto"]).optional().default("auto"),
    })
  )
  .handler(async ({ input }) => {
    const { limit, state, county, provider } = input;
    const selectedProvider = selectProvider(provider, state);

    let result: { records: ArrestRecord[]; error?: string };

    switch (selectedProvider) {
      case "rapidapi":
        result = await fetchFromRapidAPI({ limit, state, county });
        break;
      case "arrestapi":
        result = await fetchFromArrestAPI({ limit, state, county });
        break;
      case "datadoesit":
        result = await fetchFromDataDoesIt({ limit, state, county });
        break;
      default:
        result = {
          records: [],
          error: "No API provider available. Configure at least one API key in .env",
        };
    }

    return {
      records: result.records,
      count: result.records.length,
      success: result.records.length > 0,
      error: result.error,
      provider: selectedProvider,
    };
  });

// Search arrests
const searchArrests = os
  .input(
    z.object({
      name: z.string().optional(),
      county: z.string().optional(),
      state: z.string().optional(),
      limit: z.number().optional().default(20),
      provider: z.enum(["rapidapi", "arrestapi", "datadoesit", "auto"]).optional().default("auto"),
    })
  )
  .handler(async ({ input }) => {
    const { name, county, state, limit, provider } = input;
    const selectedProvider = selectProvider(provider, state);

    let result: { records: ArrestRecord[]; error?: string };

    switch (selectedProvider) {
      case "rapidapi":
        result = await fetchFromRapidAPI({ limit, state, county, name });
        break;
      case "arrestapi":
        result = await fetchFromArrestAPI({ limit, state, county });
        break;
      case "datadoesit":
        result = await fetchFromDataDoesIt({ limit, state, county, name });
        break;
      default:
        result = {
          records: [],
          error: "No API provider available. Configure at least one API key in .env",
        };
    }

    return {
      records: result.records,
      total: result.records.length,
      success: result.records.length > 0,
      error: result.error,
      provider: selectedProvider,
    };
  });

// Get API status
const getStatus = os.handler(async () => {
  return {
    rapidapi: {
      configured: !!RAPIDAPI_KEY,
      url: "https://rapidapi.com/jailbase/api/jailbase",
    },
    arrestapi: {
      configured: !!ARREST_API_KEY,
      url: "https://arrestapi.com",
      note: "California only",
    },
    datadoesit: {
      configured: !!DATADOESIT_API_KEY,
      url: "https://datadoesit.com",
      note: "Most comprehensive",
    },
  };
});

export const router = {
  recent: getRecentArrests,
  search: searchArrests,
  status: getStatus,
};

