import { Router } from "express";
import multer from "multer";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { exec } from "child_process";
import { config } from "../config";
import { projectStore } from "./projects";
import { videoQueue } from "../workers/videoWorker";
import type { ProjectData } from "../types";

const storage = multer.diskStorage({
  destination: config.uploadDir,
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.maxFileSize },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("Only video files are allowed"));
    }
  },
});

export const uploadRouter = Router();

// Upload video file
uploadRouter.post("/", upload.single("video"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No video file uploaded" });
    }

    const projectId = uuidv4();
    const project: ProjectData = {
      id: projectId,
      title: path.parse(req.file.originalname).name,
      filename: req.file.originalname,
      originalPath: req.file.path,
      duration: 0,
      status: "processing",
      createdAt: new Date().toISOString(),
    };

    projectStore.set(projectId, project);

    // Add to processing queue
    await videoQueue.add("process-video", {
      projectId,
      inputPath: req.file.path,
      filename: req.file.originalname,
    });

    res.json({ projectId, message: "Video uploaded and queued for processing" });
  } catch (error: any) {
    console.error("Upload error:", error);
    res.status(500).json({ error: error.message || "Upload failed" });
  }
});

// Upload YouTube URL
uploadRouter.post("/url", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });

    const projectId = uuidv4();
    const outputPath = path.join(config.uploadDir, `${projectId}.mp4`);

    const project: ProjectData = {
      id: projectId,
      title: "YouTube Video",
      filename: `${projectId}.mp4`,
      originalPath: outputPath,
      duration: 0,
      status: "processing",
      createdAt: new Date().toISOString(),
    };

    projectStore.set(projectId, project);

    // Download with yt-dlp
    const ytCmd = `yt-dlp -f "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best" --merge-output-format mp4 -o "${outputPath}" "${url}"`;

    exec(ytCmd, async (error, stdout, stderr) => {
      if (error) {
        console.error("yt-dlp error:", error);
        project.status = "failed";
        project.error = "Failed to download video";
        projectStore.set(projectId, project);
        return;
      }

      // Try to get title
      exec(`yt-dlp --get-title "${url}"`, (err, title) => {
        if (!err && title.trim()) {
          project.title = title.trim();
          projectStore.set(projectId, project);
        }
      });

      // Queue for processing
      await videoQueue.add("process-video", {
        projectId,
        inputPath: outputPath,
        filename: `${projectId}.mp4`,
      });
    });

    res.json({ projectId, message: "YouTube video download started" });
  } catch (error: any) {
    console.error("URL upload error:", error);
    res.status(500).json({ error: error.message || "Failed to process URL" });
  }
});
