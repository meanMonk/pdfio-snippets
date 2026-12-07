#!/usr/bin/env node
// Starts the mock server, runs every snippet whose interpreter is installed, and checks the PDF header.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { server } from "./mock-server.mjs";

const dir = dirname(fileURLToPath(import.meta.url));
const PORT = 4010;
const env = { ...process.env, PDFIO_BASE_URL: `http://127.0.0.1:${PORT}`, PDFIO_API_KEY: "pdfio_test_key" };

const snippets = [
  { name: "curl", bin: "curl", args: ["sh", [join(dir, "curl.sh")]], out: "curl.pdf" },
  { name: "node", bin: "node", args: ["node", [join(dir, "node.mjs")]], out: "node.pdf" },
  { name: "python", bin: "python3", args: ["python3", [join(dir, "python.py")]], out: "python.pdf" },
  { name: "php", bin: "php", args: ["php", [join(dir, "php.php")]], out: "php.pdf" },
  { name: "ruby", bin: "ruby", args: ["ruby", [join(dir, "ruby.rb")]], out: "ruby.pdf" },
  { name: "go", bin: "go", args: ["go", ["run", join(dir, "go.go")]], out: "go.pdf", cwd: dir },
];

await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
rmSync(join(dir, "out"), { recursive: true, force: true });

let failed = 0;
for (const s of snippets) {
  if (spawnSync("which", [s.bin]).status !== 0) { console.log(`SKIP ${s.name} (${s.bin} not installed)`); continue; }
  const [cmd, args] = s.args;
  // async spawn: the mock server lives in this process, so a sync child would deadlock.
  const code = await new Promise((r) => spawn(cmd, args, { env, cwd: s.cwd ?? dir, stdio: "ignore" }).on("close", r));
  const file = join(dir, "out", s.out);
  const ok = code === 0 && existsSync(file) && readFileSync(file).subarray(0, 5).toString() === "%PDF-";
  console.log(`${ok ? "PASS" : "FAIL"} ${s.name}`);
  if (!ok) failed++;
}
server.close();
process.exit(failed ? 1 : 0);
