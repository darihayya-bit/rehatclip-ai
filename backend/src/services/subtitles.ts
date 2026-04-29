import fs from "fs";
import type { TranscriptSegment } from "../types";

interface SubtitleStyle {
  fontName: string;
  fontSize: number;
  primaryColor: string;    // &HBBGGRR format
  outlineColor: string;
  backColor: string;
  bold: number;
  outline: number;
  shadow: number;
  alignment: number;
  marginV: number;
}

const STYLES: Record<string, SubtitleStyle> = {
  hormozi: {
    fontName: "Arial Black",
    fontSize: 18,
    primaryColor: "&H00FFFFFF",
    outlineColor: "&H00000000",
    backColor: "&H80000000",
    bold: 1,
    outline: 3,
    shadow: 0,
    alignment: 2,
    marginV: 50,
  },
  mrbeast: {
    fontName: "Impact",
    fontSize: 22,
    primaryColor: "&H0000FFFF",
    outlineColor: "&H00000000",
    backColor: "&H00000000",
    bold: 1,
    outline: 4,
    shadow: 2,
    alignment: 2,
    marginV: 40,
  },
  minimal: {
    fontName: "Arial",
    fontSize: 14,
    primaryColor: "&H00FFFFFF",
    outlineColor: "&H00333333",
    backColor: "&H00000000",
    bold: 0,
    outline: 2,
    shadow: 0,
    alignment: 2,
    marginV: 60,
  },
};

function formatAssTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}:${m.toString().padStart(2, "0")}:${s.toFixed(2).padStart(5, "0")}`;
}

/**
 * Generate ASS subtitle file from transcript segments
 */
export function generateSubtitleFile(
  segments: TranscriptSegment[],
  outputPath: string,
  style: string = "hormozi",
  clipStartTime: number = 0,
  clipEndTime: number = Infinity
): string {
  const s = STYLES[style] || STYLES.hormozi;

  // Filter segments within clip range
  const clipSegments = segments.filter(
    (seg) => seg.end > clipStartTime && seg.start < clipEndTime
  );

  let assContent = `[Script Info]
Title: RehatClip Subtitles
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${s.fontName},${s.fontSize},${s.primaryColor},&H000000FF,${s.outlineColor},${s.backColor},${s.bold},0,0,0,100,100,0,0,1,${s.outline},${s.shadow},${s.alignment},10,10,${s.marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  for (const seg of clipSegments) {
    const relStart = Math.max(0, seg.start - clipStartTime);
    const relEnd = Math.min(clipEndTime - clipStartTime, seg.end - clipStartTime);

    // Split long text into chunks of ~6 words
    const words = seg.text.split(" ");
    const chunkSize = 6;
    for (let i = 0; i < words.length; i += chunkSize) {
      const chunk = words.slice(i, i + chunkSize).join(" ");
      const wordStart = relStart + ((relEnd - relStart) * i) / words.length;
      const wordEnd = relStart + ((relEnd - relStart) * Math.min(i + chunkSize, words.length)) / words.length;

      assContent += `Dialogue: 0,${formatAssTime(wordStart)},${formatAssTime(wordEnd)},Default,,0,0,0,,${chunk}\n`;
    }
  }

  fs.writeFileSync(outputPath, assContent, "utf-8");
  return outputPath;
}
