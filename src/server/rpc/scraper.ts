import { os } from "@orpc/server";
import { z } from "zod";
import { logger } from "../utils/logger";

// Lazy load cheerio when needed
async function loadCheerio() {
  try {
    const cheerioModule = await import("cheerio");
    return cheerioModule;
  } catch {
    logger.warn("Cheerio not installed. Install with: pnpm install cheerio");
    return null;
  }
}

// Web scraper for public county jail booking websites
// This scrapes publicly available arrest records from county websites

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

// County scraper configurations
interface CountyConfig {
  name: string;
  state: string;
  url: string;
  selectors: {
    container: string;
    name: string;
    bookingDate: string;
    charges: string;
    mugshot?: string;
    age?: string;
  };
  parser: (html: string) => Promise<ArrestRecord[]>;
}

// Lazy load Puppeteer for JavaScript-enabled scraping
async function loadPuppeteer() {
  try {
    const puppeteer = await import("puppeteer");
    return puppeteer.default || puppeteer;
  } catch (error) {
    console.warn("[Scraper] Puppeteer not installed. Install with: pnpm install puppeteer");
    return null;
  }
}

// Scrape with Puppeteer (handles JavaScript-rendered content)
async function scrapeWithPuppeteer(url: string, waitTime: number = 3000): Promise<string> {
  const puppeteer = await loadPuppeteer();
  if (!puppeteer) {
    throw new Error("Puppeteer not available");
  }
  
  console.log(`[Scraper] Launching headless browser for ${url}...`);
  const browser = await puppeteer.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    // Wait for content to load
    await page.waitForTimeout(waitTime);
    
    // Get the fully rendered HTML
    const html = await page.content();
    await browser.close();
    
    return html;
  } catch (error) {
    await browser.close();
    throw error;
  }
}

// Generic HTML scraper with rate limiting (basic fetch - no JavaScript)
async function scrapeWithRateLimit(url: string, delay: number = 1000, usePuppeteer: boolean = false): Promise<string> {
  // Add delay to be respectful
  await new Promise(resolve => setTimeout(resolve, delay));
  
  // Try Puppeteer first if requested (for JavaScript-heavy sites)
  if (usePuppeteer) {
    try {
      return await scrapeWithPuppeteer(url);
    } catch (error) {
      console.warn(`[Scraper] Puppeteer failed, falling back to basic fetch:`, error);
      // Fall through to basic fetch
    }
  }
  
  // Basic fetch (doesn't execute JavaScript)
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.text();
  } catch (error) {
    console.error(`[Scraper] Scraping error for ${url}:`, error);
    throw error;
  }
}

// Parser for Orange County, CA (example - one of the more accessible ones)
async function parseOrangeCountyCA(html: string): Promise<ArrestRecord[]> {
  const cheerio = await loadCheerio();
  if (!cheerio) {
    console.warn("Cheerio not available, using fallback parser");
    return parseGenericHTML(html, "Orange", "CA");
  }
  const $ = cheerio.load(html);
  const records: ArrestRecord[] = [];
  
  // Orange County uses a table structure
  $('table tbody tr').each((_i: number, el: unknown) => {
    const $row = $(el);
    const name = $row.find('td:nth-child(2)').text().trim();
    const bookingDate = $row.find('td:nth-child(3)').text().trim();
    const charges = $row.find('td:nth-child(4)').text().trim();
    const mugshotUrl = $row.find('td:nth-child(1) img').attr('src');
    
    if (name && bookingDate) {
      records.push({
        id: `oc-ca-${_i}-${Date.now()}`,
        name,
        booking_date: bookingDate,
        charges: charges || 'Not specified',
        agency: 'Orange County Sheriff',
        county: 'Orange',
        state: 'CA',
        mugshot: mugshotUrl ? (mugshotUrl.startsWith('http') ? mugshotUrl : `https://www.ocsheriff.gov${mugshotUrl}`) : undefined,
        source_id: 1,
        source_url: 'https://www.ocsheriff.gov/booking',
      });
    }
  });
  
  return records;
}

// Parser for Maricopa County, AZ (another commonly accessible one)
async function parseMaricopaCountyAZ(html: string): Promise<ArrestRecord[]> {
  const cheerio = await loadCheerio();
  if (!cheerio) {
    console.warn("Cheerio not available, using fallback parser");
    return parseGenericHTML(html, "Maricopa", "AZ");
  }
  const $ = cheerio.load(html);
  const records: ArrestRecord[] = [];
  
  // Maricopa County structure
  $('.inmate-row, .booking-row, tr.booking').each((index, element) => {
    const $row = $(element);
    const name = $row.find('.inmate-name, .name, td:nth-child(2)').text().trim();
    const bookingDate = $row.find('.booking-date, .date, td:nth-child(3)').text().trim();
    const charges = $row.find('.charges, .charge, td:nth-child(4)').text().trim();
    const mugshotUrl = $row.find('img.mugshot, img.photo, td:nth-child(1) img').attr('src');
    
    if (name && bookingDate) {
      records.push({
        id: `maricopa-az-${index}-${Date.now()}`,
        name,
        booking_date: bookingDate,
        charges: charges || 'Not specified',
        agency: 'Maricopa County Sheriff',
        county: 'Maricopa',
        state: 'AZ',
        mugshot: mugshotUrl,
        source_id: 2,
        source_url: 'https://www.mcso.org/MCSO/',
      });
    }
  });
  
  return records;
}

// Parser for Ellis County, TX (from Hays Post articles)
async function parseEllisCountyTX(html: string): Promise<ArrestRecord[]> {
  const cheerio = await loadCheerio();
  if (!cheerio) {
    console.warn("Cheerio not available, using fallback parser");
    return parseGenericHTML(html, "Ellis", "TX");
  }
  const $ = cheerio.load(html);
  const records: ArrestRecord[] = [];
  
  // Hays Post publishes booking lists in article format
  // Look for patterns like "Name, Age - Charge" or similar structures
  const articleText = $('article, .post-content, .entry-content').text();
  
  // Pattern: Look for name patterns followed by charges
  // Common format: "Last, First - Charge" or "Name (Age) - Charge"
  const nameChargePattern = /([A-Z][a-z]+,?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)[\s\-–—]+(.*?)(?=\n|$|[A-Z][a-z]+,)/g;
  let match;
  let count = 0;
  
  while ((match = nameChargePattern.exec(articleText)) !== null && count < 20) {
    const name = match[1].trim();
    const chargeText = match[2].trim();
    
    // Extract date if present in the article
    const dateMatch = articleText.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/);
    const bookingDate = dateMatch ? dateMatch[1] : new Date().toLocaleDateString();
    
    if (name && name.split(/\s+/).length >= 2) {
      records.push({
        id: `ellis-tx-${count}-${Date.now()}`,
        name: name.replace(/,/g, '').trim(),
        booking_date: bookingDate,
        charges: chargeText || 'Not specified',
        agency: 'Ellis County Sheriff',
        county: 'Ellis',
        state: 'TX',
        source_id: count + 3000,
        source_url: 'https://hayspost.com',
      });
      count++;
    }
  }
  
  // Fallback: Try to find list items or paragraphs with names
  if (records.length === 0) {
    $('li, p').each((_i: number, el: unknown) => {
      const text = $(el).text().trim();
      const nameMatch = text.match(/([A-Z][a-z]+,?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
      
      if (nameMatch && text.length > 10 && text.length < 200) {
        records.push({
            id: `ellis-tx-fallback-${_i}-${Date.now()}`,
          name: nameMatch[1].replace(/,/g, '').trim(),
          booking_date: new Date().toLocaleDateString(),
          charges: text.replace(nameMatch[1], '').trim() || 'Not specified',
          agency: 'Ellis County Sheriff',
          county: 'Ellis',
          state: 'TX',
          source_id: _i + 4000,
          source_url: 'https://hayspost.com',
        });
      }
    });
  }
  
  return records.slice(0, 20); // Limit to 20 records
}

// Fallback: Basic HTML parsing without cheerio
function parseGenericHTML(html: string, county: string, state: string): ArrestRecord[] {
  const records: ArrestRecord[] = [];
  
  // Check if page indicates JavaScript is required
  if (html.includes('JavaScript') && html.includes('required') || 
      html.includes('enable JavaScript') ||
      html.includes('noscript') ||
      html.length < 5000) { // Very short HTML usually means JS-rendered content
    console.log(`[Scraper] Page appears to require JavaScript or has minimal static content`);
    return records; // Return empty - don't generate fake data
  }
  
  // Enhanced regex-based parsing as fallback
  // Look for common patterns in booking websites
  
  // Pattern 1: Table rows with names and dates
  const tableRowPattern = /<tr[^>]*>.*?<td[^>]*>([A-Z][a-z]+,?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?).*?<\/td>.*?<td[^>]*>(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}).*?<\/td>/gis;
  let match;
  let count = 0;
  
  while ((match = tableRowPattern.exec(html)) !== null && count < 20) {
    const name = match[1].trim();
    const date = match[2].trim();
    
    // Validate name looks real (at least first and last name)
    if (name && date && name.split(/\s+/).length >= 2 && name.length > 5) {
      records.push({
        id: `${county.toLowerCase()}-${state.toLowerCase()}-${count}-${Date.now()}`,
        name: name.replace(/,/g, '').trim(),
        booking_date: date,
        charges: 'Not specified - scraped from public records',
        agency: `${county} County Sheriff`,
        county,
        state,
        source_id: count + 1000,
      });
      count++;
    }
  }
  
  // Pattern 2: If no table rows found, try div-based structures
  if (records.length === 0) {
    const divNamePattern = /<div[^>]*class="[^"]*name[^"]*"[^>]*>([A-Z][a-z]+,?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)<\/div>/gi;
    const divDatePattern = /<div[^>]*class="[^"]*date[^"]*"[^>]*>(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})<\/div>/gi;
    
    const names = [...html.matchAll(divNamePattern)];
    const dates = [...html.matchAll(divDatePattern)];
    
    for (let i = 0; i < Math.min(names.length, dates.length, 10); i++) {
      const name = names[i][1].replace(/,/g, '').trim();
      if (name && name.split(/\s+/).length >= 2) {
        records.push({
          id: `${county.toLowerCase()}-${state.toLowerCase()}-div-${i}-${Date.now()}`,
          name,
          booking_date: dates[i][1],
          charges: 'Not specified - scraped from public records',
          agency: `${county} County Sheriff`,
          county,
          state,
          source_id: i + 2000,
        });
      }
    }
  }
  
  console.log(`[Scraper] Fallback parser found ${records.length} potential records in HTML`);
  return records;
}

// Fallback: Try to parse generic table structure with cheerio
async function parseGenericTable(html: string, county: string, state: string): Promise<ArrestRecord[]> {
  const cheerio = await loadCheerio();
  if (!cheerio) {
    return parseGenericHTML(html, county, state);
  }
  const $ = cheerio.load(html);
  const records: ArrestRecord[] = [];
  
  // Try to find any table with booking/arrest data
  $('table').each((_ti: number, tbl: unknown) => {
    $(tbl).find('tr').slice(1).each((_ri: number, rw: unknown) => {
      const $row = $(rw);
      const cells = $row.find('td');
      
      if (cells.length >= 3) {
        const name = $(cells[0]).text().trim() || $(cells[1]).text().trim();
        const date = $(cells[1]).text().trim() || $(cells[2]).text().trim();
        const charges = $(cells[2]).text().trim() || $(cells[3]).text().trim();
        
        if (name && date) {
          records.push({
            id: `${county.toLowerCase()}-${state.toLowerCase()}-${_ti}-${_ri}-${Date.now()}`,
            name,
            booking_date: date,
            charges: charges || 'Not specified',
            agency: `${county} County Sheriff`,
            county,
            state,
            source_id: _ti + 100,
          });
        }
      }
    });
  });
  
  return records;
}

async function scrapeCountyRecords(limit: number, stateFilter?: string, countyFilter?: string): Promise<ArrestRecord[]> {
  const allRecords: ArrestRecord[] = [];

  // 1. Try to load configured county scrapers
  if (Object.keys(countyConfigs).length > 0) {
    for (const [key, config] of Object.entries(countyConfigs)) {
      if (stateFilter && config.state !== stateFilter) continue;
      if (countyFilter && !config.name.toLowerCase().includes(countyFilter.toLowerCase())) continue;

      try {
        console.log(`[Scraper] Attempting to scrape ${config.name}, ${config.state} from ${config.url}...`);
        let html: string;
        try {
          html = await scrapeWithRateLimit(config.url, 2000, true);
          console.log(`[Scraper] ✅ Got HTML with Puppeteer (${html.length} chars)`);
        } catch {
          console.log(`[Scraper] Puppeteer not available or failed, using basic fetch...`);
          html = await scrapeWithRateLimit(config.url, 2000, false);
          console.log(`[Scraper] ✅ Got HTML with basic fetch (${html.length} chars)`);
        }

        const htmlPreview = html.substring(0, 500);
        console.log(`[Scraper] HTML preview (first 500 chars): ${htmlPreview}...`);

        const records = await config.parser(html);
        console.log(`[Scraper] Parsed ${records.length} records from ${config.name}`);

        if (records.length > 0) {
          allRecords.push(...records);
          console.log(`[Scraper] ✅ Successfully scraped ${records.length} records from ${config.name}`);
        } else {
          console.log(`[Scraper] ⚠️  No records found in ${config.name} HTML (may require JavaScript or have different structure)`);
        }

        if (allRecords.length >= limit) break;
      } catch (error) {
        console.error(`[Scraper] ❌ Failed to scrape ${config.name}:`, error instanceof Error ? error.message : error);
      }
    }
  }

  if (allRecords.length === 0) {
    console.log('[Scraper] ⚠️  No records found from any configured scrapers.');
    console.log('[Scraper] Reasons may include:');
    console.log('  - County websites require JavaScript (our scraper uses basic fetch)');
    console.log('  - Website structures have changed');
    console.log('  - Websites require authentication or have rate limiting');
    console.log('  - Data is loaded dynamically via API calls');
    console.log('[Scraper] Returning empty array - frontend will use mock data fallback');
  }

  return allRecords;
}

// County configurations
const countyConfigs: Record<string, CountyConfig> = {
  'orange-ca': {
    name: 'Orange County',
    state: 'CA',
    url: 'https://www.ocsheriff.gov/booking',
    selectors: {
      container: 'table tbody tr',
      name: 'td:nth-child(2)',
      bookingDate: 'td:nth-child(3)',
      charges: 'td:nth-child(4)',
      mugshot: 'td:nth-child(1) img',
    },
    parser: parseOrangeCountyCA,
  },
  'maricopa-az': {
    name: 'Maricopa County',
    state: 'AZ',
    url: 'https://www.mcso.org/MCSO/',
    selectors: {
      container: '.inmate-row, .booking-row',
      name: '.inmate-name, .name',
      bookingDate: '.booking-date, .date',
      charges: '.charges, .charge',
      mugshot: 'img.mugshot, img.photo',
    },
    parser: parseMaricopaCountyAZ,
  },
  // Ellis County, TX - Using Hays Post (publishes weekly booking reports)
  // Note: This is a third-party news site, not the official source
  'ellis-tx': {
    name: 'Ellis County',
    state: 'TX',
    url: 'https://hayspost.com/posts/00bf3eeb-8662-4b4a-98c4-61a9be2e723c', // Latest booking report
    selectors: {
      container: 'article, .post-content, .entry-content',
      name: 'strong, b, .name',
      bookingDate: '.date, time',
      charges: 'li, p',
      mugshot: 'img',
    },
    parser: parseEllisCountyTX,
  },
};

// Get recent arrests by scraping county websites
const getRecentArrests = os
  .input(z.object({
    limit: z.number().optional().default(10),
    state: z.string().optional(),
    county: z.string().optional(),
  }))
  .handler(async ({ input }) => {
    const { limit, state, county } = input;
    
    const allRecords: ArrestRecord[] = [];
    
    // Try to scrape configured counties
    for (const [key, config] of Object.entries(countyConfigs)) {
      // Filter by state/county if specified
      if (state && config.state !== state) continue;
      if (county && !config.name.toLowerCase().includes(county.toLowerCase())) continue;
      
      try {
        console.log(`[Scraper] Attempting to scrape ${config.name}, ${config.state} from ${config.url}...`);
        // Try with Puppeteer first (handles JavaScript), fallback to basic fetch
        let html: string;
        try {
          html = await scrapeWithRateLimit(config.url, 2000, true); // Try Puppeteer
          console.log(`[Scraper] ✅ Got HTML with Puppeteer (${html.length} chars)`);
        } catch (puppeteerError) {
          console.log(`[Scraper] Puppeteer not available or failed, using basic fetch...`);
          html = await scrapeWithRateLimit(config.url, 2000, false); // Basic fetch
          console.log(`[Scraper] ✅ Got HTML with basic fetch (${html.length} chars)`);
        }
        
        // Log HTML snippet for debugging
        const htmlPreview = html.substring(0, 500);
        console.log(`[Scraper] HTML preview (first 500 chars): ${htmlPreview}...`);
        
        const records = await config.parser(html);
        console.log(`[Scraper] Parsed ${records.length} records from ${config.name}`);
        
        if (records.length > 0) {
          allRecords.push(...records);
          console.log(`[Scraper] ✅ Successfully scraped ${records.length} records from ${config.name}`);
        } else {
          console.log(`[Scraper] ⚠️  No records found in ${config.name} HTML (may require JavaScript or have different structure)`);
        }
        
        // If we have enough records, stop
        if (allRecords.length >= limit) break;
      } catch (error) {
        console.error(`[Scraper] ❌ Failed to scrape ${config.name}:`, error instanceof Error ? error.message : error);
        // Continue to next county
      }
    }
    
    // If no records found from configured counties
    if (allRecords.length === 0) {
      console.log('[Scraper] ⚠️  No records found from any configured scrapers.');
      console.log('[Scraper] Reasons may include:');
      console.log('  - County websites require JavaScript (our scraper uses basic fetch)');
      console.log('  - Website structures have changed');
      console.log('  - Websites require authentication or have rate limiting');
      console.log('  - Data is loaded dynamically via API calls');
      console.log('[Scraper] Returning empty array - frontend will use mock data fallback');
    }
    
    // Limit results
    const records = allRecords.slice(0, limit);
    
    return {
      records,
      count: records.length,
      success: records.length > 0,
      message: records.length > 0 
        ? `Scraped ${records.length} records from county websites`
        : 'No records found. County websites may have changed structure or require different access.',
    };
  });

// Search arrests (scrapes and filters)
const searchArrests = os
  .input(z.object({
    name: z.string().optional(),
    county: z.string().optional(),
    state: z.string().optional(),
    limit: z.number().optional().default(20),
  }))
  .handler(async ({ input }) => {
    const { name, county, state, limit } = input;
    
    // Scrape with higher limit for filtering
    const allRecords = await scrapeCountyRecords(limit * 2, state, county);
    let records = allRecords.slice(0, limit * 2);
    
    // Filter by name if provided
    if (name) {
      const nameLower = name.toLowerCase();
      records = records.filter(r => r.name.toLowerCase().includes(nameLower));
    }
    
    // Apply limit
    records = records.slice(0, limit);
    
    return {
      records,
      total: records.length,
      success: records.length > 0,
    };
  });

export const router = {
  search: searchArrests,
  recent: getRecentArrests,
};

