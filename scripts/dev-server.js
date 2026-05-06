import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function resolveRequestPath(url) {
  const rawPath = decodeURIComponent(new URL(url, `http://${host}:${port}`).pathname);
  const normalized = normalize(rawPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(root, normalized === "/" ? "index.html" : normalized);
  return filePath.startsWith(root) ? filePath : join(root, "index.html");
}

const server = createServer(async (req, res) => {
  const filePath = resolveRequestPath(req.url || "/");

  try {
    const info = await stat(filePath);
    const pathToServe = info.isDirectory() ? join(filePath, "index.html") : filePath;
    res.writeHead(200, {
      "Content-Type": mimeTypes[extname(pathToServe)] || "application/octet-stream"
    });
    createReadStream(pathToServe).pipe(res);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
});

server.listen(port, host, () => {
  console.log(`MeetingBrief dev server running at http://${host}:${port}`);
});
