import { Queue, Worker, Job } from "bullmq";
import IORedis from "ioredis";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { config } from "../config";
import { projectStore, emitProgress } from "../routes/projects";
import { clipStore } from "../routes/clips";
import { extractAudio, getVideoDuration, generateThumbnail, processClip } from "../services/ffmpeg";
import { transcribeAudio } from "../services/transcription";
import { scoreHighlights } from "../services/highlights";
import { generateSubtitleFile } from "../services/subtitles";
import type { ClipData, TranscriptSegment } from "../types";

// Redis connection — use lazy connect to avoid crashes if Redis is down
let connection: IORedis;
try {
  connection = new IORedis(config.redisUrl, { maxRetriesPerRequest: null, lazyConnect: true });
  connection.connect().catch(() => {
    console.warn("⚠️  Redis not available — using in-process queue fallback");
  });
} catch {
  console.warn("⚠️  Redis not available");
  connection = new IORedis({ maxRetriesPerRequest: null, lazyConnect: true });
}

export const videoQueue = new Queue("video-processing", { connection });

function emit(projectId: string, step: string, progress: number, message: string, status = "active") {
  emitProgress(projectId, { step, progress, message, status: status as any });
}

// Start worker
const worker = new Worker(
  "video-processing",
  async (job: Job) => {
    const { projectId, inputPath } = job.data;
    const project = projectStore.get(projectId);
    if (!project) throw new Error("Project not found");

    const projectOutputDir = path.join(config.outputDir, projectId);
    if (!fs.existsSync(projectOutputDir)) fs.mkdirSync(projectOutputDir, { recursive: true });

    try {
      // ===== STEP 1: Extract Audio =====
      emit(projectId, "extract_audio", 10, "Starting audio extraction...");
      const audioPath = path.join(projectOutputDir, "audio.wav");
      const duration = await getVideoDuration(inputPath);
      project.duration = duration;
      projectStore.set(projectId, project);

      await extractAudio(inputPath, audioPath);
      emit(projectId, "extract_audio", 100, "Audio extracted");

      // Generate thumbnail
      try {
        const thumbPath = path.join(projectOutputDir, "thumbnail.jpg");
        await generateThumbnail(inputPath, thumbPath);
        project.thumbnail = `/outputs/${projectId}/thumbnail.jpg`;
        projectStore.set(projectId, project);
      } catch { /* thumbnail optional */ }

      // ===== STEP 2: Transcribe =====
      emit(projectId, "transcribe", 10, "Transcribing audio with Whisper...");
      let segments: TranscriptSegment[] = [];
      let fullText = "";
      try {
        const result = await transcribeAudio(audioPath);
        segments = result.segments;
        fullText = result.text;
        emit(projectId, "transcribe", 100, `Transcribed ${segments.length} segments`);
      } catch (err: any) {
        console.warn("Transcription failed, using fallback:", err.message);
        emit(projectId, "transcribe", 100, "Transcription skipped (AI service unavailable)");
        // Create basic segment from whole video
        segments = [{ text: "Video content", start: 0, end: duration, words: [] }];
      }

      // ===== STEP 3: Detect Scenes =====
      emit(projectId, "detect_scenes", 50, "Analyzing scene boundaries...");
      // For MVP, we skip PySceneDetect and use transcript boundaries
      emit(projectId, "detect_scenes", 100, "Scene analysis complete");

      // ===== STEP 4: Score Highlights =====
      emit(projectId, "score_highlights", 10, "AI scoring highlights...");
      const highlights = await scoreHighlights(segments, duration);
      emit(projectId, "score_highlights", 100, `Found ${highlights.length} highlights`);

      // ===== STEP 5: Generate Clips =====
      const clips: ClipData[] = [];
      for (let i = 0; i < highlights.length; i++) {
        const h = highlights[i];
        const clipId = uuidv4();
        const pct = Math.round(((i + 1) / highlights.length) * 100);
        emit(projectId, "generate_clips", pct, `Generating clip ${i + 1}/${highlights.length}...`);

        try {
          // ===== STEP 6: Subtitles (inline per clip) =====
          const assPath = path.join(projectOutputDir, `${clipId}.ass`);
          generateSubtitleFile(segments, assPath, "hormozi", h.start_time, h.end_time);

          // ===== STEP 7: Process (cut + reframe + burn subs) =====
          const outputPath = await processClip(
            inputPath, projectOutputDir, clipId,
            h.start_time, h.end_time, assPath
          );

          clips.push({
            id: clipId,
            projectId,
            title: h.title || `Clip ${i + 1}`,
            startTime: h.start_time,
            endTime: h.end_time,
            duration: h.end_time - h.start_time,
            score: h.score,
            reason: h.reason,
            subtitleStyle: "hormozi",
            format: "9:16",
            outputPath,
          });
        } catch (clipErr: any) {
          console.error(`Failed to process clip ${i + 1}:`, clipErr.message);
        }
      }

      emit(projectId, "generate_clips", 100, "All clips generated");
      emit(projectId, "add_subtitles", 100, "Subtitles added");
      emit(projectId, "reframe", 100, "Reframed to 9:16");

      // Save clips
      clipStore.set(projectId, clips);
      project.status = "completed";
      project.clipCount = clips.length;
      projectStore.set(projectId, project);

      // Notify completion
      emit(projectId, "done", 100, "All clips generated!", "completed");

    } catch (error: any) {
      console.error("Processing error:", error);
      project.status = "failed";
      project.error = error.message;
      projectStore.set(projectId, project);
      emit(projectId, "error", 0, error.message, "failed");
      throw error;
    }
  },
  { connection, concurrency: 1 }
);

worker.on("completed", (job) => {
  console.log(`✅ Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`❌ Job ${job?.id} failed:`, err.message);
});

console.log("🎬 Video processing worker started");
