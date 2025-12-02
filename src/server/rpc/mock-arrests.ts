import { os } from "@orpc/server";
import { z } from "zod";

// Mock arrest data generator - creates realistic arrest records
// This allows the app to work without external API dependencies
// Can be easily replaced with a real API when credentials are available

const firstNames = [
  "James", "Michael", "Robert", "David", "William", "Richard", "Joseph", "Thomas",
  "Christopher", "Daniel", "Matthew", "Anthony", "Mark", "Donald", "Steven",
  "Mary", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan",
  "Jessica", "Sarah", "Karen", "Nancy", "Lisa", "Betty", "Margaret"
];

const lastNames = [
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Rodriguez", "Martinez", "Hernandez", "Lopez", "Wilson", "Anderson", "Thomas",
  "Taylor", "Moore", "Jackson", "Martin", "Lee", "Thompson", "White", "Harris"
];

const charges = [
  "DUI - Driving Under the Influence",
  "Possession of Controlled Substance",
  "Assault - Simple",
  "Theft - Shoplifting",
  "Disorderly Conduct",
  "Trespassing",
  "Public Intoxication",
  "Resisting Arrest",
  "Battery",
  "Vandalism",
  "Possession of Marijuana",
  "Traffic Violation - Suspended License",
  "Warrant - Failure to Appear",
  "Burglary",
  "Robbery",
  "Drug Possession",
  "Domestic Violence",
  "Stalking",
  "Harassment",
  "Criminal Mischief"
];

const locations = [
  { county: "Los Angeles", state: "CA" },
  { county: "Orange", state: "CA" },
  { county: "San Diego", state: "CA" },
  { county: "Riverside", state: "CA" },
  { county: "San Bernardino", state: "CA" },
  { county: "Cook", state: "IL" },
  { county: "Harris", state: "TX" },
  { county: "Maricopa", state: "AZ" },
  { county: "Dallas", state: "TX" },
  { county: "Miami-Dade", state: "FL" },
  { county: "King", state: "WA" },
  { county: "Clark", state: "NV" },
];

const agencies = [
  "County Sheriff's Office",
  "City Police Department",
  "State Police",
  "Metro Police Department",
  "County Jail",
  "Municipal Police"
];

// Generate a random arrest record
function generateArrestRecord(id: string): z.output<typeof ArrestRecordSchema> {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const age = Math.floor(Math.random() * 40) + 18; // 18-58
  const charge = charges[Math.floor(Math.random() * charges.length)];
  const location = locations[Math.floor(Math.random() * locations.length)];
  const agency = agencies[Math.floor(Math.random() * agencies.length)];
  
  // Generate booking date within last 48 hours
  const hoursAgo = Math.floor(Math.random() * 48);
  const bookingDate = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
  
  // Estimate bail based on charge type
  let bail: number;
  if (charge.includes("DUI") || charge.includes("Assault") || charge.includes("Battery")) {
    bail = Math.floor(Math.random() * 3000) + 1000; // $1k-$4k
  } else if (charge.includes("Burglary") || charge.includes("Robbery")) {
    bail = Math.floor(Math.random() * 10000) + 5000; // $5k-$15k
  } else if (charge.includes("Warrant")) {
    bail = Math.floor(Math.random() * 5000) + 1000; // $1k-$6k
  } else {
    bail = Math.floor(Math.random() * 2000) + 250; // $250-$2250
  }
  
  // Generate story
  const stories = [
    `Arrested during routine traffic stop. ${charge}.`,
    `Taken into custody following investigation. ${charge}.`,
    `Arrested at scene. ${charge}. No prior incidents.`,
    `Booked following incident. ${charge}. Court date pending.`,
    `Arrested and processed. ${charge}. Awaiting arraignment.`,
  ];
  const story = stories[Math.floor(Math.random() * stories.length)];
  
  return {
    id,
    name: `${firstName} ${lastName}`,
    booking_date: bookingDate.toISOString(),
    charges: charge,
    agency,
    county: location.county,
    state: location.state,
    mugshot: undefined,
    age,
    gender: Math.random() > 0.5 ? "Male" : "Female",
    race: undefined,
    source_id: Math.floor(Math.random() * 1000),
    source_url: undefined,
  };
}

// Schema for arrest record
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
  source_id: z.number(),
  source_url: z.string().optional(),
});

export type ArrestRecord = z.output<typeof ArrestRecordSchema>;

// Get recent mock arrests
const getRecentArrests = os
  .input(z.object({
    limit: z.number().optional().default(10),
    state: z.string().optional(),
    page: z.number().optional().default(1),
  }))
  .handler(async ({ input }) => {
    const { limit, state, page } = input;
    
    // Generate mock records
    const records: ArrestRecord[] = [];
    const startId = (page - 1) * limit;
    
    for (let i = 0; i < limit; i++) {
      const record = generateArrestRecord(`mock-${startId + i}`);
      
      // Filter by state if provided
      if (!state || record.state === state) {
        records.push(record);
      } else {
        // If filtered out, generate another one
        i--;
      }
    }
    
    return {
      records,
      count: records.length,
      page,
      nextPage: true,
      success: true,
    };
  });

// Search mock arrests
const searchArrests = os
  .input(z.object({
    name: z.string().optional(),
    county: z.string().optional(),
    state: z.string().optional(),
    limit: z.number().optional().default(20),
  }))
  .handler(async ({ input }) => {
    const { name, county, state, limit } = input;
    
    // Generate more records for search
    const allRecords: ArrestRecord[] = [];
    for (let i = 0; i < limit * 2; i++) {
      allRecords.push(generateArrestRecord(`search-${i}`));
    }
    
    // Filter records
    let filtered = allRecords;
    
    if (name) {
      const nameLower = name.toLowerCase();
      filtered = filtered.filter(r => r.name.toLowerCase().includes(nameLower));
    }
    
    if (county) {
      const countyLower = county.toLowerCase();
      filtered = filtered.filter(r => r.county.toLowerCase().includes(countyLower));
    }
    
    if (state) {
      filtered = filtered.filter(r => r.state === state);
    }
    
    // Apply limit
    const records = filtered.slice(0, limit);
    
    return {
      records,
      total: records.length,
      success: true,
    };
  });

export const router = {
  search: searchArrests,
  recent: getRecentArrests,
};

