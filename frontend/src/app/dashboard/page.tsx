"use client";

import { motion } from "framer-motion";
import {
  Plus,
  Wand2,
  Film,
  Clock,
  Trash2,
  Eye,
  FolderOpen,
  Settings,
  LayoutDashboard,
  Loader2,
  CheckCircle2,
  XCircle,
  Upload,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { useAppStore, type Project } from "@/lib/store";
import { fetchProjects, uploadVideo, deleteProject as apiDeleteProject } from "@/lib/api";
import { formatDuration } from "@/lib/utils";

const SIDEBAR_ITEMS = [
  { icon: LayoutDashboard, label: "Projects", active: true },
  { icon: Settings, label: "Settings", active: false },
];

function StatusBadge({ status }: { status: Project["status"] }) {
  const config = {
    uploading: { class: "status-processing", icon: Loader2, label: "Uploading" },
    processing: { class: "status-processing", icon: Loader2, label: "Processing" },
    completed: { class: "status-completed", icon: CheckCircle2, label: "Completed" },
    failed: { class: "status-failed", icon: XCircle, label: "Failed" },
  };
  const c = config[status];
  return (
    <span className={c.class}>
      <c.icon className={`h-3 w-3 ${status === "processing" || status === "uploading" ? "animate-spin" : ""}`} />
      {c.label}
    </span>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { projects, setProjects, addProject } = useAppStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects()
      .then((data) => {
        setProjects(data.projects || []);
      })
      .catch(() => {
        // API not running yet — show empty state
      })
      .finally(() => setLoading(false));
  }, [setProjects]);

  const handleUpload = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("video/")) return;
      try {
        const res = await uploadVideo(file);
        router.push(`/processing/${res.projectId}`);
      } catch (err) {
        console.error(err);
        alert("Upload failed");
      }
    },
    [router]
  );

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    try {
      await apiDeleteProject(id);
      setProjects(projects.filter((p) => p.id !== id));
    } catch {
      alert("Failed to delete");
    }
  };

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r border-white/[0.06] bg-surface-50/50 backdrop-blur-xl">
        {/* Logo */}
        <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-6 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-brand">
            <Wand2 className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-lg font-bold text-white">
            Rehat<span className="text-brand-400">Clip</span>
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4">
          {SIDEBAR_ITEMS.map((item) => (
            <button
              key={item.label}
              className={`mb-1 flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                item.active
                  ? "bg-white/[0.06] text-white"
                  : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-300"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Upload button */}
        <div className="border-t border-white/[0.06] p-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-brand w-full text-sm"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
            }}
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 p-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              My Projects
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              {projects.length} project{projects.length !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={() => router.push("/")}
            className="btn-ghost text-sm"
          >
            <Upload className="h-4 w-4" />
            Upload Video
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
          </div>
        ) : projects.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-8 py-20"
          >
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-500/10">
              <FolderOpen className="h-10 w-10 text-brand-400" />
            </div>
            <h3 className="text-xl font-semibold text-white">No projects yet</h3>
            <p className="mt-2 max-w-sm text-center text-zinc-500">
              Upload your first video to get started. Our AI will turn it into
              viral-ready clips.
            </p>
            <button
              onClick={() => router.push("/")}
              className="btn-brand mt-6"
            >
              <Upload className="h-4 w-4" />
              Upload Video
            </button>
          </motion.div>
        ) : (
          /* Project Grid */
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass-card-hover group cursor-pointer overflow-hidden"
                onClick={() => {
                  if (project.status === "completed") {
                    router.push(`/results/${project.id}`);
                  } else if (project.status === "processing") {
                    router.push(`/processing/${project.id}`);
                  }
                }}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video w-full bg-surface-200">
                  {project.thumbnail ? (
                    <img
                      src={project.thumbnail}
                      alt={project.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Film className="h-10 w-10 text-zinc-700" />
                    </div>
                  )}
                  <div className="absolute bottom-2 right-2">
                    <StatusBadge status={project.status} />
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <h3 className="truncate font-semibold text-white">
                    {project.title || project.filename}
                  </h3>
                  <div className="mt-2 flex items-center gap-4 text-xs text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {project.duration
                        ? formatDuration(project.duration)
                        : "—"}
                    </span>
                    {project.clipCount && (
                      <span className="flex items-center gap-1">
                        <Film className="h-3 w-3" />
                        {project.clipCount} clips
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    {project.status === "completed" && (
                      <button
                        className="flex items-center gap-1.5 rounded-lg bg-brand-500/10 px-3 py-1.5 text-xs font-medium text-brand-300 transition-colors hover:bg-brand-500/20"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/results/${project.id}`);
                        }}
                      >
                        <Eye className="h-3 w-3" />
                        View Clips
                      </button>
                    )}
                    <button
                      className="flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(project.id);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
