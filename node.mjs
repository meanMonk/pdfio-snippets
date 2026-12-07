// HTML -> PDF with Node 18+ built-in fetch. Output: out/node.pdf
import { mkdir, writeFile } from "node:fs/promises";

const base = process.env.PDFIO_BASE_URL ?? "https://api.pdfio.dev";
const res = await fetch(`${base}/v1/pdf`, {
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.PDFIO_API_KEY}`, "Content-Type": "application/json" },
  body: JSON.stringify({ html: "<h1>Hello from pdfio</h1>", format: "A4" }),
});
if (!res.ok) {
  const { error } = await res.json();
  throw new Error(`${error.code}: ${error.message}`);
}
const out = new URL("./out/node.pdf", import.meta.url);
await mkdir(new URL("./out/", import.meta.url), { recursive: true });
await writeFile(out, Buffer.from(await res.arrayBuffer()));
console.log("wrote out/node.pdf");
