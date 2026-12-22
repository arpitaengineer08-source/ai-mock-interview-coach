import "dotenv/config";
import express from "express";
import cors from "cors";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { interviewRouter } from "./server/routes/interview.routes.js";
import { projectsRouter } from "./server/routes/projects.routes.js";
import { mentorRouter } from "./server/routes/mentor.routes.js";
import { ollamaRouter } from "./server/routes/ollama.routes.js";

const app = express();
const PORT = Number(process.env.PORT || 5000);
const clientDist = resolve(dirname(fileURLToPath(import.meta.url)), "client", "dist");

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
}));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", async (_req, res) => {
  res.json({
    ok: true,
    service: "ai-mock-interview-coach-api",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/interview", interviewRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/mentor", mentorRouter);
app.use("/api/ollama", ollamaRouter);

// Serve the production Vite build from the same Render web service.
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));

  app.get(/.*/, (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    res.sendFile(resolve(clientDist, "index.html"), (error) => {
      if (error) next(error);
    });
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({
    ok: false,
    error: "Unexpected server error",
    mode: "fallback"
  });
});

app.listen(PORT, () => {
  console.log(`API and web app running at http://localhost:${PORT}`);
});
