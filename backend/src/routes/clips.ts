import { Router } from "express";
import path from "path";
import fs from "fs";
import type { ClipData } from "../types";

// In-memory clip store
export const clipStore = new Map<string, ClipData[]>();

export const clipsRouter = Router();

// Get clips for a project
clipsRouter.get("/:projectId", (req, res) => {
  const clips = clipStore.get(req.params.projectId) || [];
  res.json({ clips });
});

// Download a specific clip
clipsRouter.get("/:clipId/download", (req, res) => {
  // Search all projects for this clip
  for (const clips of clipStore.values()) {
    const clip = clips.find((c) => c.id === req.params.clipId);
    if (clip && clip.outputPath && fs.existsSync(clip.outputPath)) {
      return res.download(clip.outputPath, `${clip.title || "clip"}.mp4`);
    }
  }
  res.status(404).json({ error: "Clip not found" });
});
