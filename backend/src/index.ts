import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { config } from "./config";
import { uploadRouter } from "./routes/upload";
import { projectsRouter } from "./routes/projects";
import { clipsRouter } from "./routes/clips";

const app = express();

// Ensure directories exist
[config.uploadDir, config.outputDir].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Middleware
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(express.json());
app.use("/outputs", express.static(config.outputDir));

// Routes
app.use("/api/upload", uploadRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/clips", clipsRouter);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(config.port, () => {
  console.log(`\n🚀 RehatClip API running on http://localhost:${config.port}`);
  console.log(`📂 Uploads: ${config.uploadDir}`);
  console.log(`📂 Outputs: ${config.outputDir}\n`);
});

export default app;
