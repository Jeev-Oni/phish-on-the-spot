/* Serves the game at a web address on this computer, the way it will run online.
   npm run dev    the open page updates by itself whenever a file is saved
   npm start      only this computer can open it
   npm run phone  phones on the same Wi-Fi can open it too */
import { createServer } from "node:http";
import { readFileSync, watch } from "node:fs";
import { readFile } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import { dirname, extname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let port = Number(process.env.PORT) || 3000;
const phone = process.argv.includes("--phone"), dev = process.argv.includes("--dev");
// Only these file types are served
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png" };

// The same protection the game has online. Dev is the exception, because it adds a small script to the page.
const PROTECT = dev ? {} : Object.fromEntries(JSON.parse(readFileSync(join(root, "vercel.json"), "utf8")).headers[0].headers.map(h => [h.key, h.value]));

/* Dev only. Pages listen here for saved files. A style change is swapped in without a reload.
   Anything else reloads the page, which returns to the same message because the game is saved in the tab. */
const pages = new Set();
const LISTEN = `<script>new EventSource("/dev").onmessage = e => {
  const link = [...document.querySelectorAll("link[rel=stylesheet]")].find(l => l.getAttribute("href").split("?")[0] === e.data);
  link ? link.href = e.data + "?" + Date.now() : location.reload();
};</script>`;
if (dev) {
  const waiting = new Map(); // one save can be reported several times
  watch(root, { recursive: true }, (_, name) => {
    const file = name?.replaceAll(sep, "/");
    if (!file || !TYPES[extname(file)] || file.startsWith(".") || file.startsWith("docs/")) return;
    clearTimeout(waiting.get(file));
    waiting.set(file, setTimeout(() => {
      waiting.delete(file);
      console.log("Changed: " + file);
      pages.forEach(res => res.write(`data: ${file}\n\n`));
    }, 120));
  });
}

const server = createServer(async (req, res) => {
  const send = (code, body, type = "text/plain") => {
    res.writeHead(code, { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store", ...PROTECT });
    res.end(body);
  };
  try {
    if (dev && req.url === "/dev") {
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
      res.write(": connected\n\n");
      pages.add(res);
      return req.on("close", () => pages.delete(res));
    }
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = join(root, path.endsWith("/") ? path + "index.html" : path), type = TYPES[extname(file)];
    if (!type || !file.startsWith(root + sep) || file.slice(root.length).includes(sep + ".")) return send(404, "Not found");
    const body = await readFile(file);
    send(200, dev && type === "text/html" ? body.toString().replace("</body>", LISTEN + "</body>") : body, type);
  } catch { send(404, "Not found"); }
});
server.on("error", e => {
  if (dev && e.code === "EADDRINUSE" && port < 3010) return port++, listen();
  console.error(e.code === "EADDRINUSE" ? `Port ${port} is already in use. Close the other server first.` : e.message);
  process.exit(1);
});
const listen = () => server.listen(port, phone ? "0.0.0.0" : "localhost");
server.on("listening", () => {
  console.log(`Phish on the Spot is running at http://localhost:${port}`);
  if (phone) for (const n of Object.values(networkInterfaces()).flat()) if (n.family === "IPv4" && !n.internal) console.log(`On your phone, try http://${n.address}:${port}`);
  if (dev) console.log("Save a file and the page updates by itself.");
  console.log("Press Ctrl+C to stop.");
});
listen();
