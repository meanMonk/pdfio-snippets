# pdfio snippets

Minimal, dependency-free "HTML to PDF" examples (curl, Node, Python, PHP, Ruby, Go). Docs and content pages embed these files directly, so keep them short and runnable.

Each snippet reads `PDFIO_API_KEY` and optionally `PDFIO_BASE_URL` (default `https://api.pdfio.dev`) and writes `out/<name>.pdf`.

## Run against the local mock
```bash
node sdk/snippets/run-all.mjs
```
Starts `mock-server.mjs` on port 4010, runs every snippet whose interpreter is installed (others are skipped), and checks each output starts with `%PDF-`. Or run the mock yourself:

```bash
node sdk/snippets/mock-server.mjs 4010
PDFIO_BASE_URL=http://127.0.0.1:4010 PDFIO_API_KEY=anything node sdk/snippets/node.mjs
```

The mock implements `POST /v1/pdf`, `GET /v1/usage`, `GET /v1/health`, the `{error:{code,message,docs_url}}` error shape and the rate-limit headers. It rejects missing keys with 401. It never touches the network.
