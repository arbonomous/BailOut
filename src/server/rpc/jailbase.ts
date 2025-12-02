import { os } from "@orpc/server";
import { z } from "zod";

// Schema for Jailbase API response
const ArrestRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  booking_date: z.string(),
  charges: z.string(),
  agency: z.string(),
  county: z.string(),
  state: z.string(),
  mugshot: z.string().optional(),
});

export type ArrestRecord = z.output<typeof ArrestRecordSchema>;

const searchArrests = os
  .input(z.object({
    name: z.string().optional(),
    county: z.string().optional(),
    state: z.string().optional(),
    limit: z.number().optional().default(20),
  }))
  .handler(async ({ input }) => {
    const { name, county, state, limit } = input;
    
    // Build query parameters for Jailbase API
    const params = new URLSearchParams();
    if (name) params.append("name", name);
    if (county) params.append("county", county);
    if (state) params.append("state", state);
    params.append("limit", limit.toString());
    
    try {
      const response = await fetch(`https://api.jailbase.com/search?${params}`);
      
      if (!response.ok) {
        throw new Error(`Jailbase API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Validate and transform the API response
      const records = z.array(ArrestRecordSchema).parse(data.records || []);
      
      return {
        records,
        total: data.total || 0,
        success: true,
      };
    } catch (error) {
      console.error("Jailbase API error:", error);
      return {
        records: [],
        total: 0,
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  });

const getRecentArrests = os
  .input(z.object({
    limit: z.number().optional().default(10),
    state: z.string().optional(),
  }))
  .handler(async ({ input }) => {
    const { limit, state } = input;
    
    const params = new URLSearchParams();
    params.append("limit", limit.toString());
    if (state) params.append("state", state);
    
    try {
      const response = await fetch(`https://api.jailbase.com/recent?${params}`);
      
      if (!response.ok) {
        throw new Error(`Jailbase API error: ${response.status}`);
      }
      
      const data = await response.json();
      const records = z.array(ArrestRecordSchema).parse(data.records || []);
      
      return {
        records,
        success: true,
      };
    } catch (error) {
      console.error("Jailbase API error:", error);
      return {
        records: [],
        success: false,
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  });

export const router = {
  search: searchArrests,
  recent: getRecentArrests,
};