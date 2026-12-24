import type { APIRoute } from "astro";
import { compileBrowserScript } from "../../client/compile";
import source from "../../client/awards.ts?raw";

export const GET: APIRoute = () => new Response(compileBrowserScript(source, "awards.ts"), {
  headers: { "Content-Type": "text/javascript; charset=utf-8" },
});
