import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { work, pathFor } from "./src/projects.js";
import { homePage } from "./src/home-page.js";
import { casePage } from "./src/case-page.js";

// Render each case as a standalone document using the same shell and assets as home.
export default {
  plugins: [
    {
      name: "portfolio-studies",
      transformIndexHtml: {
        order: "pre",
        handler(html, context) {
          const project = work.find((p) => pathFor(p) === context.path);
          return project ? casePage(html, project) : homePage(html);
        },
      },
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const path = req.url.split("?")[0];
          const project = work.find((p) => pathFor(p) === path);
          if (!project) return next();
          try {
            const html = await readFile("index.html", "utf8");
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            res.end(await server.transformIndexHtml(path, html));
          } catch (error) {
            next(error);
          }
        });
      },
      async writeBundle({ dir }) {
        const template = await readFile(join(dir, "index.html"), "utf8");
        for (const project of work) {
          const folder = join(dir, pathFor(project));
          await mkdir(folder, { recursive: true });
          await writeFile(
            join(folder, "index.html"),
            casePage(template, project),
          );
        }
      },
    },
  ],
};
