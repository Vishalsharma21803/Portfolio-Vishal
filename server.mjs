import http from "node:http";
import { fileURLToPath } from "node:url";
import sirv from "sirv";
import compression from "compression";

function staticFiles(directory) {
  return sirv(fileURLToPath(new URL(directory, import.meta.url)), {
    etag: true,
    maxAge: 0,
    setHeaders(res, pathname) {
      if (pathname.startsWith("/assets/")) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      }
      if (pathname.endsWith(".vcf")) {
        res.setHeader("Content-Type", "text/vcard; charset=utf-8");
        res.setHeader("Content-Disposition", "attachment");
      }
    },
  });
}
const compress = compression();
export function createServer(
  directory = "./dist",
  { production = process.env.NODE_ENV === "production" } = {},
) {
  const serve = staticFiles(directory);
  return http.createServer((req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    );
    const host = req.headers.host?.split(":")[0].toLowerCase();
    if (!production || host?.endsWith(".trycloudflare.com")) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; connect-src 'self' https://api.web3forms.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'",
    );
    if (!["HEAD", "GET"].includes(req.method)) return res.writeHead(405).end();
    compress(req, res, () =>
      serve(req, res, () => res.writeHead(404).end("Not found")),
    );
  });
}
if (import.meta.main) {
  createServer().listen(
    Number(process.env.PORT || 4187),
    "127.0.0.1",
    function () {
      console.log(
        "Portfolio running at http://127.0.0.1:" + this.address().port,
      );
    },
  );
}
