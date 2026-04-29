"use client";

import { motion } from "framer-motion";
import {
  Wand2, ArrowLeft, CheckCircle2, Loader2, XCircle,
  Music, Captions, Eye, Sparkles, Film, Scissors, Monitor,
} from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppStore, PIPELINE_STEPS, type ProcessingStep } from "@/lib/store";
import { subscribeProgress } from "@/lib/api";

const STEP_ICONS: Record<string, React.ElementType> = {
  extract_audio: Music, transcribe: Captions, detect_scenes: Eye,
  score_highlights: Sparkles, generate_clips: Scissors,
  add_subtitles: Captions, reframe: Monitor,
};

function StepCard({ step, index }: { step: ProcessingStep; index: number }) {
  const Icon = STEP_ICONS[step.id] || Film;
  const isActive = step.status === "active";
  const isCompleted = step.status === "completed";
  const isFailed = step.status === "failed";
  const borderClass = isActive ? "border-brand-500/30 bg-brand-500/[0.06] shadow-glow-sm"
    : isCompleted ? "border-emerald-500/20 bg-emerald-500/[0.04]"
    : isFailed ? "border-red-500/20 bg-red-500/[0.04]"
    : "border-white/[0.06] bg-white/[0.02]";

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      className={`flex items-center gap-4 rounded-2xl border p-5 transition-all duration-500 ${borderClass}`}>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
        isActive ? "bg-brand-500/20" : isCompleted ? "bg-emerald-500/20" : isFailed ? "bg-red-500/20" : "bg-white/[0.06]"
      }`}>
        {isActive ? <Loader2 className="h-5 w-5 animate-spin text-brand-400" />
          : isCompleted ? <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          : isFailed ? <XCircle className="h-5 w-5 text-red-400" />
          : <Icon className="h-5 w-5 text-zinc-600" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className={`font-medium ${isActive ? "text-white" : isCompleted ? "text-emerald-300" : isFailed ? "text-red-300" : "text-zinc-500"}`}>
            {step.label}
          </h3>
          {isActive && <span className="text-sm font-medium text-brand-400">{step.progress}%</span>}
          {isCompleted && <span className="text-xs text-emerald-500">Done</span>}
        </div>
        {isActive && (
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div className="h-full rounded-full bg-gradient-brand"
              initial={{ width: 0 }} animate={{ width: `${step.progress}%` }} transition={{ duration: 0.5 }} />
          </div>
        )}
        {step.message && <p className="mt-1 truncate text-xs text-zinc-500">{step.message}</p>}
      </div>
    </motion.div>
  );
}

export default function ProcessingPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const { processingSteps, setProcessingSteps, updateStep } = useAppStore();
  const [overallProgress, setOverallProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("Initializing...");
  const [isComplete, setIsComplete] = useState(false);
  const [isFailed, setIsFailed] = useState(false);

  useEffect(() => {
    setProcessingSteps([...PIPELINE_STEPS]);
    const es = subscribeProgress(projectId, (data) => {
      if (data.status === "completed") {
        setIsComplete(true); setOverallProgress(100); setStatusMessage("All clips generated!");
        PIPELINE_STEPS.forEach((s) => updateStep(s.id, { status: "completed", progress: 100 }));
        setTimeout(() => router.push(`/results/${projectId}`), 2000);
        return;
      }
      if (data.status === "failed") { setIsFailed(true); setStatusMessage("Processing failed"); return; }
      const stepIndex = PIPELINE_STEPS.findIndex((s) => s.id === data.step);
      if (stepIndex >= 0) {
        for (let i = 0; i < stepIndex; i++) updateStep(PIPELINE_STEPS[i].id, { status: "completed", progress: 100 });
        updateStep(data.step, { status: "active", progress: data.progress, message: data.message });
        setOverallProgress(Math.round(((stepIndex / PIPELINE_STEPS.length) * 100) + (data.progress / PIPELINE_STEPS.length)));
        setStatusMessage(data.message || PIPELINE_STEPS[stepIndex].label);
      }
    });
    return () => es.close();
  }, [projectId, router, setProcessingSteps, updateStep]);

  return (
    <div className="relative min-h-screen bg-surface">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/4 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-brand-600/8 blur-[120px]" />
      </div>
      <nav className="relative z-50 border-b border-white/[0.06] bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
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
        </div>
      </nav>
      <div className="relative z-10 mx-auto max-w-2xl px-6 py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-500/10">
            {isComplete ? <CheckCircle2 className="h-10 w-10 text-emerald-400" />
              : isFailed ? <XCircle className="h-10 w-10 text-red-400" />
              : <Loader2 className="h-10 w-10 animate-spin text-brand-400" />}
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            {isComplete ? "Clips Ready! 🎉" : isFailed ? "Processing Failed" : "Processing Your Video"}
          </h1>
          <p className="mt-2 text-zinc-400">{statusMessage}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-8">
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-400">Overall Progress</span>
            <span className="font-medium text-white">{overallProgress}%</span>
          </div>
          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div className={`h-full rounded-full ${isComplete ? "bg-emerald-500" : isFailed ? "bg-red-500" : "bg-gradient-brand"}`}
              initial={{ width: 0 }} animate={{ width: `${overallProgress}%` }} transition={{ duration: 0.6 }} />
          </div>
        </motion.div>
        <div className="space-y-3">
          {processingSteps.map((step, i) => <StepCard key={step.id} step={step} index={i} />)}
        </div>
        {isComplete && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 text-center">
            <button onClick={() => router.push(`/results/${projectId}`)} className="btn-brand">
              <Film className="h-4 w-4" /> View Clips
            </button>
          </motion.div>
        )}
        {isFailed && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 text-center">
            <button onClick={() => router.push("/dashboard")} className="btn-ghost">Back to Dashboard</button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
