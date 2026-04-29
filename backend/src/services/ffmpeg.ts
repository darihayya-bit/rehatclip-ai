import { exec, spawn } from "child_process";
import path from "path";
import fs from "fs";
import { config } from "../config";

function runCommand(cmd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    exec(cmd, { maxBuffer: 50 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr || error.message));
      else resolve(stdout);
    });
  });
}

/**
 * Get video duration in seconds
 */
export async function getVideoDuration(inputPath: string): Promise<number> {
  const cmd = `ffprobe -v error -show_entries format=duration -of csv=p=0 "${inputPath}"`;
  const output = await runCommand(cmd);
  return parseFloat(output.trim()) || 0;
}

/**
 * Extract audio from video as WAV for transcription
 */
export async function extractAudio(inputPath: string, outputPath: string): Promise<void> {
  const cmd = `ffmpeg -y -i "${inputPath}" -vn -acodec pcm_s16le -ar 16000 -ac 1 "${outputPath}"`;
  await runCommand(cmd);
}

/**
 * Generate thumbnail from video
 */
export async function generateThumbnail(inputPath: string, outputPath: string): Promise<void> {
  const cmd = `ffmpeg -y -i "${inputPath}" -ss 00:00:02 -vframes 1 -vf "scale=640:-1" "${outputPath}"`;
  await runCommand(cmd);
}

/**
 * Cut a clip from a video
 */
export async function cutClip(
  inputPath: string,
  outputPath: string,
  startTime: number,
  endTime: number
): Promise<void> {
  const duration = endTime - startTime;
  const cmd = `ffmpeg -y -i "${inputPath}" -ss ${startTime} -t ${duration} -c:v libx264 -c:a aac -preset fast "${outputPath}"`;
  await runCommand(cmd);
}

/**
 * Reframe video to vertical 9:16
 */
export async function reframeVertical(inputPath: string, outputPath: string): Promise<void> {
  // Center crop to 9:16 ratio
  const cmd = `ffmpeg -y -i "${inputPath}" -vf "crop=ih*9/16:ih,scale=1080:1920" -c:v libx264 -c:a aac -preset fast "${outputPath}"`;
  await runCommand(cmd);
}

/**
 * Burn subtitles onto video using ASS file
 */
export async function burnSubtitles(
  inputPath: string,
  outputPath: string,
  assPath: string
): Promise<void> {
  // Use AssFilter for styled subtitles
  const escapedAss = assPath.replace(/\\/g, "/").replace(/:/g, "\\:");
  const cmd = `ffmpeg -y -i "${inputPath}" -vf "ass='${escapedAss}'" -c:v libx264 -c:a aac -preset fast "${outputPath}"`;
  await runCommand(cmd);
}

/**
 * Full clip pipeline: cut → reframe → subtitles
 */
export async function processClip(
  inputPath: string,
  outputDir: string,
  clipId: string,
  startTime: number,
  endTime: number,
  assPath?: string
): Promise<string> {
  const tempCut = path.join(outputDir, `${clipId}_cut.mp4`);
  const tempVertical = path.join(outputDir, `${clipId}_vertical.mp4`);
  const finalOutput = path.join(outputDir, `${clipId}.mp4`);

  // Step 1: Cut clip
  await cutClip(inputPath, tempCut, startTime, endTime);

  // Step 2: Reframe to vertical
  await reframeVertical(tempCut, tempVertical);

  // Step 3: Burn subtitles if available
  if (assPath && fs.existsSync(assPath)) {
    await burnSubtitles(tempVertical, finalOutput, assPath);
    // Cleanup temps
    fs.unlinkSync(tempCut);
    fs.unlinkSync(tempVertical);
  } else {
    // Just rename
    fs.renameSync(tempVertical, finalOutput);
    fs.unlinkSync(tempCut);
  }

  return finalOutput;
}
