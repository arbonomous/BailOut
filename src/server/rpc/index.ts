import { demo } from "./demo";
import { router as jailbaseRouter } from "./jailbase";
import { router as bailstreamRouter } from "./bailstream";
import { router as mockArrestsRouter } from "./mock-arrests";
import { router as scraperRouter } from "./scraper";
import { router as arrestApiRouter } from "./arrest-api";

export const router = {
  demo,
  jailbase: jailbaseRouter,
  bailstream: bailstreamRouter,
  mockArrests: mockArrestsRouter,
  scraper: scraperRouter,
  arrestApi: arrestApiRouter, // New unified API with API key support
};
