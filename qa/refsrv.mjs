import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const root = "resources/design-reference";
const mime = {
  ".html": "text/html", ".css": "text/css", ".js": "text/javascript",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png",
  ".jpg": "image/jpeg", ".woff2": "font/woff2",
};
http
  .createServer((req, res) => {
    let p = path.join(root, decodeURIComponent(req.url.split("?")[0]));
    if (p.endsWith(path.sep)) p += "index.html";
    fs.readFile(p, (e, d) => {
      if (e) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { "Content-Type": mime[path.extname(p)] || "application/octet-stream" });
      res.end(d);
    });
  })
  .listen(3200);
console.log("ref on 3200");
