import axios from "axios";
import { config } from "../config";
import type { HighlightSegment, TranscriptSegment } from "../types";

const HIGHLIGHT_PROMPT = `You are an AI video editor. Analyze this transcript and identify the most engaging segments for short-form viral clips (TikTok/Reels/Shorts).

Criteria:
- Strong hook in the first 3 seconds of the segment
- Emotional intensity (excitement, surprise, humor, inspiration)
- Storytelling or curiosity gap
- Viral potential (quotable, relatable, or shocking)
- Each clip should be 15-60 seconds long

Transcript:
{transcript}

Return ONLY a JSON array of the top 3-5 best segments:
[
  {
    "start_time": <float seconds>,
    "end_time": <float seconds>,
    "score": <1-100>,
    "reason": "<brief reason>",
    "title": "<catchy clip title>"
  }
]

Return ONLY valid JSON, no markdown or explanation.`;

export async function scoreHighlights(
  segments: TranscriptSegment[],
  duration: number
): Promise<HighlightSegment[]> {
  // Format transcript with timestamps
  const transcript = segments
    .map((s) => `[${formatTime(s.start)} - ${formatTime(s.end)}] ${s.text}`)
    .join("\n");

  const prompt = HIGHLIGHT_PROMPT.replace("{transcript}", transcript);

  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: config.openrouterModel,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 2000,
      },
      {
        headers: {
          Authorization: `Bearer ${config.openrouterApiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 60000,
      }
    );

    const content = response.data.choices?.[0]?.message?.content || "[]";

    // Parse JSON from response (handle markdown code blocks)
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) jsonStr = jsonMatch[1];

    const highlights: HighlightSegment[] = JSON.parse(jsonStr.trim());

    // Validate and clamp values
    return highlights
      .filter((h) => h.start_time >= 0 && h.end_time <= duration && h.end_time > h.start_time)
      .map((h) => ({
        ...h,
        score: Math.min(100, Math.max(1, h.score)),
        duration: h.end_time - h.start_time,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  } catch (error: any) {
    console.error("Highlight scoring error:", error.message);
    // Fallback: generate basic clips based on duration
    return generateFallbackHighlights(duration);
  }
}

function generateFallbackHighlights(duration: number): HighlightSegment[] {
  const clipDuration = 30;
  const clips: HighlightSegment[] = [];
  const count = Math.min(3, Math.floor(duration / clipDuration));

  for (let i = 0; i < count; i++) {
    const start = (duration / (count + 1)) * (i + 1) - clipDuration / 2;
    clips.push({
      start_time: Math.max(0, start),
      end_time: Math.min(duration, start + clipDuration),
      score: 70 - i * 10,
      reason: "Auto-generated segment",
      title: `Clip ${i + 1}`,
    });
  }
  return clips;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
