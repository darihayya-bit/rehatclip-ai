export interface ProjectData {
  id: string;
  title: string;
  filename: string;
  originalPath: string;
  duration: number;
  thumbnail?: string;
  status: "uploading" | "processing" | "completed" | "failed";
  createdAt: string;
  clipCount?: number;
  error?: string;
}

export interface ClipData {
  id: string;
  projectId: string;
  title: string;
  startTime: number;
  endTime: number;
  duration: number;
  score: number;
  reason: string;
  subtitleStyle: string;
  format: string;
  outputPath: string;
  transcript?: string;
}

export interface TranscriptWord {
  word: string;
  start: number;
  end: number;
  confidence: number;
}

export interface TranscriptSegment {
  text: string;
  start: number;
  end: number;
  words: TranscriptWord[];
}

export interface HighlightSegment {
  start_time: number;
  end_time: number;
  score: number;
  reason: string;
  title: string;
}

export interface SceneBoundary {
  start: number;
  end: number;
  duration: number;
}

export interface ProcessingProgress {
  step: string;
  progress: number;
  message: string;
  status: "active" | "completed" | "failed";
}
