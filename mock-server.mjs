#!/usr/bin/env node
// Local stand-in for the pdfio API so snippets can run without a key or network.
// Usage: node mock-server.mjs [port]   (default 4010)
import { createServer } from "node:http";

const port = Number(process.argv[2] ?? process.env.PORT ?? 4010);
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n");

const json = (res, status, body, headers = {}) => {
  res.writeHead(status, { "content-type": "application/json", ...headers });
  res.end(JSON.stringify(body));
};
const err = (res, status, code, message) =>
  json(res, status, { error: { code, message, docs_url: `https://pdfio.dev/docs/errors#${code}` } });

const limits = { "x-ratelimit-limit-minute": "3", "x-ratelimit-limit-hour": "30", "x-ratelimit-remaining-minute": "2", "x-ratelimit-remaining-hour": "29" };

export const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/v1/health") return json(res, 200, { status: "ok" });
  const auth = req.headers.authorization ?? "";
  if (!auth.startsWith("Bearer ") || auth.length < 8) return err(res, 401, "invalid_api_key", "Missing or invalid API key.");

  if (req.method === "GET" && url.pathname === "/v1/usage") {
    return json(res, 200, { plan: "free", per_minute: 3, per_hour: 30, renders_this_month: 1, monthly_quota: 100 }, limits);
  }
  if (req.method === "POST" && url.pathname === "/v1/pdf") {
    let raw = "";
    for await (const c of req) raw += c;
    let body;
    try { body = JSON.parse(raw); } catch { return err(res, 400, "invalid_json", "Body must be JSON."); }
    if ((body.html === undefined) === (body.url === undefined)) return err(res, 400, "invalid_request", "Provide exactly one of html or url.");
    res.writeHead(200, { "content-type": "application/pdf", "x-request-id": "mock-req", ...limits });
    return res.end(PDF);
  }
  err(res, 404, "not_found", "No such route.");
});

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(port, "127.0.0.1", () => console.error(`pdfio mock listening on http://127.0.0.1:${port}`));
}
