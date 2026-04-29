"use client";

import { motion } from "framer-motion";
import {
  Wand2, ArrowLeft, Download, Play, Pause, Film,
  Sparkles, Clock, Trophy, ChevronRight, Monitor,
  Smartphone, Square,
} from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { useAppStore, type Clip } from "@/lib/store";
import { fetchClips, fetchProject, getClipDownloadUrl, getVideoStreamUrl } from "@/lib/api";
import { formatDuration, getScoreColor, getScoreBg } from "@/lib/utils";

const SUBTITLE_STYLES = [
  { id: "hormozi", label: "Hormozi", preview: "BOLD / Yellow highlights" },
  { id: "mrbeast", label: "MrBeast", preview: "Large / Colorful / Bouncy" },
  { id: "minimal", label: "Minimal", preview: "Clean / White / Subtle" },
];

const FORMATS = [
  { id: "9:16", label: "9:16", desc: "TikTok / Reels", icon: Smartphone },
  { id: "1:1", label: "1:1", desc: "Instagram", icon: Square },
  { id: "16:9", label: "16:9", desc: "YouTube", icon: Monitor },
];

export default function ResultsPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const { clips, setClips, selectedClip, setSelectedClip, currentProject, setCurrentProject } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [subtitleStyle, setSubtitleStyle] = useState("hormozi");
  const [format, setFormat] = useState("9:16");
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    Promise.all([fetchProject(projectId), fetchClips(projectId)])
      .then(([projData, clipsData]) => {
        setCurrentProject(projData.project);
        const sortedClips = (clipsData.clips || []).sort((a: Clip, b: Clip) => b.score - a.score);
        setClips(sortedClips);
        if (sortedClips.length > 0) setSelectedClip(sortedClips[0]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [projectId, setClips, setSelectedClip, setCurrentProject]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) { videoRef.current.pause(); } else { videoRef.current.play(); }
    setIsPlaying(!isPlaying);
  };

  const handleDownload = (clip: Clip) => {
    const url = getClipDownloadUrl(clip.id);
    const a = document.createElement("a");
    a.href = url; a.download = `${clip.title || "clip"}.mp4`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  const handleDownloadAll = () => { clips.forEach((c) => handleDownload(c)); };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500/30 border-t-brand-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <button onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-brand">
              <Wand2 className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-display text-sm font-bold text-white">RehatClip</span>
          </div>
          <button onClick={handleDownloadAll} className="btn-brand text-sm">
            <Download className="h-4 w-4" /> Download All
          </button>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Main Video Preview */}
          <div>
            <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-black">
              <div className="relative aspect-[9/16] max-h-[70vh] mx-auto">
                {selectedClip ? (
                  <video ref={videoRef} src={getClipDownloadUrl(selectedClip.id)}
                    className="h-full w-full object-contain"
                    onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)} controls />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Film className="h-16 w-16 text-zinc-700" />
                  </div>
                )}
              </div>
            </div>

            {/* Controls Row */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {/* Subtitle Style */}
              <div className="glass-card p-5">
                <h3 className="mb-3 text-sm font-semibold text-zinc-300">Subtitle Style</h3>
                <div className="space-y-2">
                  {SUBTITLE_STYLES.map((s) => (
                    <button key={s.id} onClick={() => setSubtitleStyle(s.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm transition-all ${
                        subtitleStyle === s.id
                          ? "border border-brand-500/30 bg-brand-500/10 text-white"
                          : "border border-white/[0.06] text-zinc-400 hover:border-white/10 hover:text-zinc-300"
                      }`}>
                      <span className="font-medium">{s.label}</span>
                      <span className="text-xs text-zinc-500">{s.preview}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Export Format */}
              <div className="glass-card p-5">
                <h3 className="mb-3 text-sm font-semibold text-zinc-300">Export Format</h3>
                <div className="space-y-2">
                  {FORMATS.map((f) => (
                    <button key={f.id} onClick={() => setFormat(f.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-all ${
                        format === f.id
                          ? "border border-brand-500/30 bg-brand-500/10 text-white"
                          : "border border-white/[0.06] text-zinc-400 hover:border-white/10 hover:text-zinc-300"
                      }`}>
                      <f.icon className="h-4 w-4" />
                      <span className="font-medium">{f.label}</span>
                      <span className="ml-auto text-xs text-zinc-500">{f.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Clip List Sidebar */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">
                AI Clips <span className="text-zinc-500">({clips.length})</span>
              </h2>
              <div className="flex items-center gap-1 text-xs text-zinc-500">
                <Trophy className="h-3 w-3 text-amber-400" /> Ranked by score
              </div>
            </div>

            <div className="space-y-3">
              {clips.map((clip, i) => (
                <motion.div key={clip.id}
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  onClick={() => setSelectedClip(clip)}
                  className={`group cursor-pointer rounded-2xl border p-4 transition-all ${
                    selectedClip?.id === clip.id
                      ? "border-brand-500/30 bg-brand-500/[0.06] shadow-glow-sm"
                      : "border-white/[0.06] bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04]"
                  }`}>
                  <div className="flex items-start gap-3">
                    {/* Rank */}
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] font-display text-sm font-bold text-zinc-400">
                      #{i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="truncate text-sm font-semibold text-white">
                          {clip.title || `Clip ${i + 1}`}
                        </h3>
                        <div className={`flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-bold ${getScoreBg(clip.score)} ${getScoreColor(clip.score)}`}>
                          <Sparkles className="h-3 w-3" /> {clip.score}
                        </div>
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-xs text-zinc-500">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {formatDuration(clip.duration)}
                        </span>
                        <span>{formatDuration(clip.startTime)} - {formatDuration(clip.endTime)}</span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs text-zinc-500">{clip.reason}</p>
                      <button onClick={(e) => { e.stopPropagation(); handleDownload(clip); }}
                        className="mt-3 flex items-center gap-1.5 rounded-lg bg-brand-500/10 px-3 py-1.5 text-xs font-medium text-brand-300 transition-colors hover:bg-brand-500/20">
                        <Download className="h-3 w-3" /> Download
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {clips.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-12">
                <Film className="h-10 w-10 text-zinc-700" />
                <p className="mt-3 text-sm text-zinc-500">No clips generated</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
