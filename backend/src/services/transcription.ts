import axios from "axios";
import { config } from "../config";
import type { TranscriptSegment } from "../types";

/**
 * Transcribe audio using Python AI service (Whisper)
 */
export async function transcribeAudio(audioPath: string): Promise<{
  text: string;
  segments: TranscriptSegment[];
}> {
  try {
    const response = await axios.post(
      `${config.aiServiceUrl}/transcribe`,
      { audio_path: audioPath },
      { timeout: 600000 } // 10 min timeout for long videos
    );
    return response.data;
  } catch (error: any) {
    console.error("Transcription error:", error.message);
    throw new Error("Transcription failed: " + (error.response?.data?.detail || error.message));
  }
}
