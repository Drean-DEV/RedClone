import app from "./app.js";

const port = Number(Deno.env.get("PORT") || 8000);

Deno.serve({ port }, app.fetch);
