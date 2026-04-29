"use client";

import { motion } from "framer-motion";
import {
  Upload,
  Sparkles,
  Zap,
  Film,
  Captions,
  Wand2,
  ArrowRight,
  Play,
  Link2,
  CheckCircle2,
  BarChart3,
  Scissors,
} from "lucide-react";
import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { uploadVideo, uploadYouTubeUrl } from "@/lib/api";
import { useAppStore } from "@/lib/store";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Highlight Detection",
    desc: "Automatically identifies the most engaging moments using advanced AI scoring.",
    color: "from-violet-500 to-purple-500",
  },
  {
    icon: Captions,
    title: "Smart Subtitles",
    desc: "Word-by-word animated captions with multiple style presets.",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Scissors,
    title: "Auto Clip Generation",
    desc: "Generates 3–5 viral-ready clips ranked by engagement potential.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: Film,
    title: "Vertical Reframe",
    desc: "Auto-crops to 9:16 for TikTok, Reels, and YouTube Shorts.",
    color: "from-emerald-500 to-teal-500",
  },
  {
    icon: BarChart3,
    title: "Viral Score",
    desc: "Each clip gets a 1–100 viral score based on hook, emotion, and storytelling.",
    color: "from-pink-500 to-rose-500",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    desc: "Async processing pipeline with real-time progress tracking.",
    color: "from-yellow-500 to-amber-500",
  },
];

const STEPS = [
  { num: "01", title: "Upload", desc: "Drop your video or paste a YouTube URL" },
  { num: "02", title: "AI Processes", desc: "Transcription, scene detection & scoring" },
  { num: "03", title: "Get Clips", desc: "Download viral-ready clips with subtitles" },
];

export default function LandingPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const { setIsUploading, setUploadProgress } = useAppStore();

  const handleFileDrop = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("video/")) {
        alert("Please upload a video file");
        return;
      }
      setIsLoading(true);
      setIsUploading(true);
      try {
        const res = await uploadVideo(file, (pct) => {
          setUploadPct(pct);
          setUploadProgress(pct);
        });
        router.push(`/processing/${res.projectId}`);
      } catch (err) {
        console.error(err);
        alert("Upload failed. Please try again.");
      } finally {
        setIsLoading(false);
        setIsUploading(false);
      }
    },
    [router, setIsUploading, setUploadProgress]
  );

  const handleYouTubeSubmit = async () => {
    if (!youtubeUrl.trim()) return;
    setIsLoading(true);
    try {
      const res = await uploadYouTubeUrl(youtubeUrl);
      router.push(`/processing/${res.projectId}`);
    } catch (err) {
      console.error(err);
      alert("Failed to process URL. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-surface">
      {/* Ambient glow backgrounds */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-brand-600/10 blur-[120px]" />
        <div className="absolute right-1/4 top-1/3 h-[400px] w-[400px] rounded-full bg-blue-600/8 blur-[100px]" />
        <div className="absolute bottom-0 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-brand-800/10 blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-50 border-b border-white/[0.06] bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-brand">
              <Wand2 className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-xl font-bold text-white">
              Rehat<span className="text-brand-400">Clip</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/dashboard")}
              className="btn-ghost text-sm"
            >
              Dashboard
            </button>
            <button className="btn-brand text-sm">
              Get Started <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <motion.section
        className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-20 md:pt-32"
        variants={stagger}
        initial="initial"
        animate="animate"
      >
        <div className="flex flex-col items-center text-center">
          {/* Badge */}
          <motion.div
            variants={fadeInUp}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-4 py-1.5 text-sm font-medium text-brand-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Video Clipping
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={fadeInUp}
            className="section-title max-w-4xl text-balance leading-[1.1]"
          >
            Turn long videos into{" "}
            <span className="gradient-text">viral clips</span>
            <br />
            in 1 click
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-400"
          >
            Upload any video or paste a YouTube URL. Our AI detects highlights,
            generates subtitles, and delivers scroll-stopping clips for TikTok,
            Reels, and Shorts.
          </motion.p>

          {/* Upload Zone */}
          <motion.div variants={fadeInUp} className="mt-12 w-full max-w-2xl">
            <div
              className={`group relative cursor-pointer rounded-3xl border-2 border-dashed p-10 transition-all duration-300 ${
                isDragOver
                  ? "border-brand-400 bg-brand-500/10 shadow-glow"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                const file = e.dataTransfer.files[0];
                if (file) handleFileDrop(file);
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileDrop(file);
                }}
              />

              {isLoading ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="h-14 w-14 animate-spin rounded-full border-4 border-brand-500/30 border-t-brand-400" />
                  <p className="text-lg font-medium text-white">
                    Uploading... {uploadPct}%
                  </p>
                  <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-brand transition-all duration-300"
                      style={{ width: `${uploadPct}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-brand/20 transition-transform duration-300 group-hover:scale-110">
                    <Upload className="h-7 w-7 text-brand-400" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-white">
                      Drop your video here
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">
                      or click to browse · MP4, MOV, AVI up to 2GB
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-sm font-medium text-zinc-500">OR</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            {/* YouTube URL Input */}
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Link2 className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="url"
                  placeholder="Paste YouTube URL..."
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleYouTubeSubmit()}
                  className="input-field pl-11"
                />
              </div>
              <button
                onClick={handleYouTubeSubmit}
                disabled={!youtubeUrl.trim() || isLoading}
                className="btn-brand whitespace-nowrap disabled:opacity-50"
              >
                <Play className="h-4 w-4" />
                Process
              </button>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* How It Works */}
      <motion.section
        className="relative z-10 mx-auto max-w-7xl px-6 py-20"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="mb-16 text-center">
          <h2 className="section-title">
            How it <span className="gradient-text">works</span>
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Three simple steps to viral-ready content
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="glass-card-hover group relative p-8"
            >
              <div className="mb-4 font-display text-5xl font-bold text-brand-500/20 transition-colors group-hover:text-brand-500/40">
                {step.num}
              </div>
              <h3 className="text-xl font-bold text-white">{step.title}</h3>
              <p className="mt-2 text-zinc-400">{step.desc}</p>
              {i < STEPS.length - 1 && (
                <ArrowRight className="absolute right-4 top-8 hidden h-5 w-5 text-zinc-700 md:block" />
              )}
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Features Grid */}
      <motion.section
        className="relative z-10 mx-auto max-w-7xl px-6 py-20"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="mb-16 text-center">
          <h2 className="section-title">
            Powerful <span className="gradient-text">features</span>
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Everything you need to create scroll-stopping content
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="glass-card-hover group p-7"
            >
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.color} opacity-80 transition-all group-hover:opacity-100 group-hover:scale-110`}
              >
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* CTA */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-brand p-12 text-center md:p-16"
        >
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA4KSIvPjwvc3ZnPg==')] opacity-50" />
          <div className="relative z-10">
            <h2 className="font-display text-3xl font-bold text-white md:text-4xl">
              Ready to create viral clips?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-lg text-white/70">
              Start clipping for free. No credit card required.
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-semibold text-brand-700 shadow-lg transition-all duration-300 hover:bg-white/90 hover:shadow-xl active:scale-[0.98]"
            >
              <Upload className="h-5 w-5" />
              Upload Your First Video
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-brand">
              <Wand2 className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-display text-sm font-semibold text-zinc-400">
              RehatClip
            </span>
          </div>
          <p className="text-sm text-zinc-600">
            © 2026 RehatClip. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
