import { router as jailbaseRouter } from "./jailbase";
import { router as bailstreamRouter } from "./bailstream";
import { router as mockArrestsRouter } from "./mock-arrests";
import { router as scraperRouter } from "./scraper";
import { router as arrestApiRouter } from "./arrest-api";
import { router as freeArrestApisRouter } from "./free-arrest-apis";

export const router = {
  jailbase: jailbaseRouter,
  bailstream: bailstreamRouter,
  mockArrests: mockArrestsRouter,
  scraper: scraperRouter,
  arrestApi: arrestApiRouter,
  freeArrests: freeArrestApisRouter, // Free APIs - no keys required!
};
