import type { APIRoute } from "astro";
import { compileBrowserScript } from "../client/compile";
import source from "../client/script.ts?raw";

export const GET: APIRoute = () => new Response(compileBrowserScript(source, "script.ts"), {
  headers: { "Content-Type": "text/javascript; charset=utf-8" },
});
