import { call, os } from "@orpc/server";
import { z } from "zod";

// Mock arrest data for demonstration
const mockArrestRecords = [
  {
    id: 'mock-1',
    name: 'Kevin R.',
    age: 27,
    charges: 'Civil disobedience - Protest arrest',
    county: 'Kingston',
    state: 'New York',
    booking_date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    story: 'Environmental activist arrested during climate protest. Volunteer at local food bank in spare time.'
  },
  {
    id: 'mock-2',
    name: 'Lisa T.',
    age: 31,
    charges: 'Petty theft - Necessity items',
    county: 'Cook',
    state: 'Illinois',
    booking_date: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    story: 'Former social worker caught shoplifting baby formula and diapers. Lost job during pandemic.'
  },
  {
    id: 'mock-3',
    name: 'David P.',
    age: 45,
    charges: 'Non-violent trespassing',
    county: 'Maricopa',
    state: 'Arizona',
    booking_date: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    story: 'Construction worker charged after entering abandoned building seeking shelter from heat.'
  },
  {
    id: 'mock-4',
    name: 'Chloe M.',
    age: 22,
    charges: 'Public disturbance - Mental health crisis',
    county: 'Los Angeles',
    state: 'California',
    booking_date: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString(),
    story: 'College student experiencing mental health episode. Family seeking proper treatment resources.'
  },
  {
    id: 'mock-5',
    name: 'Mike B.',
    age: 51,
    charges: 'Unpaid traffic fines',
    county: 'Fulton',
    state: 'Georgia',
    booking_date: new Date(Date.now() - 15 * 60 * 60 * 1000).toISOString(),
    story: 'Handyman struggling with medical debt. Missed court dates due to inability to pay mounting fines.'
  }
];

const recentMockData = os
  .input(z.object({
    limit: z.number().min(1).max(50).default(10)
  }))
  .handler(async ({ input }) => {
    const shuffled = [...mockArrestRecords].sort(() => 0.5 - Math.random());
    const recent = shuffled.slice(0, input.limit);
    
    return {
      success: true,
      provider: 'mock-data',
      records: recent.map(record => ({
        ...record,
        mugshot: '' // Mock records don't have actual mugshots
      }))
    };
  });

export const router = {
  recent: recentMockData
};