/**
 * Demo data for development and fallback scenarios
 */

import { generatePlaceholderImage } from './helpers';

export interface DemoArrest {
  arrestId: string;
  name: string;
  age: number;
  charges: string;
  location: string;
  bail: number;
  story: string;
  category: string;
  image: string;
  bookingDate: string;
}

export const createDemoArrests = (): DemoArrest[] => {
  const now = Date.now();
  
  return [
    {
      arrestId: 'demo-1',
      name: 'Marcus J.',
      age: 32,
      charges: 'Marijuana possession - Misdemeanor',
      location: 'Brooklyn, NY',
      bail: 2500,
      story: 'Arrested for possessing a small amount of cannabis for personal use. Works as a delivery driver. Has young daughter who needs him home.',
      category: 'misdemeanor',
      image: generatePlaceholderImage('Marcus J.'),
      bookingDate: new Date(now - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
      arrestId: 'demo-2',
      name: 'Tina W.',
      age: 42,
      charges: 'Protest-related trespassing',
      location: 'Portland, OR',
      bail: 5000,
      story: 'Community organizer arrested during peaceful demonstration. Mother of three. Local teacher who helps at-risk youth in her free time.',
      category: 'non-violent',
      image: generatePlaceholderImage('Tina W.'),
      bookingDate: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
    },
    {
      arrestId: 'demo-3',
      name: 'Robert C.',
      age: 55,
      charges: 'Homelessness ordinance violation',
      location: 'Los Angeles, CA',
      bail: 1500,
      story: 'Veteran experiencing homelessness. Arrested for sleeping in public space. Seeking shelter and job opportunities through local programs.',
      category: 'non-violent',
      image: generatePlaceholderImage('Robert C.'),
      bookingDate: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      arrestId: 'demo-4',
      name: 'Maria L.',
      age: 25,
      charges: 'Traffic warrant - Failure to appear',
      location: 'Houston, TX',
      bail: 3000,
      story: 'Single mother missed court date for traffic ticket due to childcare issues. Works two jobs to support her family.',
      category: 'warrant',
      image: generatePlaceholderImage('Maria L.'),
      bookingDate: new Date(now - 8 * 60 * 60 * 1000).toISOString(),
    },
    {
      arrestId: 'demo-5',
      name: 'James K.',
      age: 28,
      charges: 'Minor theft - First offense',
      location: 'Chicago, IL',
      bail: 4000,
      story: 'College student struggling with food insecurity. Took groceries from store to feed himself and roommates. No prior record.',
      category: 'theft',
      image: generatePlaceholderImage('James K.'),
      bookingDate: new Date(now - 12 * 60 * 60 * 1000).toISOString(),
    },
  ];
};

export const enhanceDemoCase = (arrest: DemoArrest) => {
  return {
    ...arrest,
    raised: Math.round(Math.max(arrest.bail * 0.4, arrest.bail * Math.random())),
    likes: Math.floor(5 + Math.random() * 15),
    supporters: Math.floor(3 + Math.random() * 10),
  };
};

