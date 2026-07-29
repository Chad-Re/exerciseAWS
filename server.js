/**
 * Express server.
 *
 * This is your first real Node.js code. A few concepts to know:
 *
 * - Node runs JavaScript OUTSIDE the browser (on a server), so you
 *   get access to things like the filesystem and network that
 *   browser JS doesn't have.
 * - Express is a framework (like FastAPI, but for Node) that makes
 *   handling HTTP routes simple instead of using Node's raw http
 *   module directly.
 * - `app.use(express.static(...))` tells Express "serve every file
 *   in this folder as-is" — that's how index.html, style.css, and
 *   app.js reach the browser.
 * - This server does NOT talk to Postgres. It only serves static
 *   files. Your browser's JS (public/js/app.js) talks directly to
 *   the FastAPI backend on port 8000 using fetch().
 *
 * Run with: npm install && npm run dev
 */

import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Serves everything in /public — index.html, /css/style.css, /js/app.js
app.use(express.static(path.join(__dirname, "public")));

// Explicit routes for your two pages. Express matches these in
// order, and express.static above already handles index.html at
// "/", so this is mostly here so /dashboard works with no .html
// in the URL.
app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

app.listen(PORT, () => {
  console.log(`Frontend running at http://localhost:${PORT}`);
});
