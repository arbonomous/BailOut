import { os } from "@orpc/server";
import { z } from "zod";

// Mock arrest data for demonstration - Expanded with more realistic cases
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
  },
  {
    id: 'mock-6',
    name: 'Sarah L.',
    age: 28,
    charges: 'Marijuana possession - Misdemeanor',
    county: 'Harris',
    state: 'Texas',
    booking_date: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    story: 'Single mother arrested for small amount of cannabis. Works two jobs to support her children.'
  },
  {
    id: 'mock-7',
    name: 'James K.',
    age: 34,
    charges: 'Disorderly conduct',
    county: 'Miami-Dade',
    state: 'Florida',
    booking_date: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    story: 'Veteran experiencing PTSD episode. Needs mental health support, not jail time.'
  },
  {
    id: 'mock-8',
    name: 'Maria G.',
    age: 29,
    charges: 'Failure to appear - Traffic violation',
    county: 'Cook',
    state: 'Illinois',
    booking_date: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    story: 'Missed court date due to childcare emergency. First-time offense, no prior record.'
  },
  {
    id: 'mock-9',
    name: 'Robert H.',
    age: 42,
    charges: 'Public intoxication',
    county: 'King',
    state: 'Washington',
    booking_date: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
    story: 'Homeless individual seeking shelter. Needs housing assistance, not incarceration.'
  },
  {
    id: 'mock-10',
    name: 'Jennifer W.',
    age: 25,
    charges: 'Shoplifting - Necessity items',
    county: 'Los Angeles',
    state: 'California',
    booking_date: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    story: 'College student struggling with food insecurity. Took groceries to feed herself.'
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