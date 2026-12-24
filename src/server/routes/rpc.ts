import { RPCHandler } from "@orpc/server/fetch";
import { router as jailbaseRouter } from "@/server/rpc/jailbase";
import { router as bailstreamRouter } from "@/server/rpc/bailstream";
import { router as mockArrestsRouter } from "@/server/rpc/mock-arrests";
import { router as scraperRouter } from "@/server/rpc/scraper";
import { router as arrestApiRouter } from "@/server/rpc/arrest-api";
import { router as freeArrestApisRouter } from "@/server/rpc/free-arrest-apis";
import { Hono } from "hono";

export const rpcApp = new Hono();
const handler = new RPCHandler({
  jailbase: jailbaseRouter,
  bailstream: bailstreamRouter,
  mockArrests: mockArrestsRouter,
  scraper: scraperRouter,
  arrestApi: arrestApiRouter,
  freeArrests: freeArrestApisRouter,
});

rpcApp.use("/*", async (c, next) => {
  const { matched, response } = await handler.handle(c.req.raw, {
    prefix: "/rpc",
  });

  if (matched) {
    return c.newResponse(response.body, response);
  }

  await next();
  return;
});
