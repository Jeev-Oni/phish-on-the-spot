/* Serves the game at a web address on this computer, the way it will run online.
   npm start      only this computer can open it
   npm run phone  phones on the same Wi-Fi can open it too */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import { dirname, extname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT) || 3000, phone = process.argv.includes("--phone");
// Only these file types are served
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png" };

const server = createServer(async (req, res) => {
  const send = (code, body, type = "text/plain") => {
    res.writeHead(code, { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store" });
    res.end(body);
  };
  try {
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = join(root, path.endsWith("/") ? path + "index.html" : path), type = TYPES[extname(file)];
    if (!type || !file.startsWith(root + sep) || file.slice(root.length).includes(sep + ".")) return send(404, "Not found");
    send(200, await readFile(file), type);
  } catch { send(404, "Not found"); }
});
server.on("error", e => {
  console.error(e.code === "EADDRINUSE" ? `Port ${port} is already in use. Close the other server first.` : e.message);
  process.exit(1);
});
server.listen(port, phone ? "0.0.0.0" : "localhost", () => {
  console.log(`Phish on the Spot is running at http://localhost:${port}`);
  if (phone) for (const n of Object.values(networkInterfaces()).flat()) if (n.family === "IPv4" && !n.internal) console.log(`On your phone, try http://${n.address}:${port}`);
  console.log("Press Ctrl+C to stop.");
});
